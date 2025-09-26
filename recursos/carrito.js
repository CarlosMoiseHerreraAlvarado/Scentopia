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
    const resumenContainer = document.getElementById('resumenPedido');
    if (!carritoContainer || !resumenContainer) return;

    carritoContainer.innerHTML = "";
    resumenContainer.innerHTML = "";

    const carrito = cargarCarrito();
    const agrupado = {};
    carrito.forEach(item => {
        if (!agrupado[item.titulo]) {
            agrupado[item.titulo] = { ...item, cantidad: 0 };
        }
        agrupado[item.titulo].cantidad++;
    });

    let totalItems = 0;
    let resumenHTML = `
        <h3 class="text-secondary">Resumen de tu pedido</h3>
    `;

    Object.values(agrupado).forEach(element => {
        totalItems += element.cantidad;

        // Tarjeta
        const col = document.createElement('div');
        col.className = 'col';
        col.innerHTML = `
            <div class="gallery-item card p-2 shadow-sm bg-dark text-white">
                <img src="${element.img}" class="img-fluid rounded mb-2" alt="${element.titulo}">
                <div class="item-description">
                    <h5>${element.titulo}</h5>
                    <p>${element.descripcion}</p>
                    <p><strong>Cantidad:</strong> ${element.cantidad}</p>
                </div>
                <div class="d-flex justify-content-center gap-2 mt-2">
                    <button class="btn btn-danger btn-sm" onclick="eliminarElementoCarrito('${encodeURIComponent(element.titulo)}')">
                        <i class="bi bi-dash"></i> Quitar
                    </button>
                    <button class="btn btn-success btn-sm" onclick="agregarAlCarrito('${encodeURIComponent(element.titulo)}')">
                        <i class="bi bi-plus"></i> Agregar
                    </button>
                </div>
            </div>
        `;
        carritoContainer.appendChild(col);

        // Descripción en resumen
        resumenHTML += `
            <p><strong>${element.titulo}</strong>: ${element.descripcion} (x${element.cantidad})</p>
        `;
    });

    resumenHTML += `
        <p class="fs-5 fw-bold text-dark">Total: ${totalItems} perfume(s)</p>
        <button class="btn btn-success">Finalizar compra</button>
        <a href="./galeriaC.html" class="btn btn-success">Regresar</a>
    `;

    resumenContainer.innerHTML = resumenHTML;
}


document.addEventListener("DOMContentLoaded", renderCarrito);

window.addEventListener("storage", (event) => {
    if (event.key === CARRITO_KEY) {
        renderCarrito();
    }
});
