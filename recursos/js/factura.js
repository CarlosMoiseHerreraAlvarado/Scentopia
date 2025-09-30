// recursos/js/factura.js

// --- Utilidades básicas ---
function fc_formatearUSD(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}

function fc_generarNumeroFactura() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  const hh = String(d.getHours()).padStart(2,'0');
  const mm = String(d.getMinutes()).padStart(2,'0');
  const ss = String(d.getSeconds()).padStart(2,'0');
  const rand = Math.floor(Math.random()*900)+100;
  return `FD-${y}${m}${day}-${hh}${mm}${ss}-${rand}`;
}

// --- Construye el objeto factura a partir del carrito/localStorage ---
function fc_generarFacturaDesdeCarrito(cargarCarritoFn, getSessionFn) {
  const carrito = (typeof cargarCarritoFn === 'function') ? cargarCarritoFn() : [];
  if (!carrito || carrito.length === 0) return null;

  // Agrupar por título
  const agrupado = {};
  carrito.forEach(item => {
    const key = item.titulo || item.name || 'Producto';
    if (!agrupado[key]) {
      agrupado[key] = {
        nombre: key,
        precio: parseFloat(String(item.precio || '0').replace(/[^0-9.-]+/g, '')) || 0,
        cantidad: 0
      };
    }
    agrupado[key].cantidad += 1;
  });

  const items = Object.values(agrupado).map(l => ({
    nombre: l.nombre,
    cantidad: l.cantidad,
    precioUnitario: l.precio,
    subtotal: l.precio * l.cantidad
  }));

  const subTotal = items.reduce((a, x) => a + x.subtotal, 0);
  const iva = +(subTotal * 0.13).toFixed(2); // IVA 13%
  const total = +(subTotal + iva).toFixed(2);

  const s = (typeof getSessionFn === 'function') ? getSessionFn() : null;
  const clienteNombre = s ? s.name : 'Cliente';
  const clienteEmail  = s ? s.email : '';

  const dir = JSON.parse(localStorage.getItem('direccion') || 'null');
  const direccionEntrega = dir
    ? `${dir.direccion}, Casa ${dir.casa} (${dir.referencia})`
    : 'Sin dirección';

  const metodoPago = (window.ultimoPago && window.ultimoPago.marca)
    ? `${String(window.ultimoPago.marca).toUpperCase()} ${window.ultimoPago.ultimos4 ? '•••• ' + window.ultimoPago.ultimos4 : ''}`
    : 'No especificado';

  return {
    numero: fc_generarNumeroFactura(),
    fecha: new Date().toLocaleString(),
    cliente: {
      nombre: clienteNombre,
      email:  clienteEmail,
      direccion: direccionEntrega
    },
    items,
    totales: { subTotal, iva, total },
    pago: { metodo: metodoPago }
  };
}

// --- Devuelve el HTML de la factura (string) ---
function fc_renderFacturaHTML(factura) {
  const rows = factura.items.map(it => `
    <tr>
      <td>${it.nombre}</td>
      <td class="text-end">${it.cantidad}</td>
      <td class="text-end">${fc_formatearUSD(it.precioUnitario)}</td>
      <td class="text-end">${fc_formatearUSD(it.subtotal)}</td>
    </tr>
  `).join('');

  return `
    <div class="container my-3">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h4 class="mb-1">Scentopia</h4>
          <div class="text-muted small">Factura</div>
        </div>
        <div class="text-end">
          <div class="fw-bold">No.: ${factura.numero}</div>
          <div class="text-muted small">${factura.fecha}</div>
        </div>
      </div>

      <div class="row g-2 mb-3">
        <div class="col-md-6">
          <div class="small text-muted">Cliente</div>
          <div class="fw-semibold">${factura.cliente.nombre}</div>
          ${factura.cliente.email ? `<div class="small">${factura.cliente.email}</div>` : ''}
          <div class="small">${factura.cliente.direccion}</div>
        </div>
        <div class="col-md-6 text-md-end">
          <div class="small text-muted">Método de pago</div>
          <div class="fw-semibold">${factura.pago.metodo}</div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-sm align-middle">
          <thead>
            <tr>
              <th>Producto</th>
              <th class="text-end">Cant.</th>
              <th class="text-end">P. Unit.</th>
              <th class="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr>
              <th colspan="3" class="text-end">Sub-Total</th>
              <th class="text-end">${fc_formatearUSD(factura.totales.subTotal)}</th>
            </tr>
            <tr>
              <th colspan="3" class="text-end">IVA (13%)</th>
              <th class="text-end">${fc_formatearUSD(factura.totales.iva)}</th>
            </tr>
            <tr>
              <th colspan="3" class="text-end">TOTAL</th>
              <th class="text-end">${fc_formatearUSD(factura.totales.total)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

// --- Abre vista previa en nueva ventana ---
function fc_abrirFacturaEnVentana(facturaHTML, titulo = 'Factura') {
  const w = window.open('', 'FACTURA', 'height=700,width=900,top=60,left=120');
  w.document.write(`
    <html>
      <head>
        <title>${titulo}</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        <style>
          body{padding:24px}
          .table th,.table td{padding:.5rem .6rem}
          @page{margin:12mm}
        </style>
      </head>
      <body>${facturaHTML}
        <div class="mt-3 d-flex gap-2">
          <button onclick="window.print()" class="btn btn-primary btn-sm">Imprimir / Guardar PDF</button>
          <button onclick="window.close()" class="btn btn-outline-secondary btn-sm">Cerrar</button>
        </div>
      </body>
    </html>
  `);
  w.document.close();
  w.focus();
  return w;
}

// --- Descarga directa como PDF con html2pdf ---
async function fc_descargarFacturaPDF(facturaHTML, filename = 'Factura.pdf') {
  if (typeof html2pdf === 'undefined') {
    console.warn('html2pdf no está cargado.');
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.innerHTML = facturaHTML;
  document.body.appendChild(wrapper);

  await html2pdf().from(wrapper).set({
    margin:       10,
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).save();

  document.body.removeChild(wrapper);
}
