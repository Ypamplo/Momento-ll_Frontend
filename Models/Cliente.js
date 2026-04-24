class Cliente {

    constructor(identificacion, nombre, celular, usuario, password, saldoAhorros = 0, saldoCorriente = 0) {

        this._identificacion = identificacion;
        this._nombre = nombre;
        this._celular = celular;
        this._usuario = usuario;
        this._password = password;

        this._intentosFallidos = 0;
        this._bloqueado = false;

        this._cuentas = [];
        this._inicializarCuentas(saldoAhorros, saldoCorriente);
    }

    _inicializarCuentas(saldoAhorros = 0, saldoCorriente = 0) {

        const base = Math.floor(100000 + Math.random() * 900000).toString();

        this._cuentas.push(new CuentaAhorros("CA-" + base, saldoAhorros));
        this._cuentas.push(new CCorriente("CC-" + (parseInt(base) + 1), saldoCorriente));
        this._cuentas.push(new TCredito("TC-" + (parseInt(base) + 2), 5000000));
    }

    get identificacion() { return this._identificacion; }

    get nombre() { return this._nombre; }
    set nombre(v) { this._nombre = v; }

    get celular() { return this._celular; }
    set celular(v) { this._celular = v; }

    get usuario() { return this._usuario; }

    get password() { return this._password; }
    set password(v) { this._password = v; }

    get intentosFallidos() { return this._intentosFallidos; }
    get bloqueado() { return this._bloqueado; }
    get cuentas() { return this._cuentas; }

    verificarPassword(pass) {

        if (this._bloqueado) return false;

        if (this._password === pass) {
            this._intentosFallidos = 0;
            return true;
        }

        this._intentosFallidos++;

        if (this._intentosFallidos >= 3) this._bloqueado = true;

        return false;
    }

    getCuentaPorNumero(numero) {
        return this._cuentas.find(c => c.numeroCuenta === numero) || null;
    }

    toJSON() {
        return {
            identificacion: this._identificacion,
            nombre: this._nombre,
            celular: this._celular,
            usuario: this._usuario,
            password: this._password,
            intentosFallidos: this._intentosFallidos,
            bloqueado: this._bloqueado,
            cuentas: this._cuentas.map(c => c.toJSON())
        };
    }
}