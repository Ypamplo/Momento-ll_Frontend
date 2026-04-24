function validarUsuarioDisponible() {

    const val = document.getElementById("reg-usuario").value.trim();
    const input = document.getElementById("reg-usuario");
    const ayuda = document.getElementById("ayuda-usuario");

    if (val.length === 0) {
        input.classList.remove("campo-ok", "campo-error");
        ayuda.textContent = "Solo letras, números y guion bajo";
        ayuda.className = "campo-ayuda";
        return;
    }

    const formatoOk = /^[a-zA-Z0-9_]+$/.test(val);

    if (!formatoOk) {
        input.classList.add("campo-error");
        input.classList.remove("campo-ok");
        ayuda.textContent = "Solo se permiten letras, números y _";
        ayuda.className = "campo-ayuda error";
        return;
    }

    const ocupado = auth.clientes.some(function (c) {
        return c.usuario === val;
    });

    if (ocupado) {
        input.classList.add("campo-error");
        input.classList.remove("campo-ok");
        ayuda.textContent = "❌ Usuario ya en uso";
        ayuda.className = "campo-ayuda error";
    } else {
        input.classList.add("campo-ok");
        input.classList.remove("campo-error");
        ayuda.textContent = "✔ Disponible";
        ayuda.className = "campo-ayuda ok";
    }
}

function evaluarFortaleza() {

    const pass = document.getElementById("reg-pass").value;
    const fill = document.getElementById("fortaleza-fill");
    const texto = document.getElementById("fortaleza-texto");

    if (pass.length === 0) {
        fill.style.width = "0%";
        texto.textContent = "";
        return;
    }

    let p = 0;
    if (pass.length >= 6) p++;
    if (pass.length >= 10) p++;
    if (/[A-Z]/.test(pass)) p++;
    if (/[0-9]/.test(pass)) p++;
    if (/[^a-zA-Z0-9]/.test(pass)) p++;

    const niveles = [
        { ancho: "20%", color: "#D94040", label: "Muy débil" },
        { ancho: "40%", color: "#D97040", label: "Débil" },
        { ancho: "60%", color: "#C8A84B", label: "Moderada" },
        { ancho: "80%", color: "#90C845", label: "Fuerte" },
        { ancho: "100%", color: "#1A9E72", label: "Muy fuerte" }
    ];

    const n = niveles[Math.min(p - 1, 4)];

    fill.style.width = n.ancho;
    fill.style.background = n.color;

    texto.textContent = "Fortaleza: " + n.label;
    texto.className = "campo-ayuda";
    texto.style.color = n.color;
}

function verificarCoincidencia() {

    const p1 = document.getElementById("reg-pass").value;
    const p2 = document.getElementById("reg-pass2").value;
    const input = document.getElementById("reg-pass2");
    const ayuda = document.getElementById("ayuda-pass2");

    if (p2.length === 0) {
        input.classList.remove("campo-ok", "campo-error");
        ayuda.textContent = "";
        return;
    }

    if (p1 === p2) {
        input.classList.add("campo-ok");
        input.classList.remove("campo-error");
        ayuda.textContent = "✔ Las contraseñas coinciden";
        ayuda.className = "campo-ayuda ok";
    } else {
        input.classList.add("campo-error");
        input.classList.remove("campo-ok");
        ayuda.textContent = "❌ No coinciden";
        ayuda.className = "campo-ayuda error";
    }
}

function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);

    if (input.type === "password") {
        input.type = "text";
        btn.textContent = "🙈";
    } else {
        input.type = "password";
        btn.textContent = "👁";
    }
}

function mostrarAlerta(id, mensaje, tipo) {
    const el = document.getElementById(id);
    if (!el) return;

    el.textContent = mensaje;
    el.className = "alerta " + tipo;
    el.style.display = "block";
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function registrarse() {

    const btn = document.getElementById("btn-registrar");

    const id = document.getElementById("reg-id").value.trim();
    const nombre = document.getElementById("reg-nombre").value.trim();
    const celular = document.getElementById("reg-celular").value.trim();
    const usuario = document.getElementById("reg-usuario").value.trim();
    const pass = document.getElementById("reg-pass").value;
    const pass2 = document.getElementById("reg-pass2").value;
    const terminos = document.getElementById("acepta-terminos").checked;
    const saldoAhorros = parseFloat(document.getElementById("reg-saldo-ahorros").value) || 0;
    const saldoCorriente = parseFloat(document.getElementById("reg-saldo-corriente").value) || 0;

    if (!id)
        return mostrarAlerta("alerta-reg", "El número de identificación es obligatorio.", "error");

    if (!nombre)
        return mostrarAlerta("alerta-reg", "El nombre completo es obligatorio.", "error");

    if (!celular)
        return mostrarAlerta("alerta-reg", "El número de celular es obligatorio.", "error");

    if (!usuario)
        return mostrarAlerta("alerta-reg", "El nombre de usuario es obligatorio.", "error");

    if (!/^[a-zA-Z0-9_]+$/.test(usuario))
        return mostrarAlerta("alerta-reg", "Usuario: solo letras, números y guion bajo.", "error");

    if (!pass)
        return mostrarAlerta("alerta-reg", "Ingresa una contraseña.", "error");

    if (saldoAhorros < 0 || saldoCorriente < 0)
        return mostrarAlerta("alerta-reg", "Los depósitos iniciales no pueden ser negativos.", "error");

    if (!terminos)
        return mostrarAlerta("alerta-reg", "Debes aceptar los Términos y Condiciones.", "error");

    btn.disabled = true;
    btn.textContent = "Creando cuenta...";

    try {
        auth.registrar(
            id, nombre, celular, usuario,
            pass, pass2,
            saldoAhorros, saldoCorriente
        );

        mostrarAlerta("alerta-reg", "✅ ¡Cuenta creada! Redirigiendo al inicio de sesión...", "exito");

        setTimeout(function () {
            window.location.href = "../index/index.html?login=1";
        }, 2000);

    } catch (e) {
        btn.disabled = false;
        btn.textContent = "Crear mi cuenta en Cavy Bank";

        mostrarAlerta("alerta-reg", e.message, "error");
    }
}