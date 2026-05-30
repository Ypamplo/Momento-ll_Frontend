window.addEventListener("DOMContentLoaded", function () {

    const esAdmin = sessionStorage.getItem("cavybank_admin");

    if (!esAdmin) {
        alert("Acceso restringido. Solo administradores.");
<<<<<<< HEAD
        // Limpiar sesión de usuario normal para que el admin pueda autenticarse
        sessionStorage.removeItem("cavybank_sesion");
        window.location.href = "../login/login.html?admin=1";
=======
        window.location.href = "../login/login.html";
>>>>>>> f96a00495bcfd6a650e3148ae33a4415c7701cd8
        return;
    }

    renderTabla();

});

function mostrarAlertaGlobal(msg, tipo) {

    const el = document.getElementById("alerta-global");

    if (el === null) return;

    el.textContent = msg;
    el.className = "alerta " + tipo;
    el.style.display = "block";

    if (tipo !== "error") {
        setTimeout(function () {
            el.style.display = "none";
        }, 5000);
    }

    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function mostrarAlertaModal(id, msg, tipo) {
    const el = document.getElementById(id);
    if (el === null) return;

    el.textContent = msg;
    el.className = "alerta " + tipo;
    el.style.display = "block";
}

function limpiarAlertaModal(id) {
    const el = document.getElementById(id);
    if (el !== null) {
        el.style.display = "none";
        el.className = "alerta";
    }
}

function renderTabla() {

    const tbody = document.getElementById("tbody-usuarios");
    const vacio = document.getElementById("tabla-vacia");
    const clientes = auth.clientes;

    tbody.innerHTML = "";

    if (clientes.length === 0) {
        document.getElementById("tabla-usuarios").style.display = "none";
        vacio.style.display = "block";
        return;
    }

    document.getElementById("tabla-usuarios").style.display = "table";
    vacio.style.display = "none";

    for (let i = 0; i < clientes.length; i++) {

        const c = clientes[i];
        const tr = document.createElement("tr");

        let badgeClass;
        let badgeText;

        if (c.bloqueado) {
            badgeClass = "badge badge-bloqueado";
            badgeText = "Bloqueado";
        } else {
            badgeClass = "badge badge-activo";
            badgeText = "Activo";
        }

        const intentosN = c.intentosFallidos;
        let intentosCls;

        if (intentosN >= 3) intentosCls = "intentos-chip intentos-3";
        else if (intentosN === 2) intentosCls = "intentos-chip intentos-2";
        else if (intentosN === 1) intentosCls = "intentos-chip intentos-1";
        else intentosCls = "intentos-chip intentos-0";

        let intentosTxt;
        if (intentosN === 0) {
            intentosTxt = '<span class="intentos-chip intentos-0">—</span>';
        } else {
            intentosTxt = '<span class="' + intentosCls + '">' + intentosN + ' / 3</span>';
        }

        let btnDesbloquear = "";

        if (c.bloqueado) {
            btnDesbloquear =
                '<button class="btn-icon btn-icon-unlock" ' +
                'onclick="desbloquear(\'' + c.usuario + '\')">' +
                '🔓 Desbloquear</button>';
        }

        tr.innerHTML =
            '<td>' + c.identificacion + '</td>' +
            '<td>' + c.nombre + '</td>' +
            '<td><code style="color:var(--purple-l);font-size:12px;">@' + c.usuario + '</code></td>' +
            '<td>' + c.celular + '</td>' +
            '<td><span class="' + badgeClass + '">' + badgeText + '</span></td>' +
            '<td>' + intentosTxt + '</td>' +
            '<td class="col-acciones">' +
            '<div class="acciones-grupo">' +
            btnDesbloquear +
            '<button class="btn-icon btn-icon-edit" ' +
            'onclick="abrirModalEditar(\'' + c.usuario + '\')">✏️ Editar</button>' +
            '<button class="btn-icon btn-icon-del" ' +
            'onclick="abrirModalEliminar(\'' + c.usuario + '\')">🗑️ Eliminar</button>' +
            '</div>' +
            '</td>';

        tbody.appendChild(tr);

    }
}

function desbloquear(usuario) {

    try {
        auth.desbloquearUsuario(usuario);
        mostrarAlertaGlobal("✅ Usuario @" + usuario + " desbloqueado correctamente.", "exito");
        renderTabla();
    } catch (e) {
        mostrarAlertaGlobal(e.message, "error");
    }
}

function abrirModalEditar(usuario) {

    let clienteEncontrado = null;

    for (let i = 0; i < auth.clientes.length; i++) {
        if (auth.clientes[i].usuario === usuario) {
            clienteEncontrado = auth.clientes[i];
            break;
        }
    }

    if (clienteEncontrado === null) return;

    limpiarAlertaModal("alerta-editar");

    document.getElementById("editar-usuario-key").value = usuario;

    document.getElementById("editar-nombre").value = clienteEncontrado.nombre;
    document.getElementById("editar-celular").value = clienteEncontrado.celular;
    document.getElementById("editar-password").value = "";

    abrirModal("modal-editar");
}

function guardarEdicion() {

    const usuario = document.getElementById("editar-usuario-key").value;
    const nombre = document.getElementById("editar-nombre").value.trim();
    const celular = document.getElementById("editar-celular").value.trim();
    const password = document.getElementById("editar-password").value.trim();

    if (nombre === "" || celular === "") {
        mostrarAlertaModal("alerta-editar", "Nombre y celular son obligatorios.", "error");
        return;
    }

    let nuevoPassword;
    if (password !== "") {
        nuevoPassword = password;
    } else {
        nuevoPassword = undefined;
    }

    try {
        auth.editarUsuario(usuario, {
            nombre: nombre,
            celular: celular,
            password: nuevoPassword
        });
        cerrarModal("modal-editar");
        mostrarAlertaGlobal("✅ Usuario @" + usuario + " actualizado correctamente.", "exito");
        renderTabla();
    } catch (e) {
        mostrarAlertaModal("alerta-editar", e.message, "error");
    }
}

function abrirModalEliminar(usuario) {

    document.getElementById("eliminar-usuario-key").value = usuario;

    document.getElementById("eliminar-msg").textContent =
        "¿Seguro que deseas eliminar al usuario @" + usuario + "? Esta acción no se puede deshacer.";

    abrirModal("modal-eliminar");
}

function confirmarEliminar() {

    const usuario = document.getElementById("eliminar-usuario-key").value;

    try {
        auth.eliminarUsuario(usuario);
        cerrarModal("modal-eliminar");
        mostrarAlertaGlobal("🗑️ Usuario @" + usuario + " eliminado del sistema.", "info");
        renderTabla();
    } catch (e) {
        mostrarAlertaGlobal(e.message, "error");
    }
}

function abrirModalAgregar() {
    limpiarAlertaModal("alerta-agregar");

    const campos = [
        "agregar-id",
        "agregar-nombre",
        "agregar-celular",
        "agregar-usuario",
        "agregar-password",
        "agregar-confirmar"
    ];

    for (let i = 0; i < campos.length; i++) {
        const el = document.getElementById(campos[i]);
        if (el !== null) {
            el.value = "";
        }
    }

    abrirModal("modal-agregar");
}

function guardarNuevoUsuario() {

    const id = document.getElementById("agregar-id").value.trim();
    const nombre = document.getElementById("agregar-nombre").value.trim();
    const celular = document.getElementById("agregar-celular").value.trim();
    const usuario = document.getElementById("agregar-usuario").value.trim();
    const pass = document.getElementById("agregar-password").value;
    const confirmar = document.getElementById("agregar-confirmar").value;

    if (id === "" || nombre === "" || celular === "" ||
        usuario === "" || pass === "" || confirmar === "") {
        mostrarAlertaModal("alerta-agregar", "Todos los campos son obligatorios.", "error");
        return;
    }

    try {
        auth.registrar(id, nombre, celular, usuario, pass, confirmar);
        cerrarModal("modal-agregar");
        mostrarAlertaGlobal("✅ Usuario @" + usuario + " creado exitosamente.", "exito");
        renderTabla();
    } catch (e) {
        mostrarAlertaModal("alerta-agregar", e.message, "error");
    }
}

function abrirModal(id) {
    const m = document.getElementById(id);
    if (m !== null) {
        m.style.display = "flex";
        document.body.style.overflow = "hidden";
    }
}

function cerrarModal(id) {
    const m = document.getElementById(id);
    if (m !== null) {
        m.style.display = "none";
        document.body.style.overflow = "";
    }
}

function cerrarModalSiOverlay(event, id) {
    if (event.target.id === id) {
        cerrarModal(id);
    }
}

document.addEventListener("keydown", function (e) {

    if (e.key !== "Escape") return;

    const modales = ["modal-editar", "modal-eliminar", "modal-agregar"];

    for (let i = 0; i < modales.length; i++) {
        cerrarModal(modales[i]);
    }
});

function cerrarSesionAdmin() {
    sessionStorage.removeItem("cavybank_admin");
<<<<<<< HEAD
    sessionStorage.removeItem("cavybank_sesion");
    window.location.href = "../login/login.html?admin=1";
=======

    window.location.href = "../login/login.html";
>>>>>>> f96a00495bcfd6a650e3148ae33a4415c7701cd8
}