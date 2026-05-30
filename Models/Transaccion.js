class Transaccion {

    constructor(cuenta, tipo, monto, extras = {}) {
        this._cuenta = cuenta;
        this._tipo = tipo;
        this._monto = monto;
        this._extras = extras;
        this._resultado = null;
    }

    ejecutar() {

        if (this._tipo === "consignar") {

            this._cuenta.consignar(this._monto);

            this._resultado = {
                exito: true,
                nuevoSaldo: this._cuenta.saldo
            };

        } else if (this._tipo === "retirar") {

            if (this._cuenta.tipo === "Crédito") {

                const { tasa, cuotaMensual } = this._cuenta.retirar(
                    this._monto,
                    this._extras.numCuotas || 1
                );

                this._resultado = {
                    exito: true,
                    cuotaMensual,
                    tasa,
                    nuevoSaldo: this._cuenta.saldo
                };

            } else {
                this._cuenta.retirar(this._monto);

                this._resultado = {
                    exito: true,
                    nuevoSaldo: this._cuenta.saldo
                };
            }

        } else {
            throw new Error(`Tipo desconocido: ${this._tipo}`);
        }

        return this._resultado;
    }

    get resultado() { return this._resultado; }
}