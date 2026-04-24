class Transferencia {

    constructor(cuentaOrigen, cuentaDestino, monto) {
        this._origen = cuentaOrigen;
        this._destino = cuentaDestino;
        this._monto = monto;
    }

    _validar() {

        if (this._monto <= 0)
            throw new Error("El monto debe ser mayor a cero.");

        if (this._origen.numeroCuenta === this._destino.numeroCuenta)
            throw new Error("No se puede transferir al mismo producto.");

        if (this._origen.tipo === "Crédito")
            throw new Error("No se puede transferir desde una Tarjeta de Crédito.");

        if (this._origen.tipo === "Ahorros" && this._monto > this._origen.saldo)
            throw new Error(`Saldo insuficiente. Disponible: ${fmt(this._origen.saldo)}`);

        if (this._origen.tipo === "Corriente" && this._monto > this._origen.limiteRetiro)
            throw new Error(`Supera el límite. Máximo: ${fmt(this._origen.limiteRetiro)}`);
    }

    ejecutar() {

        this._validar();

        this._origen._saldo -= this._monto;
        this._origen._registrarMovimiento(
            `Transferencia enviada → ${this._destino.numeroCuenta}`,
            this._monto,
            false
        );

        this._destino._saldo += this._monto;
        this._destino._registrarMovimiento(
            `Transferencia recibida ← ${this._origen.numeroCuenta}`,
            this._monto,
            true
        );

        return {
            exito: true,
            montoTransferido: this._monto,
            nuevoSaldoOrigen: this._origen.saldo
        };
    }
}