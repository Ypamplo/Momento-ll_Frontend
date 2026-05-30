class CCorriente extends Cuenta {

    constructor(numeroCuenta, saldoInicial = 0) {
        super("Corriente", numeroCuenta, saldoInicial);
        this._porcentajeSobregiro = 0.20;
    }

    get porcentajeSobregiro() { return this._porcentajeSobregiro; }

    get limiteRetiro() {
        return this._saldo * (1 + this._porcentajeSobregiro);
    }

    retirar(monto) {
        if (monto <= 0) throw new Error("El monto debe ser mayor a cero.");

        const limite = this.limiteRetiro;

        if (monto > limite)
            throw new Error(
                `Supera el límite de retiro. Máximo: ${fmt(limite)} (incluye 20% sobregiro)`
            );

        this._saldo -= monto;
        this._registrarMovimiento("Retiro", monto, false);
    }

    toJSON() {
        return {
            ...super.toJSON(),
            porcentajeSobregiro: this._porcentajeSobregiro
        };
    }
}