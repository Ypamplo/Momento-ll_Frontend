class CuentaAhorros extends Cuenta {

    constructor(numeroCuenta, saldoInicial = 0) {
        super("Ahorros", numeroCuenta, saldoInicial);
        this._tasaMensual = 0.015;
    }

    get tasaMensual() { return this._tasaMensual; }

    retirar(monto) {
        if (monto <= 0) throw new Error("El monto debe ser mayor a cero.");

        const interes = monto * this._tasaMensual;
        const totalADescontar = monto + interes;

        if (totalADescontar > this._saldo)
            throw new Error(`Saldo insuficiente. Disponible: ${fmt(this._saldo)}`);

        this._saldo -= interes;
        this._registrarMovimiento("Interés aplicado (1.5%)", interes, false);

        this._saldo -= monto;
        this._registrarMovimiento("Retiro", monto, false);
    }

    toJSON() {
        return {
            ...super.toJSON(),
            tasaMensual: this._tasaMensual
        };
    }
}