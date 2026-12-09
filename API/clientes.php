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

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    $accion = isset($data->accion) ? $data->accion : 'registro';

    // --- CASO 1: INICIAR SESIÓN ---
    if ($accion === 'login') {
        if (empty($data->email) || empty($data->password)) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Completá el email y la contraseña."]);
            exit;
        }

        $query = "SELECT email, nombre, apellido, telefono, piso_dpto, barrio_zona 
                  FROM clientes 
                  WHERE email = :email AND password = :password";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':email' => $data->email,
            ':password' => $data->password
        ]);

        $cliente = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($cliente) {
            http_response_code(200);
            echo json_encode(["mensaje" => "Bienvenido", "cliente" => $cliente]);
        } else {
            http_response_code(401);
            echo json_encode(["mensaje" => "Email o contraseña incorrectos."]);
        }

    // --- CASO 2: REGISTRAR NUEVO USUARIO ---
    } else {
        if (empty($data->email) || empty($data->password) || empty($data->nombre) || empty($data->apellido)) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Faltan datos obligatorios (email, contraseña, nombre y apellido)."]);
            exit;
        }

        // Verificar si el email ya existe
        $check = $db->prepare("SELECT email FROM clientes WHERE email = :email");
        $check->execute([':email' => $data->email]);
        if ($check->fetch()) {
            http_response_code(400);
            echo json_encode(["mensaje" => "Ese email ya está registrado. Probá iniciar sesión."]);
            exit;
        }

        $query = "INSERT INTO clientes (email, password, nombre, apellido, telefono, piso_dpto, barrio_zona) 
                  VALUES (:email, :password, :nombre, :apellido, :telefono, :piso_dpto, :barrio_zona)";
        $stmt = $db->prepare($query);

        $ok = $stmt->execute([
            ':email'       => $data->email,
            ':password'    => $data->password,
            ':nombre'      => $data->nombre,
            ':apellido'    => $data->apellido,
            ':telefono'    => $data->telefono ?? '',
            ':piso_dpto'   => $data->piso_dpto ?? '',
            ':barrio_zona' => $data->barrio_zona ?? ''
        ]);

        if ($ok) {
            http_response_code(201);
            echo json_encode([
                "mensaje" => "Cuenta creada con éxito.",
                "cliente" => [
                    "email" => $data->email,
                    "nombre" => $data->nombre,
                    "apellido" => $data->apellido,
                    "telefono" => $data->telefono ?? '',
                    "piso_dpto" => $data->piso_dpto ?? '',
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