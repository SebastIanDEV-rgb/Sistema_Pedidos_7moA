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
    $query = "SELECT p.id_pedido, p.estado, p.modalidad, p.fecha_hora_ingreso, p.total,
                     e.nombre AS empleado_nombre, r.direccion_calle_numero, c.nombre AS cliente_nombre
              FROM pedidos p
              LEFT JOIN empleado e ON p.dni_empleado = e.dni_empleado
              LEFT JOIN realiza r ON p.id_pedido = r.id_pedido
              LEFT JOIN clientes c ON r.id_cliente = c.id_cliente";

    $stmt = $db->prepare($query);
    $stmt->execute();
    $pedidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($pedidos);

} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (empty($data->id_cliente) || empty($data->productos) || !is_array($data->productos)) {
        http_response_code(400);
        echo json_encode(["mensaje" => "Faltan datos del cliente o productos en el carrito."]);
        exit;
    }

    try {
        $db->beginTransaction();

        // 1. Obtener próximo id_pedido
        $stmtMax = $db->query("SELECT COALESCE(MAX(id_pedido), 1000) + 1 AS next_id FROM pedidos");
        $id_pedido = $stmtMax->fetch(PDO::FETCH_ASSOC)['next_id'];

        $subtotal = floatval($data->total);
        $total = $subtotal;
        $modalidad = !empty($data->modalidad) ? $data->modalidad : 'Delivery';
        $notas = !empty($data->notas_cocina) ? $data->notas_cocina : '';

        // 2. Insertar en tabla pedidos (usando empleado 11111111 y arma_entrega 101 por defecto)
        $queryPedido = "INSERT INTO pedidos 
            (id_pedido, dni_empleado, id_arma_entrega, estado, modalidad, fecha_hora_ingreso, subtotal, total, propina_monto, monto_pago_efectivo, vuelto_calculado, notas_cocina)
            VALUES 
            (:id_pedido, 11111111, 101, 'Pendiente', :modalidad, NOW(), :subtotal, :total, 0, :total, 0, :notas)";
        
        $stmtPedido = $db->prepare($queryPedido);
        $stmtPedido->execute([
            ':id_pedido' => $id_pedido,
            ':modalidad' => $modalidad,
            ':subtotal'  => $subtotal,
            ':total'     => $total,
            ':notas'     => $notas
        ]);

        // 3. Insertar cada producto en tabla detalla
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

        // 4. Vincular cliente y pedido en tabla realiza
        $stmtMaxReal = $db->query("SELECT COALESCE(MAX(id_realiza), 0) + 1 AS next_real FROM realiza");
        $id_realiza = $stmtMaxReal->fetch(PDO::FETCH_ASSOC)['next_real'];
        $direccion = !empty($data->direccion) ? $data->direccion : 'Retira en local';

        $queryRealiza = "INSERT INTO realiza (id_realiza, id_cliente, id_pedido, entrecalles_aclaraciones, direccion_calle_numero)
                         VALUES (:id_realiza, :id_cliente, :id_pedido, '', :direccion)";
        $stmtRealiza = $db->prepare($queryRealiza);
        $stmtRealiza->execute([
            ':id_realiza' => $id_realiza,
            ':id_cliente' => intval($data->id_cliente),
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