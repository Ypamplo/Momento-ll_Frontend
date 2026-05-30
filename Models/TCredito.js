class TCredito extends Cuenta {

    constructor(numeroCuenta, cupoCredito = 5000000) {
        super("Crédito", numeroCuenta, cupoCredito);
        this._cupoTotal = cupoCredito;
        this._deuda = 0;
    }

    get cupoTotal() { return this._cupoTotal; }
    get cupoDisponible() { return this._saldo; }
    get deuda() { return this._deuda; }

    calcularCuota(capital, numCuotas) {

        let tasa;
        if (numCuotas <= 2) tasa = 0;
        else if (numCuotas <= 6) tasa = 0.019;
        else tasa = 0.023;

        let cuotaMensual;

        if (tasa === 0) {
            cuotaMensual = capital / numCuotas;
        } else {
            cuotaMensual = (capital * tasa) / (1 - Math.pow(1 + tasa, -numCuotas));
        }

        return { tasa, cuotaMensual };
    }

    retirar(monto, numCuotas = 1) {

        if (monto <= 0) throw new Error("El monto debe ser mayor a cero.");

        if (monto > this._saldo)
            throw new Error(`Cupo insuficiente. Disponible: ${fmt(this._saldo)}`);

        const { tasa, cuotaMensual } = this.calcularCuota(monto, numCuotas);

        this._saldo -= monto;
        this._deuda += monto;

        const detalle = `Compra a ${numCuotas} cuota(s) | Pago mensual: ${fmt(cuotaMensual)}`;
        this._registrarMovimiento(detalle, monto, false);

        return { tasa, cuotaMensual };
    }

    toJSON() {
        return {
            ...super.toJSON(),
            cupoTotal: this._cupoTotal,
            deuda: this._deuda
        };
    }
<<<<<<< HEAD
}
// Pago a tarjeta de crédito
TCredito.prototype.pagar = function(monto) {
    if (monto <= 0) throw new Error("El monto debe ser mayor a cero.");
    if (this._deuda <= 0) throw new Error("No tienes deuda pendiente en la tarjeta.");
    const pagoReal = Math.min(monto, this._deuda);
    this._saldo += pagoReal;
    this._deuda -= pagoReal;
    this._registrarMovimiento("Pago a tarjeta de crédito", pagoReal, true);
    return { pagoReal, nuevaDeuda: this._deuda, nuevoCupo: this._saldo };
};
=======
}
>>>>>>> f96a00495bcfd6a650e3148ae33a4415c7701cd8
