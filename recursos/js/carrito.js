const CARRITO_KEY = 'carrito-perfumes';

// Funciones para obtener y guardar ventas en localStorage
function obtenerVentas() {
  const ventasGuardadas = localStorage.getItem('ventas');
  return ventasGuardadas ? JSON.parse(ventasGuardadas) : [];
}

function guardarVenta(venta) {
  let ventas = obtenerVentas();
  ventas.push(venta);
  localStorage.setItem('ventas', JSON.stringify(ventas));
}

function cargarCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CARRITO_KEY)) ?? [];
  } catch {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito));
}

function agregarAlCarrito(titulo) {
  titulo = decodeURIComponent(titulo);

  const perfumes = JSON.parse(localStorage.getItem('galeria-perfumes')) ?? [];
  const carrito = cargarCarrito();
  const perfume = perfumes.find(p => p.titulo === titulo);

  if (perfume) {
    carrito.push(perfume);
    guardarCarrito(carrito);
  }

  const toastElement = document.getElementById('miToast');
  if (toastElement) {
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
  }

  renderCarrito();
}

function eliminarElementoCarrito(titulo) {
  titulo = decodeURIComponent(titulo);

  let carrito = cargarCarrito();
  const index = carrito.findIndex(p => p.titulo === titulo);
  if (index !== -1) {
    carrito.splice(index, 1);
    guardarCarrito(carrito);
  }

  const toastElement = document.getElementById('toastCarrito');
  if (toastElement) {
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
  }

  renderCarrito();
}

function cargarDireccion() {
  const datosDireccion = JSON.parse(localStorage.getItem('direccion'));
  if (!datosDireccion) return;

  const direccionResumen = document.getElementById("direccion");
  if (direccionResumen) {
    direccionResumen.textContent = `Entregar en: ${datosDireccion.direccion}, Casa ${datosDireccion.casa} (${datosDireccion.referencia})`;
    direccionResumen.classList.add("subtitulo");
  }
}


function renderCarrito() {
  const carritoContainer = document.getElementById('carrito');
  const tituloProducto = document.getElementById('tituloProducto');
  const tituloPedido = document.getElementById('tituloPedido');
  const resumenCards = document.getElementById('resumenCards');
  const resumenTotales = document.getElementById('resumenTotales');
  if (!carritoContainer || !tituloPedido || !resumenCards || !resumenTotales) return;

  carritoContainer.innerHTML = '';
  tituloProducto.innerHTML = '<h6 class="titulo-perfume" >PERFUMES EN TU CARRITO</h6>';
  tituloPedido.innerHTML = '<h6 class="titulo-perfume" >RESUMEN DE ORDEN</h6>';
  resumenCards.innerHTML = '';
  resumenTotales.innerHTML = '';

  const carrito = cargarCarrito();
  const agrupado = {};
  carrito.forEach(item => {
    if (!agrupado[item.titulo]) agrupado[item.titulo] = { ...item, cantidad: 0 };
    agrupado[item.titulo].cantidad++;
  });

  let totalItems = 0;
  let totalPrice = 0;

  Object.values(agrupado).forEach(el => {
    // Limpio el string para quedarme solo con números y punto decimal
    const raw = String(el.precio).replace(/[^0-9.-]+/g, '');
    const unitPrice = parseFloat(raw) || 0;
    const subtotal = unitPrice * el.cantidad;

    totalItems += el.cantidad;
    totalPrice += subtotal;

    // 1) Productos con precio y subtotal
    carritoContainer.innerHTML += `
      <div class="col-12">
        <div class="card color mb-3 text-white w-100">
          <div class="row g-2 h-100">
            <div class="col-4">
              <img src="${el.img}" class="img-fluid rounded-start" alt="${el.titulo}">
            </div>
            <div class="col-8 d-flex flex-column h-100">
              <div class=" card-body p-2 d-flex flex-column h-100">
                <h5 class="titulo-perfume card-title mb-1">${el.titulo}</h5>
                <p class="subtitulo2 card-text mb-1">${el.descripcion}</p>
                <p class="subtitulo2 mb-1">Precio unitario: $${unitPrice.toFixed(2)}</p>
                <p class="subtitulo2 mb-2">Subtotal (${el.cantidad}×): $${subtotal.toFixed(2)}</p>
                <div class="subtitulo2 d-flex flex-column gap-2 mt-auto align-items-end">
                  <button class="btn-carrito btn btn-danger btn-sm"
                          onclick="eliminarElementoCarrito('${encodeURIComponent(el.titulo)}')">
                    <i class="bi bi-trash-fill"></i> Quitar
                  </button>
                  <button class="subtitulo2 btn-carrito btn btn-success btn-sm"
                          onclick="agregarAlCarrito('${encodeURIComponent(el.titulo)}')">
                    <i class="bi bi-bag-plus-fill"></i> Agregar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // 2) Resumen interno con unidades, unitario y subtotal
    resumenCards.innerHTML += `
      <div class="resumenColorCards card mb-3 bg-light text-dark">
        <div class="card-body p-2">
          <h6 class="titulo-perfume card-title mb-1">${el.titulo}</h6>
          <span class="subtitulo2 badge bg-secondary">Cant: ${el.cantidad}</span>
          <span class="subtitulo2 badge bg-secondary">Unit: $${unitPrice.toFixed(2)}</span>
          <span class="subtitulo2 badge bg-secondary">Sub: $${subtotal.toFixed(2)}</span>
        </div>
      </div>
    `;
  });

  // 3) Totales fijos abajo
  resumenTotales.innerHTML = `
    <p class="subtitulo fs-5 fw-bold text-white ">Total de productos: ${totalItems}</p>
    <p class="subtitulo fs-5 fw-bold text-white ">Total a pagar: $${totalPrice.toFixed(2)}</p>
    <p id="direccion" class="mt-3 text-white  fw-semibold"></p>
    <div class="botones-carrito d-flex gap-2 mt-3">
    <button class="subtitulo2 btn btn-success w-100 me-2"
    data-bs-toggle="modal"
    data-bs-target="#modalTarjeta"
    ${totalItems === 0 ? 'disabled' : ''}>
    Finalizar compra </button>
    <button class="subtitulo2 btn btn-secondary w-100" onclick="window.location.href='./galeriaC.html'">Regresar</button>
  </div>
  </div>

  </div>
  `;
  cargarDireccion();

  const btnPagar = document.getElementById("btnPagar");
  if (btnPagar) {
    btnPagar.textContent = `Pagar $${totalPrice.toFixed(2)}`;
  }

  const btnPagarPaypal = document.getElementById("btnPagarPaypal");
  if (btnPagarPaypal) {
    btnPagarPaypal.textContent = `Pagar $${totalPrice.toFixed(2)}`;
  }

}

function luhnCheck(cardNumber) {
  const digits = cardNumber.replace(/\D/g, '');
  if (!/^\d+$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (shouldDouble) {
      d = d * 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return (sum % 10) === 0;
}

function getCardType(cardNumber) {
  const num = cardNumber.replace(/\D/g, '');
  const patterns = {
    visa: /^4\d{12}(\d{3})?$/,
    mastercard: /^(5[1-5]\d{14}|2(2[2-9]|[3-6]\d|7[01]|720)\d{12})$/,
    amex: /^3[47]\d{13}$/,
    discover: /^(6011|65|64[4-9]|622)\d{12,15}$/,
    dinersclub: /^3(?:0[0-5]|[68]\d)\d{11}$/,
    jcb: /^(?:2131|1800|35\d{3})\d{11}$/
  };

  for (const [brand, rx] of Object.entries(patterns)) {
    if (rx.test(num)) return brand;
  }
  return 'unknown';
}

function validateExpiry(expiry) {
  const m = expiry.trim().match(/^(\d{1,2})\/(\d{2,4})$/);
  if (!m) return false;
  let month = parseInt(m[1], 10);
  let year = parseInt(m[2], 10);

  if (month < 1 || month > 12) return false;
  if (m[2].length === 2) {
    year += 2000;
  }

  const now = new Date();
  const expDate = new Date(year, month, 0, 23, 59, 59, 999);
  return expDate >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function validateCVV(cvv, cardType = 'unknown') {
  const digits = cvv.replace(/\D/g, '');
  if (cardType === 'amex') return /^\d{4}$/.test(digits);
  return /^\d{3}$/.test(digits);
}

function validateCard({ number, expiry, cvv }) {
  const numClean = (number || '').replace(/\D/g, '');
  const result = {
    numberIsValidFormat: /^\d{12,19}$/.test(numClean),
    luhnValid: luhnCheck(numClean),
    cardType: getCardType(numClean),
    expiryValid: !!expiry && validateExpiry(expiry),
    cvvValid: !!cvv && validateCVV(cvv, getCardType(numClean)),
  };
  result.isValid = result.numberIsValidFormat && result.luhnValid && result.expiryValid && result.cvvValid;
  return result;
}

document.addEventListener("DOMContentLoaded", () => {
  renderCarrito();

  // Tarjeta
  const formTarjeta = document.getElementById('formTarjeta');
  if (formTarjeta) {
    formTarjeta.addEventListener('submit', event => {
      event.preventDefault();
      const alerta = document.getElementById('alertUnvalidCard');
      if (alerta) alerta.style.display = 'none';

      if (!formTarjeta.checkValidity()) {
        event.stopPropagation();
        formTarjeta.classList.add('was-validated');
        return;
      }

      //Validar tarjeta
      const number = document.getElementById('tarjetaNumero').value;
      const expiry = document.getElementById('month').value + '/' + document.getElementById('year').value;
      const cvv = document.getElementById('tarjetaCVV').value;
      const result = validateCard({ number, expiry, cvv });

      if (!result.isValid) {
        if (alerta) alerta.style.display = 'block';
        return;
      }

      window.ultimoPago = {
        marca: result.cardType,
        ultimos4: number.slice(-4)
      };

      cerrarModalTarjeta();
      mostrarModalGracias("Tarjeta de crédito");

    });

  }

  // PayPal
  const formPaypal = document.getElementById('formPaypal');
  if (formPaypal) {
    formPaypal.addEventListener('submit', event => {
      event.preventDefault();

      if (!formPaypal.checkValidity()) {
        event.stopPropagation();
        formPaypal.classList.add('was-validated');
        return;
      }

      window.ultimoPago = {
        marca: "PayPal",
        ultimos4: ""
      };

      cerrarModalTarjeta();
      mostrarModalGracias("PayPal");
    });
  }

});

function cerrarModalTarjeta() {// cerrar modal de tarjeta
  const modalTarjetaEl = document.getElementById('modalTarjeta');
  if (modalTarjetaEl) {
    const modalTarjeta = bootstrap.Modal.getInstance(modalTarjetaEl) || bootstrap.Modal.getOrCreateInstance(modalTarjetaEl);
    modalTarjeta.hide();
  }
}
function mostrarModalGracias(metodo, total, carrito) {

  if (!total || !carrito) {
    total = cargarTotal();
    carrito = cargarCarrito();
  }
  // Obtener el nombre del usuario desde la sesión
  const session = getSession();
  const clienteNombre = session ? session.name : 'Anónimo';
  // mostrar modal de gracias con datos
      document.getElementById("pedidoId").textContent = "#" + Math.floor(Math.random() * 1000000);
      document.getElementById("pedidoFecha").textContent = new Date().toLocaleDateString();
      document.getElementById("pedidoTotal").textContent = `$${cargarTotal().toFixed(2)}`;
      document.getElementById("pedidoMetodo").textContent =
        window.ultimoPago
          ? `${window.ultimoPago.marca.toUpperCase()} •••• ${window.ultimoPago.ultimos4}`
          : "Tarjeta de crédito";
      document.getElementById("pedidoDireccion").textContent = document.getElementById("direccion").textContent.replace('Entregar en: ', '');

      const modalGraciasEl = document.getElementById('modalGracias');
      if (modalGraciasEl) {
        const modalGracias = bootstrap.Modal.getOrCreateInstance(modalGraciasEl);
        modalGracias.show();
      }


      // Registrar la venta
  //const fechaActual = new Date().toISOString().split('T')[0];
  const fechaActual = new Date(2025, 6, 15).toISOString().split('T')[0]; // Fecha fija para pruebas
  const nuevaVenta = {
    fecha: fechaActual,
    cliente: clienteNombre,
    total: total,
    productos: carrito.map(item => ({
      nombre: item.titulo || item.name || 'Producto sin nombre',
      precio: parseFloat(String(item.precio || '0').replace(/[^0-9.-]+/g, '')) || 0, // Convertir a string y manejar
      cantidad: item.cantidad || 1 // Asumir 1 si no hay cantidad (por compatibilidad con versiones antiguas)
    })) 
  };
  guardarVenta(nuevaVenta);


}
function cargarTotal() {
  const carrito = cargarCarrito();
  return carrito.reduce((acc, el) => {
    const raw = String(el.precio).replace(/[^0-9.-]+/g, '');
    return acc + (parseFloat(raw) || 0);
  }, 0);
}

function cerrarModalGracias() {
  const modalGracias = document.getElementById('modalGracias');
  if (modalGracias) {
    const modal = bootstrap.Modal.getInstance(modalGracias);
    if (modal) modal.hide();
  }
}

function cerrarModalTarjeta() {
  const modalTarjeta = document.getElementById('modalTarjeta');
  if (modalTarjeta) {
    const modal = bootstrap.Modal.getInstance(modalTarjeta);
    if (modal) modal.hide();
  }
}

window.addEventListener("storage", (event) => {
  if (event.key === CARRITO_KEY) {
    renderCarrito();
  }
});