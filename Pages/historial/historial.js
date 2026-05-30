function fmt(n) {
    return "$" + Math.round(n).toLocaleString("es-CO");
}

window.addEventListener("DOMContentLoaded", function () {

    const cliente = auth.sesionActiva || auth.clientes[0];

    if (!cliente) {
        document.getElementById("pantalla-sin-sesion").classList.remove("oculto");
        document.getElementById("pantalla-principal").classList.add("oculto");
        return;
    }

    renderResumenCliente(cliente);
    renderTarjetasCuentas(cliente);
    poblarSelectCuenta(cliente);
    aplicarFiltros();

});

function renderResumenCliente(cliente) {

    document.getElementById("rc-avatar").textContent = cliente.nombre.charAt(0).toUpperCase();
    document.getElementById("rc-nombre").textContent = cliente.nombre;
    document.getElementById("rc-id").textContent = "ID: " + cliente.identificacion;

    const opciones = { year: "numeric", month: "long", day: "numeric" };
    const fechaHoy = new Date().toLocaleDateString("es-CO", opciones);
    document.getElementById("rc-fecha").textContent = "Fecha: " + fechaHoy;

    let totalSaldo = 0;

    for (let i = 0; i < cliente.cuentas.length; i++) {
        const cuenta = cliente.cuentas[i];

        if (cuenta.tipo !== "Crédito") {
            totalSaldo = totalSaldo + cuenta.saldo;
        }
    }

    document.getElementById("rc-total").textContent = fmt(totalSaldo);
}

function renderTarjetasCuentas(cliente) {

    const cont = document.getElementById("tarjetas-resumen");
    cont.innerHTML = "";

    for (let i = 0; i < cliente.cuentas.length; i++) {
        const cuenta = cliente.cuentas[i];

        let clase;
        if (cuenta.tipo === "Ahorros") clase = "ahorros";
        else if (cuenta.tipo === "Corriente") clase = "corriente";
        else clase = "credito";

        let extra;
        if (cuenta.tipo === "Ahorros") {
            extra = "Tasa: 1.5% mensual";
        } else if (cuenta.tipo === "Corriente") {
            extra = "Límite c/sobregiro: " + fmt(cuenta.limiteRetiro);
        } else {
            extra = "Cupo total: " + fmt(cuenta._cupoTotal);
        }

        const div = document.createElement("div");
        div.className = "tar-card " + clase;

        div.innerHTML =
            '<div class="tar-tipo">Cuenta ' + cuenta.tipo + '</div>' +
            '<div class="tar-num">' + cuenta.numeroCuenta + '</div>' +
            '<div class="tar-saldo">' + fmt(cuenta.saldo) + '</div>' +
            '<div class="tar-extra">' + extra + ' · ' + cuenta.movimientos.length + ' movimiento(s)</div>';

        cont.appendChild(div);
    }
}

function poblarSelectCuenta(cliente) {

    const sel = document.getElementById("filt-cuenta");
    sel.innerHTML = '<option value="">Todas las cuentas</option>';

    for (let i = 0; i < cliente.cuentas.length; i++) {
        const c = cliente.cuentas[i];
        const op = document.createElement("option");
        op.value = c.numeroCuenta;
        op.textContent = "Cuenta " + c.tipo + " (" + c.numeroCuenta + ")";
        sel.appendChild(op);
    }
}

function obtenerTodosMovimientos() {

    const cliente = auth.sesionActiva || auth.clientes[0];
    if (!cliente) return [];

    const todos = [];

    for (let i = 0; i < cliente.cuentas.length; i++) {
        const cuenta = cliente.cuentas[i];

        for (let j = 0; j < cuenta.movimientos.length; j++) {
            const mov = cuenta.movimientos[j];

            const movConCuenta = {
                tipo: mov.tipo,
                fecha: mov.fecha,
                valor: mov.valor,
                esEntrada: mov.esEntrada,
                numeroCuenta: cuenta.numeroCuenta,
                tipoCuenta: cuenta.tipo
            };

            todos.push(movConCuenta);
        }
    }

    todos.sort(function (a, b) {
        return new Date(b.fecha) - new Date(a.fecha);
    });

    return todos;
}

function aplicarFiltros() {

    const filtroCuenta = document.getElementById("filt-cuenta").value;
    const filtroTipo = document.getElementById("filt-tipo").value;
    const filtroBuscar = document.getElementById("filt-buscar").value.toLowerCase().trim();

    const todosLosMovs = obtenerTodosMovimientos();
    const movsFiltrados = [];

    for (let i = 0; i < todosLosMovs.length; i++) {
        const mov = todosLosMovs[i];

        if (filtroCuenta !== "" && mov.numeroCuenta !== filtroCuenta) {
            continue;
        }

        if (filtroTipo === "entrada" && mov.esEntrada !== true) {
            continue;
        }
        if (filtroTipo === "salida" && mov.esEntrada !== false) {
            continue;
        }

        if (filtroBuscar !== "") {
            const enTipo = mov.tipo.toLowerCase().includes(filtroBuscar);
            const enCuenta = mov.numeroCuenta.toLowerCase().includes(filtroBuscar);

            if (!enTipo && !enCuenta) {
                continue;
            }
        }

        movsFiltrados.push(mov);
    }

    renderListaMovimientos(movsFiltrados);

    document.getElementById("mov-contador").textContent =
        movsFiltrados.length + " movimiento(s)";
}

function limpiarFiltros() {
    document.getElementById("filt-cuenta").value = "";
    document.getElementById("filt-tipo").value = "";
    document.getElementById("filt-buscar").value = "";
    aplicarFiltros();
}

function renderListaMovimientos(movimientos) {

    const lista = document.getElementById("lista-mov");
    lista.innerHTML = "";

    if (movimientos.length === 0) {
        lista.innerHTML = '<li class="mov-vacio">No se encontraron movimientos.</li>';
        return;
    }

    let fechaActual = "";

    for (let i = 0; i < movimientos.length; i++) {
        const mov = movimientos[i];

        const fechaDia = mov.fecha.split(",")[0];

        if (fechaDia !== fechaActual) {
            fechaActual = fechaDia;
            const separador = document.createElement("li");
            separador.className = "mov-grupo-fecha";
            separador.textContent = fechaDia;
            lista.appendChild(separador);
        }

        let icono;
        let claseIcono;

        if (mov.tipo.startsWith("Consignación")) { icono = "⬆"; claseIcono = "mov-i-entrada"; }
        else if (mov.tipo.startsWith("Retiro")) { icono = "⬇"; claseIcono = "mov-i-salida"; }
        else if (mov.tipo.startsWith("Transferencia enviada")) { icono = "→"; claseIcono = "mov-i-transfer"; }
        else if (mov.tipo.startsWith("Transferencia recibida")) { icono = "←"; claseIcono = "mov-i-transfer"; }
        else if (mov.tipo.startsWith("Interés")) { icono = "%"; claseIcono = "mov-i-interes"; }
        else { icono = "•"; claseIcono = "mov-i-salida"; }

        const claseValor = mov.esEntrada ? "mov-pos" : "mov-neg";
        const signo = mov.esEntrada ? "+" : "−";

        const li = document.createElement("li");
        li.className = "mov-item";
        li.innerHTML =
            '<div class="mov-izq">' +
            '<div class="mov-icono ' + claseIcono + '">' + icono + '</div>' +
            '<div>' +
            '<div class="mov-tipo">' + mov.tipo + '</div>' +
            '<div class="mov-cuenta">' + mov.numeroCuenta + ' · ' + mov.tipoCuenta + '</div>' +
            '<div class="mov-fecha">' + mov.fecha + '</div>' +
            '</div>' +
            '</div>' +
            '<div class="mov-der">' +
            '<div class="mov-monto ' + claseValor + '">' + signo + fmt(mov.valor) + '</div>' +
            '</div>';

        lista.appendChild(li);
    }
}