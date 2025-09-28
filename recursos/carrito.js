const CARRITO_KEY = 'carrito-perfumes';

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
    <button class="subtitulo2 btn btn-success w-100">Finalizar compra</button>
    <button class="subtitulo2 btn btn-secondary w-100" onclick="window.location.href='./galeriaC.html'">Regresar</button>
  </div>
</div>

  </div>
  `;
  cargarDireccion();
}

document.addEventListener("DOMContentLoaded", () => {
  renderCarrito();
});


window.addEventListener("storage", (event) => {
  if (event.key === CARRITO_KEY) {
    renderCarrito();
  }
});
