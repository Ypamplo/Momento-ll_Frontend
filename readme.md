# CavyBank — Prompt para Reconstrucción del Proyecto

---

## Descripción General

Crea una aplicación web bancaria llamada **Cavy Bank** — "Financial Solutions". Es una banca digital 100% del lado del cliente (sin backend, sin base de datos): toda la persistencia se hace con `localStorage` y `sessionStorage`. Está escrita en **HTML + CSS + JavaScript puro** (ES6 con clases), sin frameworks ni librerías externas.

La app está en **español colombiano** (moneda COP, locale `es-CO`).

---

## Estructura de Carpetas

Genera exactamente esta estructura de archivos:

```
cavybank_Beta6/
├── .vscode/
│   └── settings.json
├── Models/
│   ├── Autenticacion.js
│   ├── CAhorros.js
│   ├── CCorriente.js
│   ├── Cuenta.js
│   ├── Movimientos.js
│   ├── TCredito.js
│   ├── Transaccion.js
│   └── Transferencia.js
└── Pages/
    ├── admin/
    │   ├── admin.html
    │   ├── admin.css
    │   └── admin.js
    ├── historial/
    │   ├── historial.html
    │   ├── historial.css
    │   └── historial.js
    ├── index/
    │   ├── index.html
    │   ├── index.css
    │   └── index.js
    ├── login/
    │   ├── login.html
    │   ├── login.css
    │   └── login.js
    └── registro/
        ├── registro.html
        ├── registro.css
        └── registro.js
```

---

## Configuración VSCode

**`.vscode/settings.json`**
```json
{
    "liveServer.settings.port": 5501
}
```

---

## Modelos (Models/)

### Jerarquía de clases

```
Cuenta (base)
├── CuentaAhorros  (CAhorros.js)
├── CCorriente     (CCorriente.js)
└── TCredito       (TCredito.js)

Cliente            (Cliente.js)
Movimientos        (Movimientos.js)
Transaccion        (Transaccion.js)
Transferencia      (Transferencia.js)
Autenticacion      (Autenticacion.js)
```

Todos los archivos de modelos se referencian globalmente: no usan `import/export`. Se cargan con `<script>` en orden en los HTML.

---

### `Models/Cuenta.js` — Clase base abstracta

```javascript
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
```

---

### `Models/CAhorros.js` — Cuenta de Ahorros

- Extiende `Cuenta` con tipo `"Ahorros"`.
- Tiene `_tasaMensual = 0.015` (1.5%).
- Al retirar: cobra interés del 1.5% sobre el monto retirado. Primero descuenta el interés (registra movimiento "Interés aplicado (1.5%)"), luego descuenta el monto (registra "Retiro").
- Valida que `totalADescontar = monto + interes` no supere `_saldo`.
- `toJSON()` incluye `tasaMensual`.

---

### `Models/CCorriente.js` — Cuenta Corriente

- Extiende `Cuenta` con tipo `"Corriente"`.
- Tiene `_porcentajeSobregiro = 0.20` (20%).
- Getter `limiteRetiro` = `this._saldo * 1.20`.
- Al retirar: valida que `monto <= limiteRetiro`, luego descuenta y registra "Retiro".
- `toJSON()` incluye `porcentajeSobregiro`.

---

### `Models/TCredito.js` — Tarjeta de Crédito

- Extiende `Cuenta` con tipo `"Crédito"`. Cupo inicial: `5,000,000`.
- El "saldo" representa el cupo disponible; `_deuda` arranca en 0.
- Getters: `cupoTotal`, `cupoDisponible` (= `_saldo`), `deuda`.
- **`calcularCuota(capital, numCuotas)`**:
  - `numCuotas <= 2`: tasa = 0 (sin interés), cuota = capital / numCuotas.
  - `3-6 cuotas`: tasa = 0.019 mensual.
  - `7+ cuotas`: tasa = 0.023 mensual.
  - Usa fórmula de cuota fija: `cuota = (capital * tasa) / (1 - (1+tasa)^(-n))`.
  - Retorna `{ tasa, cuotaMensual }`.
- **`retirar(monto, numCuotas = 1)`**: valida cupo, descuenta de `_saldo`, suma a `_deuda`, registra movimiento con detalle `"Compra a N cuota(s) | Pago mensual: $X"`, retorna `{ tasa, cuotaMensual }`.
- **`pagar(monto)`** (añadido como prototype): valida que haya deuda, aplica `pagoReal = Math.min(monto, deuda)`, devuelve cupo, reduce deuda, registra "Pago a tarjeta de crédito". Retorna `{ pagoReal, nuevaDeuda, nuevoCupo }`.
- `toJSON()` incluye `cupoTotal` y `deuda`.

---

### `Models/Movimientos.js` — Registro de movimiento

```javascript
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
    // Getters para todos los campos
    // toJSON() serializa todos los campos
    // static desdeJSON(obj) reconstruye una instancia con id y fecha del JSON
}
```

---

### `Models/Transaccion.js` — Ejecutor de operaciones

Clase que envuelve una operación sobre una cuenta:
- Constructor: `(cuenta, tipo, monto, extras = {})`.
- **`ejecutar()`**:
  - `"consignar"` → llama `cuenta.consignar(monto)`, retorna `{ exito: true, nuevoSaldo }`.
  - `"retirar"` sobre Crédito → llama `cuenta.retirar(monto, extras.numCuotas || 1)`, retorna `{ exito, cuotaMensual, tasa, nuevoSaldo }`.
  - `"retirar"` en otras cuentas → llama `cuenta.retirar(monto)`, retorna `{ exito: true, nuevoSaldo }`.
- Getter `resultado`.

---

### `Models/Transferencia.js` — Transferencia entre cuentas

Constructor: `(cuentaOrigen, cuentaDestino, monto)`.

**`_validar()`** lanza errores si:
- `monto <= 0`.
- Origen y destino tienen el mismo número de cuenta.
- La cuenta origen es de tipo `"Crédito"`.
- Tipo `"Ahorros"` y `monto > origen.saldo`.
- Tipo `"Corriente"` y `monto > origen.limiteRetiro`.

**`ejecutar()`**: descuenta de origen (registra `"Transferencia enviada → DESTINO"`), suma a destino (registra `"Transferencia recibida ← ORIGEN"`). Retorna `{ exito: true, montoTransferido, nuevoSaldoOrigen }`.

---

### `Models/Cliente.js`

```javascript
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
```

- **`_inicializarCuentas()`**: genera un número base aleatorio de 6 dígitos. Crea 3 cuentas:
  - `CuentaAhorros("CA-" + base, saldoAhorros)`
  - `CCorriente("CC-" + (base+1), saldoCorriente)`
  - `TCredito("TC-" + (base+2), 5000000)`
- Getters y setters: `identificacion` (solo get), `nombre`, `celular`, `usuario` (solo get), `password`, `intentosFallidos` (solo get), `bloqueado` (solo get), `cuentas` (solo get).
- **`verificarPassword(pass)`**: si bloqueado retorna false. Si la clave es correcta, resetea `_intentosFallidos` y retorna true. Si es incorrecta, incrementa intentos; si llega a 3, bloquea. Retorna false.
- **`getCuentaPorNumero(numero)`**: busca en `_cuentas`.
- **`toJSON()`**: serializa todos los campos incluyendo cuentas.

---

### `Models/Autenticacion.js`

Clase singleton instanciada como `const auth = new Autenticacion()` en cada HTML.

**Constructor**: inicializa `_sesionActiva = null`, `_clientes = []`, llama `_cargarDeStorage()`.

**`_guardarEnStorage()`**: serializa `_clientes` a `localStorage["cavybank_usuarios"]`.

**`_cargarDeStorage()`**: lee y parsea `localStorage["cavybank_usuarios"]`. Reconstruye cada cliente con `_reconstruirCliente(d)`. Si falla, limpia el storage.

**`_reconstruirCliente(d)`**: crea un `Cliente` con los datos básicos. Restaura `_intentosFallidos`, `_bloqueado`. Si hay 3 cuentas en el JSON, restaura saldos y movimientos de cada una. Si la 3ª cuenta tiene `deuda`, la restaura también.

**`registrar(identificacion, nombre, celular, usuario, password, passwordConfirm, saldoAhorros, saldoCorriente)`**:
- Valida que todos los campos básicos estén llenos.
- Valida que la contraseña tenga al menos 6 caracteres.
- Valida que las contraseñas coincidan.
- Valida que el usuario no esté en uso.
- Valida que los saldos no sean negativos.
- Crea y agrega el nuevo cliente, guarda en storage.

**`login(usuario, password)`**: busca el cliente. Si no existe: `throw new Error("Usuario no encontrado.")`. Llama `verificarPassword`. Si retorna false: revisa si quedó bloqueado → `throw "BLOQUEADO"`, sino → `throw "INTENTOS:" + intentosFallidos`. Si es correcto: asigna `_sesionActiva`, guarda en storage.

**`logout()`**: limpia `_sesionActiva`, limpia `sessionStorage["cavybank_sesion"]`.

**`esAdmin(usuario, password)`**: credenciales hardcodeadas `"admin"` / `"admin123"`.

**`desbloquear(usuario)`**: encuentra el cliente y resetea `_intentosFallidos = 0` y `_bloqueado = false`, guarda.

**`eliminarCliente(usuario)`**: filtra el cliente del array, guarda. Si era el activo, hace logout.

Getters: `clientes`, `sesionActiva`, `haySession`.

---

## Páginas

### Convenciones globales

- Función helper en todos los JS de Pages: `function fmt(n) { return "$" + Math.round(n).toLocaleString("es-CO"); }`.
- Todas las páginas (excepto login/registro) verifican sesión al cargar con `DOMContentLoaded`.
- Los scripts se cargan en orden en el HTML: primero todos los Modelos, luego el JS de la página. La ruta relativa desde Pages/xxx/ hacia Models/ es `../../Models/`.

---

### `Pages/login/`

**Propósito**: página de login independiente con su propio HTML/CSS/JS.

**login.html**: formulario con campos `#usuario` y `#contrasena`, botón `#btnIngresar`, elementos `#mensaje`, `#contadorIntentos`, `#numeroIntentos`. Scripts: carga todos los modelos + `login.js`.

**login.js**:
- Referencias a elementos al inicio del archivo (no dentro de funciones).
- `mostrarMensaje(texto, tipo)`: asigna texto y clase CSS al elemento mensaje.
- `mostrarContador(intentos)`: muestra `#contadorIntentos` con el número actualizado.
- `limpiarErrores()`: limpia mensajes de error inline en los inputs.
- Listener en `btnIngresar`:
  - Valida campos vacíos, muestra errores inline (`#error-usuario`, `#error-contrasena`).
  - Intenta `auth.esAdmin(usuario, password)` → si es admin, guarda `sessionStorage["cavybank_admin"] = "1"` y redirige a `../admin/admin.html`.
  - Llama `auth.login(usuario, password)` en try/catch:
    - Éxito: guarda `sessionStorage["cavybank_sesion"] = usuario`, muestra mensaje éxito, redirige a `../index/index.html` tras 1500ms.
    - Catch `"BLOQUEADO"`: muestra mensaje bloqueado, deshabilita botón.
    - Catch `"INTENTOS:N"`: muestra contador y mensaje con intentos restantes.
    - Otros: muestra mensaje de error general.
- Detecta `?admin=1` en la URL para mostrar indicador visual de login admin.

**login.css**: diseño de pantalla completa, centrado, con estilo moderno. Colores principales verde oscuro / blanco. Clases: `.mensaje`, `.exito`, `.error-general`, `.bloqueado`, `.invalido` para inputs, `.oculto`.

---

### `Pages/registro/`

**Propósito**: formulario de registro de nuevo usuario.

**registro.html**: campos `#reg-id`, `#reg-nombre`, `#reg-celular`, `#reg-usuario`, `#reg-pass`, `#reg-pass2`. Campos opcionales de saldo inicial: `#reg-saldo-ahorros`, `#reg-saldo-corriente`. Elementos de feedback: `#ayuda-usuario`, `#fortaleza-fill`, `#fortaleza-texto`, `#ayuda-pass2`. Botón submit y enlace de regreso al login.

**registro.js**:
- **`validarUsuarioDisponible()`** (evento `input` en el campo usuario):
  - Si está vacío: estado neutro.
  - Si contiene caracteres inválidos (solo `[a-zA-Z0-9_]`): muestra error.
  - Consulta `auth.clientes.some(c => c.usuario === val)`:
    - En uso: campo en error, texto "❌ Usuario ya en uso".
    - Libre: campo en OK, texto "✔ Disponible".
- **`evaluarFortaleza()`** (evento `input` en el campo password):
  - Puntaje según: longitud >= 6, >= 10, mayúsculas, números, especiales.
  - 5 niveles: Muy débil (rojo) → Muy fuerte (verde). Barra animada con `#fortaleza-fill`.
- **`verificarCoincidencia()`** (evento `input` en confirmación):
  - Compara las dos contraseñas, muestra ✔ o error.
- Al enviar el formulario: llama `auth.registrar(...)` en try/catch. Si éxito, guarda sesión y redirige al panel principal.

**registro.css**: diseño de formulario moderno, multi-columna opcional, animaciones suaves en validación.

---

### `Pages/index/`

**Propósito**: panel principal del usuario autenticado. Es la página más grande (~34KB HTML, ~44KB CSS, ~37KB JS).

**index.html**:

Tiene dos zonas principales:
1. **Pantalla de inicio** (`#pantalla-inicio`): landing pública con navbar, hero section y secciones informativas.
2. **Panel de banca** (`#pantalla-dashboard`): panel privado visible tras autenticarse.

La **pantalla de inicio** incluye:
- **Navbar**: logo "CB / CAVY BANK / Financial Solutions", links "Servicios", "Nosotros", botón "Ingresar" (muestra `#pantalla-login` embebida), botón "Abrir cuenta" (redirige a registro). Menú hamburguesa en móvil.
- **Hero section**: fondo con blobs animados y grid lines. Badge "✦ Nueva banca digital 2025". Título "Tu dinero, inteligente y seguro." con highlight en "inteligente". Descripción, dos botones CTA, stats (`hero-stats`).
- **Sección Servicios**: cards para Cuenta de Ahorros, Cuenta Corriente, Tarjeta de Crédito.
- **Sección Nosotros**: descripción del banco.
- **Footer**.
- **Pantalla login embebida** (`#pantalla-login`): overlay con formulario de login (campos `#login-usuario`, `#login-pass`, botón `#btn-login`, alerta `#alerta-login`, box de intentos `#intentos-box`, box bloqueado `#bloqueado-box`).

El **panel de dashboard** incluye:
- Header con logo, nombre del usuario y botón cerrar sesión.
- Sidebar con items: Saldo (`#sid-saldo`), Movimientos (`#sid-movimientos`), Retirar (`#sid-retirar`), Consignar (`#sid-consignar`), Transferir (`#sid-transferir`), Tarjeta de Crédito (`#sid-tc`).
- Área de contenido con secciones (`div.sec`) para cada módulo: `#sec-saldo`, `#sec-movimientos`, `#sec-retirar`, `#sec-consignar`, `#sec-transferir`, `#sec-tc`.

**index.js** (funciones clave):

- `fmt(n)`: formatea a pesos colombianos.
- `mostrarAlerta(idElemento, mensaje, tipo)` / `limpiarAlerta(id)`: gestión de alertas con auto-hide a los 5s para no-errores.
- `mostrarPantalla(id)`: oculta todas las `.pantalla` y muestra la indicada.
- `irSeccion(id, itemEl)`: activa la sección del dashboard. Llama funciones de render según la sección.
- `irARegistro()`: redirige a `../registro/registro.html`.
- `toggleMenu()`: toggle del menú hamburguesa.
- **`iniciarSesion()`**: lee `#login-usuario` y `#login-pass`. Intenta `auth.login()`. Si es admin, redirige a admin. Si éxito, guarda sesión y llama `cargarDashboard()`. Maneja errores de intentos y bloqueo.
- **`cargarDashboard()`**: muestra `#pantalla-dashboard`, actualiza nombre de usuario, llama `renderGridCuentas()`.
- **`renderGridCuentas()`**: renderiza las 3 tarjetas de cuentas en `#sec-saldo` con saldo, número de cuenta y tipo.
- **`poblarSelectsCuentas()`**: rellena los `<select>` de las secciones de operaciones con las cuentas del usuario.
- **`renderMovimientos()`**: filtra y renderiza la tabla de movimientos según cuenta seleccionada, tipo (entrada/salida/todos) y rango de fechas.
- **Sección Retirar** (`onCambioRetiro`, `ejecutarRetiro`): detecta si la cuenta seleccionada es Crédito para mostrar campos de cuotas. Ejecuta `new Transaccion(cuenta, "retirar", monto, {numCuotas}).ejecutar()`.
- **Sección Consignar**: ejecuta `new Transaccion(cuenta, "consignar", monto).ejecutar()`.
- **Sección Transferir**: ejecuta `new Transferencia(origen, destino, monto).ejecutar()`.
- **Sección Tarjeta de Crédito** (`cargarSeccionTC`): muestra cupo total, disponible, deuda. Panel de "Realizar compra" (con selector de cuotas y simulador de cuota mensual) y panel de "Pagar tarjeta". Botón "Cerrar sesión" llama `auth.logout()` y vuelve a `#pantalla-inicio`.

**index.css**: 44KB de CSS. Diseño tipo fintech moderno. Variables CSS para colores, sombras, radios. Fuentes: Raleway (headings) y DM Sans (body) de Google Fonts. Includes: navbar sticky con blur, hero con blobs SVG animados y grid decorativo, cards de cuentas con gradientes, sidebar responsive, secciones del dashboard con transiciones, tema claro con acentos en verde/azul.

---

### `Pages/historial/`

**Propósito**: página independiente de historial de movimientos con diseño diferente.

**historial.html**: verifica sesión al cargar. Muestra pantalla de bloqueo si no hay sesión. Pantalla principal con: header con logo y botón "← Volver al panel", resumen del cliente (avatar con inicial, nombre, ID, fecha, saldo total), tarjetas de resumen por cuenta, filtros (select de cuenta, select de tipo, inputs de fecha desde/hasta), tabla de movimientos.

**historial.js**:
- Al cargar: obtiene `auth.sesionActiva`. Si no hay, muestra pantalla sin sesión.
- `renderResumenCliente(cliente)`: avatar con primera letra del nombre, datos del cliente, suma saldos (excluye crédito).
- `renderTarjetasCuentas(cliente)`: crea una tarjeta por cuenta con saldo y número.
- `poblarSelectCuenta(cliente)`: agrega opciones al select de filtro.
- `aplicarFiltros()`: filtra movimientos según cuenta seleccionada, tipo (entrada/salida/todos) y rango de fechas. Renderiza en tabla con clase CSS según `esEntrada`.
- Usa fuente Inter de Google Fonts.

**historial.css**: 11KB. Diseño limpio tipo extracto bancario. Header oscuro, cards coloridas por tipo de cuenta, tabla con filas alternadas, badges para entradas/salidas.

---

### `Pages/admin/`

**Propósito**: panel de administración. Solo accesible con credenciales admin.

**admin.html**: verifica `sessionStorage["cavybank_admin"]` al cargar; si no existe, redirige a login con `?admin=1`. Contiene: tabla de usuarios (`#tabla-usuarios`) con columnas Usuario, Nombre, ID, Celular, Cuentas, Estado, Intentos, Acciones. Mensaje de tabla vacía (`#tabla-vacia`). Alerta global (`#alerta-global`). Modal de edición (`#modal-editar`) con campos para editar nombre, celular, contraseña del cliente. Modal de detalle de cuentas. Botón "Cerrar sesión admin".

**admin.js** (funciones clave):
- `renderTabla()`: renderiza todos los clientes de `auth.clientes`. Por cada cliente crea una fila con: badge estado (Activo/Bloqueado), chips de intentos fallidos con colores (0=gris, 1=amarillo, 2=naranja, 3=rojo), botón desbloquear (solo si bloqueado), botón editar, botón ver cuentas, botón eliminar.
- `desbloquear(usuario)`: llama `auth.desbloquear()`, re-renderiza tabla.
- `abrirModalEditar(usuario)`: llena el modal con datos actuales del cliente.
- `guardarEdicion()`: valida y aplica cambios de nombre, celular y/o contraseña. Actualiza el objeto cliente y llama `auth._guardarEnStorage()`.
- `verCuentas(usuario)`: abre modal con tabla de las 3 cuentas del cliente (tipo, número, saldo, movimientos count).
- `eliminarCliente(usuario)`: confirmación y llama `auth.eliminarCliente()`.
- `mostrarAlertaGlobal(msg, tipo)` / `mostrarAlertaModal(id, msg, tipo)` / `limpiarAlertaModal(id)`: gestión de alertas.

**admin.css**: 12KB. Diseño de panel administrativo. Tabla con hover, badges de colores, modales con overlay, botones de acción con iconos emoji.

---

## Flujo de Navegación

```
login.html
    ↓ (credenciales normales)
Pages/index/index.html  ←→  Pages/historial/historial.html
    ↓ (botón cerrar sesión)
landing en index.html (pantalla-inicio)

login.html
    ↓ (credenciales admin: admin/admin123)
Pages/admin/admin.html
```

- El registro está en `Pages/registro/registro.html` y tras registrar redirige a `Pages/index/index.html`.
- El index tiene la landing y el login embebidos como pantallas (`display: flex/none`).
- El historial es una página separada accesible desde el sidebar del dashboard.

---

## Gestión de Estado

| Storage         | Clave                   | Contenido                              |
|-----------------|-------------------------|----------------------------------------|
| `localStorage`  | `cavybank_usuarios`     | Array JSON de todos los clientes       |
| `sessionStorage`| `cavybank_sesion`       | Usuario (string) de la sesión activa   |
| `sessionStorage`| `cavybank_admin`        | `"1"` si hay sesión de admin activa    |

Al iniciar `Autenticacion`, siempre lee de `localStorage`. Al cargar el dashboard, busca `sessionStorage["cavybank_sesion"]` para restaurar `_sesionActiva`.

---

## Reglas de Negocio

| Operación             | Regla                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------|
| Login fallido         | Máx 3 intentos; al 3er fallo la cuenta queda bloqueada                                 |
| Retiro de Ahorros     | Se cobra 1.5% de interés adicional sobre el monto retirado                              |
| Retiro de Corriente   | Permite sobregiro del 20% del saldo                                                     |
| Compra con Crédito    | 1-2 cuotas sin interés; 3-6 cuotas al 1.9% mensual; 7+ cuotas al 2.3% mensual         |
| Pago de Crédito       | Restaura cupo; no puede pagar más de la deuda actual                                    |
| Transferencia         | No se puede originar desde Crédito; sin transferencia a sí mismo                        |
| Contraseña            | Mínimo 6 caracteres; se guarda en texto plano (es proyecto académico)                  |
| Usuario               | Solo letras, números y guion bajo; único en el sistema                                  |

---

## Notas de Implementación

1. **Sin ES Modules**: todos los archivos JS se cargan con `<script src="...">` en orden. Los modelos deben cargarse antes que los scripts de página.
2. **Orden de carga en HTML**: `Cuenta.js` → `CAhorros.js`, `CCorriente.js`, `TCredito.js` (subclases) → `Movimientos.js` → `Transaccion.js` → `Transferencia.js` → `Cliente.js` → `Autenticacion.js` → script de la página.
3. **`const auth = new Autenticacion()`** se declara en el script de cada página (o al final de `Autenticacion.js`) de forma global.
4. **Función `fmt`** se repite en cada archivo JS de páginas; no es global desde un archivo compartido.
5. **Proyecto académico**: no tiene backend, no tiene cifrado de contraseñas, no tiene tokens. Es una simulación educativa de banca digital.
6. **Responsive**: todas las páginas deben funcionar en móvil. El navbar del index tiene menú hamburguesa. El dashboard tiene sidebar colapsable en pantallas pequeñas.
7. **Google Fonts**: index usa Raleway + DM Sans; historial usa Inter; los demás usan Inter o similar.
