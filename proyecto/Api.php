<?php
include("chatbot_academico.php");

$data = json_decode(file_get_contents("php://input"), true);


if (!$data || !isset($data["accion"])) {
    echo json_encode([
        "status" => "error",
        "mensaje" => "No llegó JSON o falta 'accion'"
    ]);
    exit;
}

$accion = $data["accion"];


if ($accion == "buscarEstudiante") {

    $cedula = $conn->real_escape_string($data["cedula"]);
    $sql = "SELECT * FROM estudiantes WHERE cedula='$cedula'";
    $result = $conn->query($sql);

    if ($result->num_rows > 0) {
        echo json_encode(["status" => "ok", "data" => $result->fetch_assoc()]);
    } else {
        echo json_encode(["status" => "no_encontrado"]);
    }
    exit;
}


if ($accion == "registrarSolicitud") {

    $id_est = $data["estudiante_id"];
    $id_cert = $data["certificado_id"];

    $sql = "INSERT INTO solicitudes (estudiante_id, certificado_id)
            VALUES ('$id_est', '$id_cert')";

    if ($conn->query($sql)) {
        echo json_encode(["status" => "ok", "mensaje" => "Solicitud registrada"]);
    } else {
        echo json_encode(["status" => "error"]);
    }
    exit;
}

$conn->close();
?>
