const inputUsuario = document.getElementById("usuario");
const inputContrasena = document.getElementById("contrasena");
const btnIngresar = document.getElementById("btnIngresar");
const cajaMensaje = document.getElementById("mensaje");
const cajaContador = document.getElementById("contadorIntentos");
const spanIntentos = document.getElementById("numeroIntentos");

function mostrarMensaje(texto, tipo) {
    if (cajaMensaje === null) return;

    cajaMensaje.textContent = texto;
    cajaMensaje.className = "mensaje " + tipo;
    cajaMensaje.classList.remove("oculto");
}

function mostrarContador(intentos) {
    if (spanIntentos !== null) {
        spanIntentos.textContent = intentos;
    }
    if (cajaContador !== null) {
        cajaContador.classList.remove("oculto");
    }
}

function limpiarErrores() {
    const errUsu = document.getElementById("error-usuario");
    const errPas = document.getElementById("error-contrasena");
    if (errUsu !== null) errUsu.textContent = "";
    if (errPas !== null) errPas.textContent = "";

    if (inputUsuario !== null) inputUsuario.classList.remove("invalido");
    if (inputContrasena !== null) inputContrasena.classList.remove("invalido");
}

btnIngresar.addEventListener("click", function () {

    limpiarErrores();

    const usuario = inputUsuario.value.trim();
    const contrasena = inputContrasena.value;

    let hayError = false;

    if (usuario === "") {
        const el = document.getElementById("error-usuario");
        if (el !== null) el.textContent = "Escribe tu usuario.";
        if (inputUsuario !== null) inputUsuario.classList.add("invalido");
        hayError = true;
    }

    if (contrasena === "") {
        const el = document.getElementById("error-contrasena");
        if (el !== null) el.textContent = "Escribe tu contraseña.";
        if (inputContrasena !== null) inputContrasena.classList.add("invalido");
        hayError = true;
    }

    if (hayError) return;

    if (auth.esAdmin(usuario, contrasena)) {
        sessionStorage.setItem("cavybank_admin", "1");
        window.location.href = "../admin/admin.html";
        return;
    }

    try {
        auth.login(usuario, contrasena);

        mostrarMensaje("✅ Bienvenido. Redirigiendo...", "exito");

        setTimeout(function () {
            window.location.href = "../index/index.html";
        }, 1500);

    } catch (e) {

        if (e.message === "BLOQUEADO") {
            mostrarMensaje(
                "🔒 Cuenta bloqueada. Contacta al administrador del banco.",
                "bloqueado"
            );
            if (btnIngresar !== null) btnIngresar.disabled = true;

        } else if (e.message.startsWith("INTENTOS:")) {
            const partes = e.message.split(":");
            const restantes = parseInt(partes[1]);

            mostrarContador(3 - restantes);

            mostrarMensaje(
                "❌ Contraseña incorrecta. Te quedan " + restantes + " intento(s).",
                "error-general"
            );

        } else {
            mostrarMensaje("❌ " + e.message, "error-general");
        }
    }

});

document.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        if (btnIngresar !== null) btnIngresar.click();
    }
});

window.addEventListener("DOMContentLoaded", function () {

<<<<<<< HEAD
    const params = new URLSearchParams(window.location.search);

    // Si viene del flujo admin (?admin=1), limpiar sesión usuario y mostrar formulario
    if (params.get("admin") === "1") {
        auth.logout();
        return;
    }

=======
>>>>>>> f96a00495bcfd6a650e3148ae33a4415c7701cd8
    const sesionExistente = auth.restaurarSesion();

    if (sesionExistente !== null) {
        window.location.href = "../index/index.html";
        return;
    }

<<<<<<< HEAD
=======
    const params = new URLSearchParams(window.location.search);

>>>>>>> f96a00495bcfd6a650e3148ae33a4415c7701cd8
    if (params.get("logout") === "1") {
        mostrarMensaje("Sesión cerrada correctamente.", "exito");
    }

});