function fmt(n) {
    return "$" + Math.round(n).toLocaleString("es-CO");
}

function mostrarAlerta(idElemento, mensaje, tipo) {
    const el = document.getElementById(idElemento);
    if (el === null) return;

    el.textContent = mensaje;
    el.className = "alerta " + tipo;
    el.style.display = "block";

    if (tipo !== "error") {
        setTimeout(function () {
            el.style.display = "none";
        }, 5000);
    }
}

function limpiarAlerta(id) {
    const el = document.getElementById(id);
    if (el !== null) {
        el.style.display = "none";
        el.className = "alerta";
    }
}

function mostrarPantalla(id) {

    const pantallas = document.querySelectorAll(".pantalla");

    for (let i = 0; i < pantallas.length; i++) {
        pantallas[i].classList.remove("activa");
        pantallas[i].style.display = "none";
    }

    const objetivo = document.getElementById(id);
    if (objetivo === null) return;
    objetivo.style.display = "flex";
    objetivo.classList.add("activa");
    window.scrollTo(0, 0);
}

function irSeccion(id, itemEl) {

    const secciones = document.querySelectorAll(".sec");
    for (let i = 0; i < secciones.length; i++) {
        secciones[i].classList.remove("activa");
    }

    const items = document.querySelectorAll(".sid-item");
    for (let i = 0; i < items.length; i++) {
        items[i].classList.remove("activo");
    }

    const sec = document.getElementById("sec-" + id);
    if (sec !== null) sec.classList.add("activa");

    if (itemEl !== null) itemEl.classList.add("activo");

    if (id === "saldo") renderGridCuentas();
    if (id === "movimientos") { poblarSelectsCuentas(); renderMovimientos(); }
    if (id === "retirar") { poblarSelectsCuentas(); onCambioRetiro(); }
    if (id === "consignar" || id === "transferir") poblarSelectsCuentas();
}

function irARegistro() {
    window.location.href = "../registro/registro.html";
}

function toggleMenu() {
    const nav = document.getElementById("nav-links");
    const btn = document.getElementById("btn-hamburger");
    if (nav === null) return;
    const estaAbierto = nav.classList.toggle("open");
    if (btn !== null) btn.setAttribute("aria-expanded", estaAbierto);
}

function iniciarSesion() {
    limpiarAlerta("alerta-login");

    const intentosBox = document.getElementById("intentos-box");
    const bloqueadoBox = document.getElementById("bloqueado-box");
    const btnLogin = document.getElementById("btn-login");

    if (intentosBox !== null) intentosBox.style.display = "none";
    if (bloqueadoBox !== null) bloqueadoBox.style.display = "none";
    if (btnLogin !== null) btnLogin.disabled = false;

    const usuario = document.getElementById("login-usuario").value.trim();
    const password = document.getElementById("login-pass").value;

    if (usuario === "" || password === "") {
        mostrarAlerta("alerta-login", "Ingresa tu usuario y contraseña.", "error");
        return;
    }

    if (auth.esAdmin(usuario, password)) {
        sessionStorage.setItem("cavybank_admin", "1");
        window.location.href = "../admin/admin.html";
        return;
    }

    try {
        const cliente = auth.login(usuario, password);
        cargarPanel(cliente);
        mostrarPantalla("pantalla-panel");

    } catch (e) {

        if (e.message === "BLOQUEADO") {
            if (bloqueadoBox !== null) bloqueadoBox.style.display = "block";
            if (btnLogin !== null) btnLogin.disabled = true;

        } else if (e.message.startsWith("INTENTOS:")) {
            const partes = e.message.split(":");
            const restantes = partes[1];

            if (intentosBox !== null) {
                intentosBox.style.display = "block";
                intentosBox.textContent = "⚠️ Contraseña incorrecta. Intentos restantes: " + restantes;
            }
            mostrarAlerta("alerta-login", "Contraseña incorrecta.", "error");

        } else {
            mostrarAlerta("alerta-login", e.message, "error");
        }
    }
}

function cerrarSesion() {
    auth.logout();

    const campoUsuario = document.getElementById("login-usuario");
    const campoPass = document.getElementById("login-pass");
    const intentosBox = document.getElementById("intentos-box");
    const bloqueadoBox = document.getElementById("bloqueado-box");
    const btnLogin = document.getElementById("btn-login");

    if (campoUsuario !== null) campoUsuario.value = "";
    if (campoPass !== null) campoPass.value = "";
    if (intentosBox !== null) intentosBox.style.display = "none";
    if (bloqueadoBox !== null) bloqueadoBox.style.display = "none";
    if (btnLogin !== null) btnLogin.disabled = false;

    mostrarPantalla("pantalla-inicio");
}

function cargarPanel(cliente) {

    const avatar = document.getElementById("panel-avatar");
    const nombre = document.getElementById("panel-nombre");
    if (avatar !== null) avatar.textContent = cliente.nombre.charAt(0).toUpperCase();
    if (nombre !== null) nombre.textContent = cliente.nombre;

    poblarSelectsCuentas();
    renderGridCuentas();
    cargarFormularioPerfil();

    const itemSaldo = document.querySelector('.sid-item[data-sec="saldo"]');
    irSeccion("saldo", itemSaldo);
}

function renderGridCuentas() {
    const grid = document.getElementById("grid-cuentas");
    if (grid === null || auth.sesionActiva === null) return;

    grid.innerHTML = "";

    for (let i = 0; i < auth.sesionActiva.cuentas.length; i++) {
        const cuenta = auth.sesionActiva.cuentas[i];

        let clase;
        if (cuenta.tipo === "Ahorros") clase = "t-ahorros";
        else if (cuenta.tipo === "Corriente") clase = "t-corriente";
        else clase = "t-credito";

        let icono;
        if (cuenta.tipo === "Ahorros") icono = "🏦";
        else if (cuenta.tipo === "Corriente") icono = "💳";
        else if (cuenta.tipo === "Crédito") icono = "💎";
        else icono = "💰";

        let extra;
        if (cuenta.tipo === "Ahorros") {
            extra = "Tasa: 1.5% mensual";
        } else if (cuenta.tipo === "Corriente") {
            extra = "Límite c/sobregiro: " + fmt(cuenta.limiteRetiro);
        } else {
            extra = "Cupo total: " + fmt(cuenta._cupoTotal) + " | Deuda: " + fmt(cuenta.deuda);
        }

        const lbl = cuenta.tipo === "Crédito" ? "Cupo disponible" : "Saldo disponible";

        const div = document.createElement("div");
        div.className = "cuenta-card " + clase;
        div.innerHTML =
            '<div class="cc-badge">' + icono + '</div>' +
            '<div class="cc-tipo">Cuenta ' + cuenta.tipo + '</div>' +
            '<div class="cc-num">' + cuenta.numeroCuenta + '</div>' +
            '<div class="cc-label">' + lbl + '</div>' +
            '<div class="cc-saldo">' + fmt(cuenta.saldo) + '</div>' +
            '<div class="cc-extra">' + extra + '</div>';

        const cuentaRef = cuenta;
        const divRef = div;
        div.onclick = function () { verDetalleSaldo(cuentaRef, divRef); };

        grid.appendChild(div);
    }
}

function verDetalleSaldo(cuenta, cardEl) {
    const cards = document.querySelectorAll(".cuenta-card");
    for (let i = 0; i < cards.length; i++) {
        cards[i].classList.remove("seleccionada");
    }
    cardEl.classList.add("seleccionada");

    const det = document.getElementById("detalle-saldo");
    if (det === null) return;
    det.style.display = "block";

    const lbl = cuenta.tipo === "Crédito" ? "Cupo disponible" : "Saldo disponible";
    document.getElementById("detalle-label").textContent = "Cuenta " + cuenta.tipo + " — " + cuenta.numeroCuenta;
    document.getElementById("detalle-monto").textContent = fmt(cuenta.saldo);
    document.getElementById("detalle-num").textContent = lbl;
}

function poblarSelectsCuentas() {
    const cliente = auth.sesionActiva;
    if (cliente === null) return;

    const idsSelect = ["sel-consignar", "sel-retirar", "sel-transf-origen", "sel-mov-cuenta"];

    for (let i = 0; i < idsSelect.length; i++) {
        const sel = document.getElementById(idsSelect[i]);
        if (sel === null) continue;

        const previo = sel.value;
        sel.innerHTML = "";

        for (let j = 0; j < cliente.cuentas.length; j++) {
            const cuenta = cliente.cuentas[j];
            const op = document.createElement("option");
            op.value = cuenta.numeroCuenta;
            op.textContent = "Cuenta " + cuenta.tipo + " (" + cuenta.numeroCuenta + ") — " + fmt(cuenta.saldo);
            sel.appendChild(op);
        }

        if (previo !== "") sel.value = previo;
    }

    actualizarDestinosTransf();
}

function consignar() {
    limpiarAlerta("alerta-consignar");

    const numCuenta = document.getElementById("sel-consignar").value;
    const monto = parseFloat(document.getElementById("monto-consignar").value);

    if (!monto || monto <= 0) {
        mostrarAlerta("alerta-consignar", "Ingresa un monto válido mayor a cero.", "error");
        return;
    }

    try {
        const cuenta = auth.sesionActiva.getCuentaPorNumero(numCuenta);
        if (cuenta === null) throw new Error("Cuenta no encontrada.");

        const tx = new Transaccion(cuenta, "consignar", monto);
        const res = tx.ejecutar();

        auth.guardarCambios();

        document.getElementById("monto-consignar").value = "";
        poblarSelectsCuentas();
        renderGridCuentas();

        mostrarAlerta("alerta-consignar",
            "✅ Consignación exitosa. Nuevo saldo: " + fmt(res.nuevoSaldo), "exito");
    } catch (e) {
        mostrarAlerta("alerta-consignar", e.message, "error");
    }
}

function onCambioRetiro() {
    const sel = document.getElementById("sel-retirar");
    if (sel === null || auth.sesionActiva === null) return;

    const cuenta = auth.sesionActiva.getCuentaPorNumero(sel.value);
    if (cuenta === null) return;

    const panelCuotas = document.getElementById("panel-cuotas");
    const infoLimite = document.getElementById("info-limite-retiro");
    if (panelCuotas === null || infoLimite === null) return;

    if (cuenta.tipo === "Crédito") {
        panelCuotas.style.display = "block";
        infoLimite.textContent = "Cupo disponible: " + fmt(cuenta.saldo);
    } else if (cuenta.tipo === "Corriente") {
        panelCuotas.style.display = "none";
        infoLimite.textContent = "Saldo: " + fmt(cuenta.saldo) +
            " | Límite con sobregiro 20%: " + fmt(cuenta.limiteRetiro);
    } else {
        panelCuotas.style.display = "none";
        infoLimite.textContent = "Saldo disponible: " + fmt(cuenta.saldo) +
            " — Se aplica interés 1.5% al retirar";
    }

    const res = document.getElementById("resumen-cuota");
    if (res !== null) res.style.display = "none";
    const inp = document.getElementById("monto-retirar");
    if (inp !== null) inp.value = "";
}

function calcularCuota() {
    const sel = document.getElementById("sel-retirar");
    if (sel === null || auth.sesionActiva === null) return;

    const cuenta = auth.sesionActiva.getCuentaPorNumero(sel.value);
    if (cuenta === null || cuenta.tipo !== "Crédito") return;

    const monto = parseFloat(document.getElementById("monto-retirar").value);
    const n = parseInt(document.getElementById("num-cuotas").value);
    const res = document.getElementById("resumen-cuota");

    if (!monto || monto <= 0 || res === null) {
        if (res !== null) res.style.display = "none";
        return;
    }

    const resultado = cuenta.calcularCuota(monto, n);

    document.getElementById("rc-capital").textContent = fmt(monto);

    const tasaTexto = resultado.tasa === 0
        ? "0% (sin interés)"
        : (resultado.tasa * 100).toFixed(1) + "%";

    document.getElementById("rc-tasa").textContent = tasaTexto;
    document.getElementById("rc-num").textContent = n;
    document.getElementById("rc-cuota").textContent = fmt(resultado.cuotaMensual);
    res.style.display = "block";
}

function retirar() {
    limpiarAlerta("alerta-retirar");
    const numCuenta = document.getElementById("sel-retirar").value;
    const monto = parseFloat(document.getElementById("monto-retirar").value);

    if (!monto || monto <= 0) {
        mostrarAlerta("alerta-retirar", "Ingresa un monto válido mayor a cero.", "error");
        return;
    }

    try {
        const cuenta = auth.sesionActiva.getCuentaPorNumero(numCuenta);
        if (cuenta === null) throw new Error("Cuenta no encontrada.");

        const extras = {};
        if (cuenta.tipo === "Crédito") {
            extras.numCuotas = parseInt(document.getElementById("num-cuotas").value) || 1;
        }

        const tx = new Transaccion(cuenta, "retirar", monto, extras);
        const res = tx.ejecutar();
        auth.guardarCambios();

        document.getElementById("monto-retirar").value = "";
        const rc = document.getElementById("resumen-cuota");
        if (rc !== null) rc.style.display = "none";
        poblarSelectsCuentas();
        renderGridCuentas();
        onCambioRetiro();

        const msg = res.cuotaMensual
            ? "✅ Compra registrada. Cuota mensual: " + fmt(res.cuotaMensual) + " × " + extras.numCuotas + " cuota(s)"
            : "✅ Retiro exitoso. Nuevo saldo: " + fmt(res.nuevoSaldo);
        mostrarAlerta("alerta-retirar", msg, "exito");
    } catch (e) {
        mostrarAlerta("alerta-retirar", e.message, "error");
    }
}

function actualizarDestinosTransf() {
    const selOrigen = document.getElementById("sel-transf-origen");
    const selDest = document.getElementById("sel-transf-destino");
    if (selDest === null || auth.sesionActiva === null) return;

    const origenNum = selOrigen !== null ? selOrigen.value : null;
    selDest.innerHTML = "";

    for (let i = 0; i < auth.sesionActiva.cuentas.length; i++) {
        const c = auth.sesionActiva.cuentas[i];
        if (c.numeroCuenta !== origenNum) {
            const op = document.createElement("option");
            op.value = "propio:" + c.numeroCuenta;
            op.textContent = "[Mía] Cuenta " + c.tipo + " (" + c.numeroCuenta + ")";
            selDest.appendChild(op);
        }
    }

    for (let j = 0; j < auth.clientes.length; j++) {
        const cl = auth.clientes[j];
        if (cl.usuario !== auth.sesionActiva.usuario) {
            for (let k = 0; k < cl.cuentas.length; k++) {
                const op = document.createElement("option");
                op.value = "otro:" + cl.usuario + ":" + cl.cuentas[k].numeroCuenta;
                op.textContent = "[" + cl.nombre + "] Cuenta " + cl.cuentas[k].tipo +
                    " (" + cl.cuentas[k].numeroCuenta + ")";
                selDest.appendChild(op);
            }
        }
    }

    if (selDest.options.length === 0) {
        const op = document.createElement("option");
        op.textContent = "Sin destinos disponibles";
        op.disabled = true;
        selDest.appendChild(op);
    }
}

function transferir() {
    limpiarAlerta("alerta-transferir");
    const origenNum = document.getElementById("sel-transf-origen").value;
    const destVal = document.getElementById("sel-transf-destino").value;
    const monto = parseFloat(document.getElementById("monto-transf").value);

    if (!monto || monto <= 0) {
        mostrarAlerta("alerta-transferir", "Ingresa un monto válido.", "error");
        return;
    }
    if (!destVal) {
        mostrarAlerta("alerta-transferir", "Selecciona una cuenta destino.", "error");
        return;
    }

    try {
        const cuentaOrigen = auth.sesionActiva.getCuentaPorNumero(origenNum);
        if (cuentaOrigen === null) throw new Error("Cuenta origen no encontrada.");

        const partes = destVal.split(":");
        let cuentaDestino;

        if (partes[0] === "propio") {
            cuentaDestino = auth.sesionActiva.getCuentaPorNumero(partes[1]);
        } else {
            let clienteDestino = null;
            for (let i = 0; i < auth.clientes.length; i++) {
                if (auth.clientes[i].usuario === partes[1]) {
                    clienteDestino = auth.clientes[i];
                    break;
                }
            }
            if (clienteDestino === null) throw new Error("Usuario destino no encontrado.");
            cuentaDestino = clienteDestino.getCuentaPorNumero(partes[2]);
        }

        if (cuentaDestino === null) throw new Error("Cuenta destino no encontrada.");

        const transf = new Transferencia(cuentaOrigen, cuentaDestino, monto);
        const res = transf.ejecutar();
        auth.guardarCambios();
        document.getElementById("monto-transf").value = "";
        poblarSelectsCuentas();
        renderGridCuentas();
        mostrarAlerta("alerta-transferir",
            "✅ Transferencia exitosa de " + fmt(res.montoTransferido) + ".", "exito");
    } catch (e) {
        mostrarAlerta("alerta-transferir", e.message, "error");
    }
}

function renderMovimientos() {
    const sel = document.getElementById("sel-mov-cuenta");
    const lista = document.getElementById("lista-movimientos");
    if (lista === null || auth.sesionActiva === null) return;

    lista.innerHTML = "";
    const numCuenta = sel !== null ? sel.value : null;
    if (numCuenta === null) return;

    const cuenta = auth.sesionActiva.getCuentaPorNumero(numCuenta);

    if (cuenta === null || cuenta.movimientos.length === 0) {
        lista.innerHTML = '<li class="mov-vacio">Sin movimientos registrados.</li>';
        return;
    }

    for (let i = 0; i < cuenta.movimientos.length; i++) {
        const mov = cuenta.movimientos[i];
        const li = document.createElement("li");
        li.className = "mov-item";

        let claseIco;
        if (mov.esEntrada) claseIco = "mov-entrada";
        else if (mov.tipo.toLowerCase().includes("transfer")) claseIco = "mov-traslado";
        else claseIco = "mov-salida";

        const claseVal = mov.esEntrada ? "mov-pos" : "mov-neg";
        const signo = mov.esEntrada ? "+" : "−";

        let icono = "•";
        if (mov.tipo.startsWith("Consignación")) icono = "⬆";
        else if (mov.tipo.startsWith("Retiro")) icono = "⬇";
        else if (mov.tipo.startsWith("Compra")) icono = "💳";
        else if (mov.tipo.startsWith("Transferencia enviada")) icono = "→";
        else if (mov.tipo.startsWith("Transferencia recibida")) icono = "←";
        else if (mov.tipo.startsWith("Interés")) icono = "%";
        else if (mov.tipo.startsWith("Pago")) icono = "✔";

        li.innerHTML =
            '<div class="mov-izq">' +
            '<div class="mov-icono ' + claseIco + '">' + icono + '</div>' +
            '<div>' +
            '<div class="mov-desc">' + mov.tipo + '</div>' +
            '<div class="mov-fecha">' + mov.fecha + '</div>' +
            '</div>' +
            '</div>' +
            '<div class="mov-valor ' + claseVal + '">' + signo + fmt(mov.valor) + '</div>';

        lista.appendChild(li);
    }
}

function cargarFormularioPerfil() {
    const c = auth.sesionActiva;
    if (c === null) return;

    const ids = ["perf-id", "perf-nombre", "perf-celular", "perf-usuario"];
    const vals = [c.identificacion, c.nombre, c.celular, c.usuario];

    for (let i = 0; i < ids.length; i++) {
        const el = document.getElementById(ids[i]);
        if (el !== null) el.value = vals[i];
    }
}

function guardarPerfil() {
    limpiarAlerta("alerta-perfil");
    const nombre = document.getElementById("perf-nombre").value.trim();
    const celular = document.getElementById("perf-celular").value.trim();

    if (nombre === "" || celular === "") {
        mostrarAlerta("alerta-perfil", "Nombre y celular son obligatorios.", "error");
        return;
    }

    auth.sesionActiva.nombre = nombre;
    auth.sesionActiva.celular = celular;
    auth.guardarCambios();

    const pn = document.getElementById("panel-nombre");
    const pa = document.getElementById("panel-avatar");
    if (pn !== null) pn.textContent = nombre;
    if (pa !== null) pa.textContent = nombre.charAt(0).toUpperCase();

    mostrarAlerta("alerta-perfil", "✅ Perfil actualizado correctamente.", "exito");
}

function cambiarPassword() {
    limpiarAlerta("alerta-perfil");

    const usuario = document.getElementById("pass-usuario").value.trim();
    const actual = document.getElementById("pass-actual").value;
    const nueva = document.getElementById("pass-nueva").value;
    const confirmar = document.getElementById("pass-confirmar").value;

    if (usuario === "" || actual === "" || nueva === "" || confirmar === "") {
        mostrarAlerta("alerta-perfil", "Completa todos los campos.", "error");
        return;
    }
    if (usuario !== auth.sesionActiva.usuario) {
        mostrarAlerta("alerta-perfil", "El usuario no coincide con la sesión activa.", "error");
        return;
    }
    if (actual !== auth.sesionActiva.password) {
        mostrarAlerta("alerta-perfil", "Contraseña actual incorrecta.", "error");
        return;
    }
    if (nueva.length < 6) {
        mostrarAlerta("alerta-perfil", "La nueva contraseña debe tener mínimo 6 caracteres.", "error");
        return;
    }
    if (nueva !== confirmar) {
        mostrarAlerta("alerta-perfil", "Las contraseñas nuevas no coinciden.", "error");
        return;
    }

    auth.sesionActiva.password = nueva;
    auth.guardarCambios();

    const campos = ["pass-usuario", "pass-actual", "pass-nueva", "pass-confirmar"];
    for (let i = 0; i < campos.length; i++) {
        const el = document.getElementById(campos[i]);
        if (el !== null) el.value = "";
    }
    mostrarAlerta("alerta-perfil", "✅ Contraseña actualizada correctamente.", "exito");
}

function tabPerfil(tab, el) {
    const tabs = document.querySelectorAll("#sec-perfil .tab");
    for (let i = 0; i < tabs.length; i++) tabs[i].classList.remove("activo");
    el.classList.add("activo");

    const tabDatos = document.getElementById("tab-datos");
    const tabPass = document.getElementById("tab-pass");

    if (tab === "datos") {
        if (tabDatos !== null) tabDatos.style.display = "block";
        if (tabPass !== null) tabPass.style.display = "none";
    } else {
        if (tabDatos !== null) tabDatos.style.display = "none";
        if (tabPass !== null) tabPass.style.display = "block";
    }
    limpiarAlerta("alerta-perfil");
}

window.addEventListener("DOMContentLoaded", function () {

    const params = new URLSearchParams(window.location.search);

    if (params.get("login") === "1") {
        mostrarPantalla("pantalla-login");
        return;
    }

    const clienteRestorado = auth.restaurarSesion();

    if (clienteRestorado !== null) {
        cargarPanel(clienteRestorado);
        mostrarPantalla("pantalla-panel");
        return;
    }

    mostrarPantalla("pantalla-inicio");

    document.addEventListener("click", function (e) {
        const nav = document.getElementById("nav-links");
        const btn = document.getElementById("btn-hamburger");
        if (nav !== null && btn !== null) {
            if (!nav.contains(e.target) && !btn.contains(e.target)) {
                nav.classList.remove("open");
            }
        }
    });

});