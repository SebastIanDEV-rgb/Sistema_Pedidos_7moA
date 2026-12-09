<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once './config/database.php';

$database = new Database();
$db = $database->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Si viene un email por URL (pedidos.php?email=...), traemos solo los de ese cliente
    if (isset($_GET['email']) && !empty($_GET['email'])) {
        $query = "SELECT p.id_pedido, p.estado, p.modalidad, p.fecha_hora_ingreso, p.total, p.propina_monto,
                         r.direccion_calle_numero
                  FROM pedidos p
                  INNER JOIN realiza r ON p.id_pedido = r.id_pedido
                  WHERE r.email = :email
                  ORDER BY p.id_pedido DESC";

        $stmt = $db->prepare($query);
        $stmt->execute([':email' => $_GET['email']]);
        $pedidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Agregar el detalle de productos a cada pedido
        $stmtDetalle = $db->prepare("SELECT d.cantidad, pr.nmombre AS nombre 
                                     FROM detalla d 
                                     INNER JOIN productos pr ON d.id_producto = pr.id_producto 
                                     WHERE d.id_pedido = :id_pedido");

        for ($i = 0; $i < count($pedidos); $i++) {
            $stmtDetalle->execute([':id_pedido' => $pedidos[$i]['id_pedido']]);
            $pedidos[$i]['productos'] = $stmtDetalle->fetchAll(PDO::FETCH_ASSOC);
        }

        http_response_code(200);
        echo json_encode($pedidos);
    } else {
        // Listado general (por si lo usa algún panel de administración)
        $query = "SELECT p.id_pedido, p.estado, p.modalidad, p.fecha_hora_ingreso, p.total,
                         e.nombre AS empleado_nombre, r.direccion_calle_numero, c.nombre AS cliente_nombre
                  FROM pedidos p
                  LEFT JOIN empleado e ON p.dni_empleado = e.dni_empleado
                  LEFT JOIN realiza r ON p.id_pedido = r.id_pedido
                  LEFT JOIN clientes c ON r.email = c.email";

        $stmt = $db->prepare($query);
        $stmt->execute();
        http_response_code(200);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (empty($data->email) || empty($data->productos) || !is_array($data->productos)) {
        http_response_code(400);
        echo json_encode(["mensaje" => "Faltan datos del cliente o productos en el carrito."]);
        exit;
    }

    $subtotal = floatval($data->subtotal);
    $propina = isset($data->propina) ? floatval($data->propina) : 0;
    $total = $subtotal + $propina;
    $modalidad = !empty($data->modalidad) ? $data->modalidad : 'Delivery';
    $notas = !empty($data->notas_cocina) ? $data->notas_cocina : '';

    // Validación RF-03: Mínimo de compra para Delivery
    $montoMinimoDelivery = 8000;
    if ($modalidad === 'Delivery' && $subtotal < $montoMinimoDelivery) {
        http_response_code(400);
        echo json_encode(["mensaje" => "El monto mínimo para Delivery es de $" . $montoMinimoDelivery]);
        exit;
    }

    try {
        $db->beginTransaction();

        // 1. Próximo id_pedido
        $stmtMax = $db->query("SELECT COALESCE(MAX(id_pedido), 1000) + 1 AS next_id FROM pedidos");
        $id_pedido = $stmtMax->fetch(PDO::FETCH_ASSOC)['next_id'];

        // 2. Insertar en pedidos
        $queryPedido = "INSERT INTO pedidos 
            (id_pedido, dni_empleado, estado, modalidad, fecha_hora_ingreso, subtotal, total, propina_monto, monto_pago_efectivo, vuelto_calculado, notas_cocina)
            VALUES 
            (:id_pedido, 11111111, 'Pendiente', :modalidad, NOW(), :subtotal, :total, :propina, :total, 0, :notas)";
        
        $stmtPedido = $db->prepare($queryPedido);
        $stmtPedido->execute([
            ':id_pedido' => $id_pedido,
            ':modalidad' => $modalidad,
            ':subtotal'  => $subtotal,
            ':total'     => $total,
            ':propina'   => $propina,
            ':notas'     => $notas
        ]);

        // 3. Insertar detalle en tabla detalla
        $stmtMaxDet = $db->query("SELECT COALESCE(MAX(id_detalle), 0) AS max_det FROM detalla");
        $next_detalle = $stmtMaxDet->fetch(PDO::FETCH_ASSOC)['max_det'];

        $queryDetalle = "INSERT INTO detalla 
            (id_detalle, id_pedido, id_producto, cantidad, precio_unitario, aclaraciones_item, subtotal_linea)
            VALUES 
            (:id_detalle, :id_pedido, :id_producto, :cantidad, :precio_unitario, '', :subtotal_linea)";
        $stmtDetalle = $db->prepare($queryDetalle);

        foreach ($data->productos as $item) {
            $next_detalle++;
            $cant = intval($item->cantidad);
            $precio = floatval($item->precio_actual);
            $sub_linea = $cant * $precio;

            $stmtDetalle->execute([
                ':id_detalle'      => $next_detalle,
                ':id_pedido'       => $id_pedido,
                ':id_producto'     => intval($item->id_producto),
                ':cantidad'        => $cant,
                ':precio_unitario' => $precio,
                ':subtotal_linea'  => $sub_linea
            ]);
        }

        // 4. Vincular email del cliente con el pedido en realiza
        $stmtMaxReal = $db->query("SELECT COALESCE(MAX(id_realiza), 0) + 1 AS next_real FROM realiza");
        $id_realiza = $stmtMaxReal->fetch(PDO::FETCH_ASSOC)['next_real'];
        $direccion = ($modalidad === 'Delivery' && !empty($data->direccion)) ? $data->direccion : 'Retira en local';

        $queryRealiza = "INSERT INTO realiza (id_realiza, email, id_pedido, entrecalles_aclaraciones, direccion_calle_numero)
                         VALUES (:id_realiza, :email, :id_pedido, '', :direccion)";
        $stmtRealiza = $db->prepare($queryRealiza);
        $stmtRealiza->execute([
            ':id_realiza' => $id_realiza,
            ':email'      => $data->email,
            ':id_pedido'  => $id_pedido,
            ':direccion'  => $direccion
        ]);

        $db->commit();
        http_response_code(201);
        echo json_encode(["mensaje" => "Pedido registrado con éxito", "id_pedido" => $id_pedido]);

    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(["mensaje" => "Error al guardar el pedido: " . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(["mensaje" => "Método no permitido."]);
}
?>