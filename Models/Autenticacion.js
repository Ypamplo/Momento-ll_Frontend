class Autenticacion {

    constructor() {
        this._sesionActiva = null;
        this._clientes = [];
        this._cargarDeStorage();
    }

    _guardarEnStorage() {
        const datos = this._clientes.map(c => ({
            identificacion: c._identificacion,
            nombre: c._nombre,
            celular: c._celular,
            usuario: c._usuario,
            password: c._password,
            intentosFallidos: c._intentosFallidos,
            bloqueado: c._bloqueado,
            cuentas: c._cuentas.map(cu => cu.toJSON())
        }));

        localStorage.setItem("cavybank_usuarios", JSON.stringify(datos));
    }

    _cargarDeStorage() {
        try {
            const raw = localStorage.getItem("cavybank_usuarios");
            const datos = JSON.parse(raw);

            datos.forEach(d => {
                const c = this._reconstruirCliente(d);
                this._clientes.push(c);
            });
        } catch (e) {
            console.warn("Error cargando usuarios:", e);
            localStorage.removeItem("cavybank_usuarios");
        }
    }

    _reconstruirCliente(d) {
        const c = new Cliente(
            d.identificacion, d.nombre, d.celular,
            d.usuario, d.password
        );

        c._intentosFallidos = d.intentosFallidos || 0;
        c._bloqueado = d.bloqueado || false;

        if (d.cuentas && d.cuentas.length === 3) {
            c._cuentas[0]._saldo = d.cuentas[0].saldo;
            c._cuentas[0]._movimientos = d.cuentas[0].movimientos || [];

            c._cuentas[1]._saldo = d.cuentas[1].saldo;
            c._cuentas[1]._movimientos = d.cuentas[1].movimientos || [];

            c._cuentas[2]._saldo = d.cuentas[2].saldo;
            c._cuentas[2]._movimientos = d.cuentas[2].movimientos || [];

            if (d.cuentas[2].deuda !== undefined) {
                c._cuentas[2]._deuda = d.cuentas[2].deuda;
            }
        }
        return c;
    }

    get clientes() { return this._clientes; }
    get sesionActiva() { return this._sesionActiva; }
    get haySession() { return this._sesionActiva !== null; }

    registrar(identificacion, nombre, celular, usuario, password, passwordConfirm, saldoAhorros = 0, saldoCorriente = 0) {

        if (!identificacion || !nombre || !celular || !usuario || !password)
            throw new Error("Todos los campos son obligatorios.");

        if (password.length < 6)
            throw new Error("La contraseña debe tener mínimo 6 caracteres.");

        if (password !== passwordConfirm)
            throw new Error("Las contraseñas no coinciden.");

        if (this._clientes.find(c => c.usuario === usuario))
            throw new Error("El nombre de usuario ya está en uso.");

        if (saldoAhorros < 0 || saldoCorriente < 0)
            throw new Error("Los saldos iniciales no pueden ser negativos.");

        const nuevo = new Cliente(identificacion, nombre, celular, usuario, password, saldoAhorros, saldoCorriente);
        this._clientes.push(nuevo);
        this._guardarEnStorage();
        return nuevo;
    }

    login(usuario, password) {
        const cliente = this._clientes.find(c => c.usuario === usuario);

        if (!cliente) throw new Error("Usuario no encontrado.");

        if (cliente.bloqueado) throw new Error("BLOQUEADO");

        const ok = cliente.verificarPassword(password);

        this._guardarEnStorage();

        if (!ok) {
            if (cliente.bloqueado) throw new Error("BLOQUEADO");

            const restantes = 3 - cliente.intentosFallidos;
            throw new Error(`INTENTOS:${restantes}`);
        }
        sessionStorage.setItem("cavybank_sesion", usuario);
        this._sesionActiva = cliente;
        return cliente;
    }

    restaurarSesion() {
        const usuario = sessionStorage.getItem("cavybank_sesion");
        if (!usuario) return null;
        const cliente = this._clientes.find(c => c.usuario === usuario);
        if (cliente) this._sesionActiva = cliente;
        return cliente;
    }

    logout() {
        this._sesionActiva = null;
        sessionStorage.removeItem("cavybank_sesion");
    }

    guardarCambios() {
        this._guardarEnStorage();
    }

    esAdmin(usuario, password) {
        return usuario === "admin" && password === "admin123";
    }

    desbloquearUsuario(usuario) {
        const c = this._clientes.find(cl => cl.usuario === usuario);
        if (!c) throw new Error("Usuario no encontrado.");
        if (!c.bloqueado) throw new Error("El usuario no está bloqueado.");

        c._bloqueado = false;
        c._intentosFallidos = 0;
        this._guardarEnStorage();
    }

    editarUsuario(usuario, datos) {
        const c = this._clientes.find(cl => cl.usuario === usuario);
        if (!c) throw new Error("Usuario no encontrado.");
        if (datos.nombre && datos.nombre.trim()) c._nombre = datos.nombre.trim();
        if (datos.celular && datos.celular.trim()) c._celular = datos.celular.trim();
        if (datos.password && datos.password.trim()) {
            if (datos.password.length < 6) throw new Error("La contraseña debe tener mínimo 6 caracteres.");
            c._password = datos.password.trim();
        }
        this._guardarEnStorage();
    }

    eliminarUsuario(usuario) {
        const idx = this._clientes.findIndex(cl => cl.usuario === usuario);
        if (idx === -1) throw new Error("Usuario no encontrado.");
        this._clientes.splice(idx, 1);
        this._guardarEnStorage();
    }

}

const auth = new Autenticacion();