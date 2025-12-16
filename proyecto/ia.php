<?php
header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);
$mensaje = $data["mensaje"];

$clave = " clave en archivo docx";  

$payload = [
    "model" => "llama3-8b-8192",   
    "messages" => [
        ["role" => "system", "content" => "Eres un asistente académico experto que ayuda a estudiantes."],
        ["role" => "user", "content" => $mensaje]
    ]
];

$curl = curl_init();
curl_setopt_array($curl, [
    CURLOPT_URL => "https://api.groq.com/openai/v1/chat/completions",
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        "Content-Type: application/json",
        "Authorization: Bearer $clave"
    ],
    CURLOPT_POSTFIELDS => json_encode($payload)
]);

$response = curl_exec($curl);
curl_close($curl);

echo $response;
