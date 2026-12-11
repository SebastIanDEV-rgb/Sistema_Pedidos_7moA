<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once './config/database.php';

$database = new Database();
$db = $database->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));
    $accion = isset($data->accion) ? $data->accion : 'registro';

    // --- CASO 1: INICIAR SESIÓN (Verificando contraseña encriptada) ---
    if ($accion === 'login') {
        if (empty($data->email) || empty($data->password)) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Completá el email y la contraseña."]);
            exit;
        }

        $query = "SELECT email, password, nombre, apellido, telefono, direccion, piso_dpto, barrio_zona 
                  FROM clientes 
                  WHERE email = :email";
        $stmt = $db->prepare($query);
        $stmt->execute([':email' => $data->email]);
        $cliente = $stmt->fetch(PDO::FETCH_ASSOC);

        // password_verify compara la clave escrita con el hash guardado en la BD
        if ($cliente && password_verify($data->password, $cliente['password'])) {
            unset($cliente['password']); // No devolvemos el hash al navegador por seguridad
            http_response_code(200);
            echo json_encode(["mensaje" => "Bienvenido", "cliente" => $cliente]);
        } else {
            http_response_code(401);
            echo json_encode(["mensaje" => "Email o contraseña incorrectos."]);
        }

    // --- CASO 2: MODIFICAR DATOS DEL CLIENTE (ABM - Modificación) ---
    } elseif ($accion === 'modificar') {
        if (empty($data->email) || empty($data->nombre) || empty($data->apellido) || empty($data->direccion)) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Nombre, apellido y dirección son obligatorios."]);
            exit;
        }

        // Si el usuario escribió una nueva contraseña, la encriptamos y actualizamos; si no, mantenemos la anterior
        if (!empty($data->password)) {
            $hash = password_hash($data->password, PASSWORD_DEFAULT);
            $query = "UPDATE clientes 
                      SET nombre = :nombre, apellido = :apellido, telefono = :telefono, 
                          direccion = :direccion, piso_dpto = :piso_dpto, barrio_zona = :barrio_zona, password = :password
                      WHERE email = :email";
            $params = [
                ':nombre'      => $data->nombre,
                ':apellido'    => $data->apellido,
                ':telefono'    => $data->telefono ?? '',
                ':direccion'   => $data->direccion,
                ':piso_dpto'   => $data->piso_dpto ?? '',
                ':barrio_zona' => $data->barrio_zona ?? '',
                ':password'    => $hash,
                ':email'       => $data->email
            ];
        } else {
            $query = "UPDATE clientes 
                      SET nombre = :nombre, apellido = :apellido, telefono = :telefono, 
                          direccion = :direccion, piso_dpto = :piso_dpto, barrio_zona = :barrio_zona
                      WHERE email = :email";
            $params = [
                ':nombre'      => $data->nombre,
                ':apellido'    => $data->apellido,
                ':telefono'    => $data->telefono ?? '',
                ':direccion'   => $data->direccion,
                ':piso_dpto'   => $data->piso_dpto ?? '',
                ':barrio_zona' => $data->barrio_zona ?? '',
                ':email'       => $data->email
            ];
        }

        $stmt = $db->prepare($query);
        if ($stmt->execute($params)) {
            http_response_code(200);
            echo json_encode([
                "mensaje" => "Datos actualizados correctamente.",
                "cliente" => [
                    "email"       => $data->email,
                    "nombre"      => $data->nombre,
                    "apellido"    => $data->apellido,
                    "telefono"    => $data->telefono ?? '',
                    "direccion"   => $data->direccion,
                    "piso_dpto"   => $data->piso_dpto ?? '',
                    "barrio_zona" => $data->barrio_zona ?? ''
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["mensaje" => "Error al actualizar los datos."]);
        }

    // --- CASO 3: REGISTRAR NUEVO USUARIO (ABM - Alta con contraseña encriptada) ---
    } else {
        if (empty($data->email) || empty($data->password) || empty($data->nombre) || empty($data->apellido) || empty($data->direccion)) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Completá todos los campos obligatorios (*)."]);
            exit;
        }

        $check = $db->prepare("SELECT email FROM clientes WHERE email = :email");
        $check->execute([':email' => $data->email]);
        if ($check->fetch()) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Ese email ya está registrado. Probá iniciar sesión."]);
            exit;
        }

        // Codificamos la contraseña antes de guardarla en la base de datos
        $passwordCodificada = password_hash($data->password, PASSWORD_DEFAULT);

        $query = "INSERT INTO clientes (email, password, nombre, apellido, telefono, direccion, piso_dpto, barrio_zona) 
                  VALUES (:email, :password, :nombre, :apellido, :telefono, :direccion, :piso_dpto, :barrio_zona)";
        $stmt = $db->prepare($query);

        $ok = $stmt->execute([
            ':email'       => $data->email,
            ':password'    => $passwordCodificada,
            ':nombre'      => $data->nombre,
            ':apellido'    => $data->apellido,
            ':telefono'    => $data->telefono ?? '',
            ':direccion'   => $data->direccion,
            ':piso_dpto'   => $data->piso_dpto ?? '',
            ':barrio_zona' => $data->barrio_zona ?? ''
        ]);

        if ($ok) {
            http_response_code(201);
            echo json_encode([
                "mensaje" => "Cuenta creada con éxito.",
                "cliente" => [
                    "email"       => $data->email,
                    "nombre"      => $data->nombre,
                    "apellido"    => $data->apellido,
                    "telefono"    => $data->telefono ?? '',
                    "direccion"   => $data->direccion,
                    "piso_dpto"   => $data->piso_dpto ?? '',
                    "barrio_zona" => $data->barrio_zona ?? ''
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["mensaje" => "Error al registrar el cliente."]);
        }
    }
} else {
    http_response_code(405);
    echo json_encode(["mensaje" => "Método no permitido."]);
}
?>