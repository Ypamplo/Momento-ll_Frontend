class Cuenta {

    constructor(tipo, numeroCuenta, saldoInicial = 0) {
        this._tipo = tipo;
        this._numeroCuenta = numeroCuenta;
        this._saldo = saldoInicial;
        this._movimientos = [];
    }

    get tipo() { return this._tipo; }
    get numeroCuenta() { return this._numeroCuenta; }
    get saldo() { return this._saldo; }
    get movimientos() { return [...this._movimientos]; }

    consignar(monto) {
        if (monto <= 0) throw new Error("El monto debe ser mayor a cero.");
        this._saldo += monto;
        this._registrarMovimiento("Consignación", monto, true);
    }

    retirar(monto) {
        throw new Error("retirar() debe implementarse en la subclase.");
    }

    _registrarMovimiento(tipo, valor, esEntrada) {
        this._movimientos.unshift({
            fecha: new Date().toLocaleString("es-CO"),
            tipo,
            valor,
            esEntrada
        });
    }

    toJSON() {
        return {
            tipo: this._tipo,
            numeroCuenta: this._numeroCuenta,
            saldo: this._saldo,
            movimientos: this._movimientos
        };
    }
}