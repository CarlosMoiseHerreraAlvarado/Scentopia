const DIRECCION_KEY = 'direccion';

function cargarDireccion() {
    try {
        return JSON.parse(localStorage.getItem(DIRECCION_KEY)) ?? null
    } catch {
        null;
    }
}

function guardarDireccion(data) {
    localStorage.setItem(DIRECCION_KEY, JSON.stringify(data));
}

function limpiarFormulario() {
    document.getElementById("direccion").value = "";
    document.getElementById("casa").value = "";
    document.getElementById("referencia").value = "";
}

function inicializarFormulario() {
    const form = document.querySelector(".formulario-direccion");
    if (!form) return;

    form.innerHTML = `
    <h2 class=" titulo mb-4">Ingresa tu dirección</h2>
    <div class=" subtitulo mb-3">
      <label for="direccion" class="form-label">Calle o avenida</label>
      <input type="text" class="form-control" id="direccion" placeholder="Ej. Calle El Mirador">
    </div>
    <div class="subtitulo mb-3">
      <label for="casa" class="form-label">Número de casa</label>
      <input type="text" class="form-control" id="casa" placeholder="Ej. #123">
    </div>
    <div class="subtitulo mb-3">
      <label for="referencia" class="form-label">Punto de referencia</label>
      <textarea class="form-control no-resize" maxlength="500" id="referencia" rows="3"></textarea>
    </div>
    <button type="submit" class="subtitulo btn btn-primary">Guardar</button>
  `;

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const direccion = document.getElementById("direccion").value.trim();
        const casa = document.getElementById("casa").value.trim();
        const referencia = document.getElementById("referencia").value.trim();
        const toastElement = document.getElementById('toastDireccion');
        const toastElement2 = document.getElementById('toastDireccion2');

        const toast = toastElement ? new bootstrap.Toast(toastElement) : null;
        const toast2 = toastElement2 ? new bootstrap.Toast(toastElement2) : null;


        if (!direccion || !casa || !referencia) {
            if (toast) toast.show();
            return;
        }

        const data = { direccion, casa, referencia };

        guardarDireccion(data);
        localStorage.setItem('direccion', JSON.stringify(data));
        if (toast2) toast2.show();
        limpiarFormulario();

        setTimeout(() => {
            window.location.href = './carrito.html'
        }, 1000)
    });
}

document.addEventListener("DOMContentLoaded", inicializarFormulario);

window.addEventListener("storage", (event) => {
    if (event.key === DIRECCION_KEY) {
        inicializarFormulario();
    }
});