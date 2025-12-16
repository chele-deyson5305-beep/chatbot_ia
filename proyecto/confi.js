let estadoChat = "inicio";
let estudianteDatos = null;
let certificadoSeleccionado = null;
async function consultarIA(texto) {
    const respuesta = await fetch("ia.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: texto })
    });

    const data = await respuesta.json();
    return data.choices[0].message.content;
}


function agregarMensaje(texto, tipo = "bot") {
    const chat = document.getElementById("chatbox");
    const mensaje = document.createElement("div");
    mensaje.className = `message ${tipo}`;
    mensaje.textContent = texto;
    chat.appendChild(mensaje);
    chat.scrollTop = chat.scrollHeight;
}

function sendMessage() {
    async function sendMessage() {
    const input = document.getElementById("userInput");
    const texto = input.value.trim();
    if (texto === "") return;

    agregarMensaje(texto, "user");

    if (estadoChat !== "inicio" && 
        estadoChat !== "esperandoCedula" && 
        estadoChat !== "seleccionCertificado") {

        const respuestaIA = await consultarIA(texto);
        agregarMensaje(respuestaIA, "bot");
        input.value = "";
        return;
    }

    procesarMensaje(texto);
    input.value = "";
}

    const input = document.getElementById("userInput");
    const texto = input.value.trim();
    if (texto === "") return;

    agregarMensaje(texto, "user");
    procesarMensaje(texto);
    input.value = "";
}

async function procesarMensaje(texto) {

    if (estadoChat === "inicio") {
        agregarMensaje("Hola 👋 Soy el Chatbot Académico. \nIngresa tu cédula:");
        estadoChat = "esperandoCedula";
        return;
    }

    if (estadoChat === "esperandoCedula") {
        const cedula = texto;

        const respuesta = await fetch("api.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                accion: "buscarEstudiante",
                cedula: cedula
            })
        });

        const data = await respuesta.json();

        if (data.status !== "ok") {
            agregarMensaje("Cédula no encontrada ❌");
            return;
        }

        estudianteDatos = data.data;

        if (estudianteDatos.estado !== "activo") {
            agregarMensaje("Estudiante inactivo ❌");
            estadoChat = "inicio";
            return;
        }

        if (estudianteDatos.tiene_deuda == 1) {
            agregarMensaje("Tienes deudas pendientes 💸");
            estadoChat = "inicio";
            return;
        }

        agregarMensaje(
            `Perfecto ${estudianteDatos.nombres}\n` +
            "Elige un certificado:\n" +
            "1️⃣ Matrícula\n2️⃣ Notas\n3️⃣ Asistencia\n4️⃣ No adeudar\n5️⃣ Prácticas"
        );

        estadoChat = "seleccionCertificado";
        return;
    }

    if (estadoChat === "seleccionCertificado") {
        const opciones = { "1":1, "2":2, "3":3, "4":4, "5":5 };

        if (!opciones[texto]) {
            agregarMensaje("Opción inválida ❌");
            return;
        }

        certificadoSeleccionado = opciones[texto];

        const respuesta = await fetch("api.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                accion: "registrarSolicitud",
                estudiante_id: estudianteDatos.id,
                certificado_id: certificadoSeleccionado
            })
        });

        const data = await respuesta.json();

        if (data.status === "ok") {
            agregarMensaje("Solicitud registrada correctamente ✅");
        } else {
            agregarMensaje("Error registrando ❌");
        }

        estadoChat = "inicio";
    }
}

agregarMensaje("Bienvenido, escribe cualquier cosa para empezar 👇");
