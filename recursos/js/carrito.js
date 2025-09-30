// recursos/js/carrito.js
// (Factura separada en recursos/js/factura.js)

const CARRITO_KEY = 'carrito-perfumes';

// ===================== Ventas (LocalStorage) =====================
function obtenerVentas() {
  const ventasGuardadas = localStorage.getItem('ventas');
  return ventasGuardadas ? JSON.parse(ventasGuardadas) : [];
}

function guardarVenta(venta) {
  const ventas = obtenerVentas();
  ventas.push(venta);
  localStorage.setItem('ventas', JSON.stringify(ventas));
}

// ===================== Carrito (LocalStorage) =====================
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

// ===================== Acciones de carrito =====================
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
  if (toastElement) new bootstrap.Toast(toastElement).show();

  renderCarrito();
}

function eliminarElementoCarrito(titulo) {
  titulo = decodeURIComponent(titulo);

  const carrito = cargarCarrito();
  const index = carrito.findIndex(p => p.titulo === titulo);
  if (index !== -1) {
    carrito.splice(index, 1);
    guardarCarrito(carrito);
  }

  const toastElement = document.getElementById('toastCarrito');
  if (toastElement) new bootstrap.Toast(toastElement).show();

  renderCarrito();
}

// ===================== Dirección en resumen =====================
function cargarDireccion() {
  const datosDireccion = JSON.parse(localStorage.getItem('direccion'));
  if (!datosDireccion) return;

  const direccionResumen = document.getElementById("direccion");
  if (direccionResumen) {
    direccionResumen.textContent =
      `Entregar en: ${datosDireccion.direccion}, Casa ${datosDireccion.casa} (${datosDireccion.referencia})`;
    direccionResumen.classList.add("subtitulo");
  }
}

// ===================== Render principal =====================
function renderCarrito() {
  const carritoContainer = document.getElementById('carrito');
  const tituloProducto   = document.getElementById('tituloProducto');
  const tituloPedido     = document.getElementById('tituloPedido');
  const resumenCards     = document.getElementById('resumenCards');
  const resumenTotales   = document.getElementById('resumenTotales');
  if (!carritoContainer || !tituloPedido || !resumenCards || !resumenTotales) return;

  carritoContainer.innerHTML = '';
  tituloProducto.innerHTML = '<h6 class="titulo-perfume">PERFUMES EN TU CARRITO</h6>';
  tituloPedido.innerHTML   = '<h6 class="titulo-perfume">RESUMEN DE ORDEN</h6>';
  resumenCards.innerHTML   = '';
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
    const raw = String(el.precio).replace(/[^0-9.-]+/g, ''); // limpiar símbolo
    const unitPrice = parseFloat(raw) || 0;
    const subtotal = unitPrice * el.cantidad;

    totalItems += el.cantidad;
    totalPrice += subtotal;

    // Tarjeta de producto
    carritoContainer.innerHTML += `
      <div class="col-12">
        <div class="card color mb-3 text-white w-100">
          <div class="row g-2 h-100">
            <div class="col-4">
              <img src="${el.img}" class="img-fluid rounded-start" alt="${el.titulo}">
            </div>
            <div class="col-8 d-flex flex-column h-100">
              <div class="card-body p-2 d-flex flex-column h-100">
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

    // Resumen por producto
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

  // Totales + botones
  resumenTotales.innerHTML = `
    <p class="subtitulo fs-5 fw-bold text-white">Total de productos: ${totalItems}</p>
    <p class="subtitulo fs-5 fw-bold text-white">Total a pagar: $${totalPrice.toFixed(2)}</p>
    <p id="direccion" class="mt-3 text-white fw-semibold"></p>
    <div class="botones-carrito d-flex gap-2 mt-3">
      <button id="btnFinalizar" class="subtitulo2 btn btn-success w-100 me-2" ${totalItems === 0 ? 'disabled' : ''}>
        Finalizar compra
      </button>
      <button class="subtitulo2 btn btn-secondary w-100" onclick="window.location.href='./galeriaC.html'">Regresar</button>
    </div>
  `;

  cargarDireccion();

  const btnPagar = document.getElementById("btnPagar");
  if (btnPagar) btnPagar.textContent = `Pagar $${totalPrice.toFixed(2)}`;

  const btnPagarPaypal = document.getElementById("btnPagarPaypal");
  if (btnPagarPaypal) btnPagarPaypal.textContent = `Pagar $${totalPrice.toFixed(2)}`;
}

// ===================== Validaciones de tarjeta =====================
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
  if (m[2].length === 2) year += 2000;

  const now = new Date();
  const expDate = new Date(year, month, 0, 23, 59, 59, 999);
  return expDate >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function validateCVV(cvv, cardType = 'unknown') {
  const digits = cvv.replace(/\D/g, '');
  return cardType === 'amex' ? /^\d{4}$/.test(digits) : /^\d{3}$/.test(digits);
}

function validateCard({ number, expiry, cvv }) {
  const numClean = (number || '').replace(/\D/g, '');
  const cardType = getCardType(numClean);
  const result = {
    numberIsValidFormat: /^\d{12,19}$/.test(numClean),
    luhnValid: luhnCheck(numClean),
    cardType,
    expiryValid: !!expiry && validateExpiry(expiry),
    cvvValid: !!cvv && validateCVV(cvv, cardType),
  };
  result.isValid = result.numberIsValidFormat && result.luhnValid && result.expiryValid && result.cvvValid;
  return result;
}

// ===================== Listeners globales =====================
document.addEventListener("DOMContentLoaded", () => {
  renderCarrito();

  // Pago con tarjeta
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

      const number = document.getElementById('tarjetaNumero').value;
      const expiry = document.getElementById('month').value + '/' + document.getElementById('year').value;
      const cvv    = document.getElementById('tarjetaCVV').value;

      const result = validateCard({ number, expiry, cvv });
      if (!result.isValid) {
        if (alerta) alerta.style.display = 'block';
        return;
      }

      window.ultimoPago = { marca: result.cardType, ultimos4: number.slice(-4) };
      cerrarModalTarjeta();
      mostrarModalGracias("Tarjeta de crédito");
    });
  }

  // Pago con PayPal
  const formPaypal = document.getElementById('formPaypal');
  if (formPaypal) {
    formPaypal.addEventListener('submit', event => {
      event.preventDefault();

      if (!formPaypal.checkValidity()) {
        event.stopPropagation();
        formPaypal.classList.add('was-validated');
        return;
      }

      window.ultimoPago = { marca: "PayPal", ultimos4: "" };
      cerrarModalTarjeta();
      mostrarModalGracias("PayPal");
    });
  }
});

// Botón "Finalizar compra" (delegación para re-render)
document.addEventListener("click", (e) => {
  const btn = e.target.closest("#btnFinalizar");
  if (!btn) return;

  e.preventDefault();

  const s = getSession();
  if (!s) {
    // Toast "login requerido"
    const toastEl = document.getElementById("toastLoginRequerido");
    if (toastEl) {
      new bootstrap.Toast(toastEl).show();
      const btnIrLogin = document.getElementById("btnIrLogin");
      if (btnIrLogin) {
        btnIrLogin.onclick = () => {
          location.href = `login.html?next=${encodeURIComponent("carrito.html")}`;
        };
      }
    }
    return;
  }

  const tieneDireccion = !!localStorage.getItem('direccion');
  if (!tieneDireccion) {
    location.href = "domicilio.html";
    return;
  }

  // Mostrar modal de pago
  const modalTarjetaEl = document.getElementById('modalTarjeta');
  if (modalTarjetaEl) bootstrap.Modal.getOrCreateInstance(modalTarjetaEl).show();
});

// ===================== Modales helpers =====================
function cerrarModalTarjeta() {
  const el = document.getElementById('modalTarjeta');
  if (el) (bootstrap.Modal.getInstance(el) || bootstrap.Modal.getOrCreateInstance(el)).hide();
}

function cerrarModalGracias() {
  const el = document.getElementById('modalGracias');
  if (el) (bootstrap.Modal.getInstance(el) || bootstrap.Modal.getOrCreateInstance(el)).hide();
}

// ===================== Flujo de "Gracias" + Factura + Redirección =====================
function mostrarModalGracias(metodo, total, carrito) {
  if (!total || !carrito) {
    total = cargarTotal();
    carrito = cargarCarrito();
  }

  const session = getSession();
  const clienteNombre = session ? session.name : 'Anónimo';

  // Datos en modal
  document.getElementById("pedidoId").textContent = "#" + Math.floor(Math.random() * 1000000);
  document.getElementById("pedidoFecha").textContent = new Date().toLocaleDateString();
  document.getElementById("pedidoTotal").textContent = `$${cargarTotal().toFixed(2)}`;
  document.getElementById("pedidoMetodo").textContent =
    window.ultimoPago
      ? `${window.ultimoPago.marca.toUpperCase()} ${window.ultimoPago.ultimos4 ? '•••• ' + window.ultimoPago.ultimos4 : ''}`
      : "Tarjeta de crédito";

  const dirEl = document.getElementById("direccion");
  document.getElementById("pedidoDireccion").textContent = dirEl
    ? dirEl.textContent.replace('Entregar en: ', '')
    : 'Sin dirección';

  // Mostrar modal "Gracias"
  const modalGraciasEl = document.getElementById('modalGracias');
  if (modalGraciasEl) {
    const modalGracias = bootstrap.Modal.getOrCreateInstance(modalGraciasEl);
    modalGracias.show();

    // Al cerrarse el modal: limpiar carrito y redirigir SIEMPRE
    modalGraciasEl.addEventListener('hidden.bs.modal', () => {
      try { guardarCarrito([]); } catch {}
      renderCarrito();
      window.location.href = './galeriaC.html';
    }, { once: true });
  }

  // Guardar venta (fecha actual)
  const fechaActual = new Date().toISOString().split('T')[0];
  const nuevaVenta = {
    fecha: fechaActual,
    cliente: clienteNombre,
    total: total,
    productos: carrito.map(item => ({
      nombre: item.titulo || item.name || 'Producto sin nombre',
      precio: parseFloat(String(item.precio || '0').replace(/[^0-9.-]+/g, '')) || 0,
      cantidad: item.cantidad || 1
    }))
  };
  guardarVenta(nuevaVenta);

  // ===== Factura en ventana + descarga PDF (definido en factura.js) =====
  try {
    if (typeof fc_generarFacturaDesdeCarrito === 'function' &&
        typeof fc_renderFacturaHTML === 'function') {
      const factura = fc_generarFacturaDesdeCarrito(cargarCarrito, getSession);
      if (factura) {
        const htmlFactura = fc_renderFacturaHTML(factura);
        if (typeof fc_abrirFacturaEnVentana === 'function') {
          fc_abrirFacturaEnVentana(htmlFactura, `Factura ${factura.numero}`);
        }
        if (typeof fc_descargarFacturaPDF === 'function') {
          fc_descargarFacturaPDF(htmlFactura, `Factura_${factura.numero}.pdf`);
        }
      }
    }
  } catch (e) {
    console.error('No se pudo generar/descargar la factura:', e);
  }
}

// ===================== Totales & Sync multi-pestaña =====================
function cargarTotal() {
  const carrito = cargarCarrito();
  return carrito.reduce((acc, el) => {
    const raw = String(el.precio).replace(/[^0-9.-]+/g, '');
    return acc + (parseFloat(raw) || 0);
  }, 0);
}

window.addEventListener("storage", (event) => {
  if (event.key === CARRITO_KEY) renderCarrito();
});
