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

function renderCarrito() {
  const carritoContainer = document.getElementById('carrito');
  const tituloPedido   = document.getElementById('tituloPedido');
  const resumenCards     = document.getElementById('resumenCards');
  const resumenTotales   = document.getElementById('resumenTotales');
  if (!carritoContainer || !tituloPedido || !resumenCards || !resumenTotales) return;

  carritoContainer.innerHTML = '';
  tituloPedido.innerHTML   = '';
  resumenCards.innerHTML     = '';
  resumenTotales.innerHTML   = '';

  const carrito = cargarCarrito();
  const agrupado = {};
  carrito.forEach(item => {
    if (!agrupado[item.titulo]) {
      agrupado[item.titulo] = { ...item, cantidad: 0 };
    }
    agrupado[item.titulo].cantidad++;
  });

  let totalItems = 0;
  tituloPedido.innerHTML = `
        <h6>RESUMEN DE ORDEN</h6>
    `;

  Object.values(agrupado).forEach(el => {
    totalItems += el.cantidad;

    // 1) Tarjeta en la columna de productos
    carritoContainer.innerHTML += `
      <div class="col-12">
        <div class="card mb-3 bg-dark text-white" w-100">
          <div class="row g-2 h-100">
            <div class="col-4">
              <img src="${el.img}" class="img-fluid rounded-start" alt="${el.titulo}">
            </div>
            <div class="col-8 d-flex flex-column h-100">
              <div class="card-body p-2 d-flex flex-column h-100">
                <h5 class="card-title mb-1">${el.titulo}</h5>
                <p class="card-text mb-1">${el.descripcion}</p>

                <!-- Botones al fondo derecha -->
                <div class="d-flex flex-column gap-2 mt-auto align-items-end">
                  <button class="btn-carrito btn btn-danger btn-sm"
                          onclick="eliminarElementoCarrito('${encodeURIComponent(el.titulo)}')">
                    <i class="bi bi-trash-fill"></i> Quitar
                  </button>
                  <button class="btn-carrito btn btn-success btn-sm"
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

    // 2) Tarjeta en el resumen interno
    resumenCards.innerHTML += `
      <div class="card mb-3 bg-light text-dark">
        <div class="card-body p-2">
          <h6 class="card-title mb-1">${el.titulo}</h6>
          <span class="badge bg-secondary">Cantidad: ${el.cantidad}</span>
        </div>
      </div>
    `;
  });

  // 3) Totales siempre fijos abajo
  resumenTotales.innerHTML = `
    <p class="fs-5 fw-bold text-dark">Total de productos: ${totalItems}</p>
    <p class="fs-5 fw-bold text-dark">Total a pagar: $0.00</p>
    <button class="btn btn-success me-2">Finalizar compra</button>
    <a href="./galeriaC.html" class="btn btn-secondary">Regresar</a>
  `;
}


document.addEventListener("DOMContentLoaded", renderCarrito);

window.addEventListener("storage", (event) => {
    if (event.key === CARRITO_KEY) {
        renderCarrito();
    }
});
