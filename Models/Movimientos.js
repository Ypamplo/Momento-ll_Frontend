class Movimientos {

    constructor(tipo, valor, esEntrada, cuentaOrigen = null, cuentaDestino = null) {

        this._id = Date.now().toString();
        this._fecha = new Date().toLocaleString("es-CO");

        this._tipo = tipo;
        this._valor = valor;
        this._esEntrada = esEntrada;

        this._cuentaOrigen = cuentaOrigen;
        this._cuentaDestino = cuentaDestino;
    }

    get id() { return this._id; }
    get fecha() { return this._fecha; }
    get tipo() { return this._tipo; }
    get valor() { return this._valor; }
    get esEntrada() { return this._esEntrada; }
    get cuentaOrigen() { return this._cuentaOrigen; }
    get cuentaDestino() { return this._cuentaDestino; }

    toJSON() {
        return {
            id: this._id,
            fecha: this._fecha,
            tipo: this._tipo,
            valor: this._valor,
            esEntrada: this._esEntrada,
            cuentaOrigen: this._cuentaOrigen,
            cuentaDestino: this._cuentaDestino
        };
    }

    static desdeJSON(obj) {
        const mov = new Movimientos(
            obj.tipo,
            obj.valor,
            obj.esEntrada,
            obj.cuentaOrigen || null,
            obj.cuentaDestino || null
        );
        mov._id = obj.id;
        mov._fecha = obj.fecha;
        return mov;
    }
}