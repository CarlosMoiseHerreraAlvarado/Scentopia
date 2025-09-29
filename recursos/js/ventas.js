function obtenerVentas() {
  const ventasGuardadas = localStorage.getItem('ventas');
  return ventasGuardadas ? JSON.parse(ventasGuardadas) : [];
}

function guardarVenta(venta) {
  let ventas = obtenerVentas();
  ventas.push(venta);
  localStorage.setItem('ventas', JSON.stringify(ventas));
}

function popularTablaVentas(ventas) {
  const tbody = document.querySelector('#tabla-ventas tbody');
  tbody.innerHTML = '';
  const ventasPorMes = {};
  ventas.forEach(venta => {
    const fecha = new Date(venta.fecha);
    const mes = fecha.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
    if (!ventasPorMes[mes]) {
      ventasPorMes[mes] = { total: 0, productos: 0 };
    }
    ventasPorMes[mes].total += venta.total;


    // Manejar ambas estructuras: número o array
    const cantidadProductos = Array.isArray(venta.productos) 
      ? venta.productos.reduce((acc, p) => acc + p.cantidad, 0)
      : (venta.productos || 0);
    ventasPorMes[mes].productos += cantidadProductos;
  });


  Object.keys(ventasPorMes).forEach(mes => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${mes}</td>
      <td>$${ventasPorMes[mes].total.toFixed(2)}</td>
      <td>${ventasPorMes[mes].productos}</td>
    `;
    tbody.appendChild(row);
  });
}

function popularTablaClientes(ventas) {
  const tbody = document.querySelector('#tabla-clientes tbody');
  tbody.innerHTML = '';
  const comprasPorCliente = {};
  ventas.forEach(venta => {
    const cliente = venta.cliente || 'Anónimo';
    if (!comprasPorCliente[cliente]) {
      comprasPorCliente[cliente] = { total: 0, ultimaCompra: null };
    }
    comprasPorCliente[cliente].total += venta.total;
    const fechaVenta = new Date(venta.fecha);
    if (!comprasPorCliente[cliente].ultimaCompra || fechaVenta > new Date(comprasPorCliente[cliente].ultimaCompra)) {
      comprasPorCliente[cliente].ultimaCompra = venta.fecha;
    }
  });
  Object.keys(comprasPorCliente).forEach(cliente => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${cliente}</td>
      <td>$${comprasPorCliente[cliente].total.toFixed(2)}</td>
      <td>${comprasPorCliente[cliente].ultimaCompra}</td>
    `;
    tbody.appendChild(row);
  });
}

function generarGraficoVentas(ventas) {
  const ctx = document.getElementById('graficoVentas').getContext('2d');
  const ventasPorMes = {};
  ventas.forEach(venta => {
    const fecha = new Date(venta.fecha);
    const mes = fecha.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
    if (!ventasPorMes[mes]) {
      ventasPorMes[mes] = 0;
    }
    ventasPorMes[mes] += venta.total;
  });
  const labels = Object.keys(ventasPorMes);
  const data = Object.values(ventasPorMes);
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Total Ventas ($)',
        data: data,
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      }]
    },
    options: {
      scales: { y: { beginAtZero: true } }
    }
  });
}
function popularTablaProductos(ventas) {
  const tbody = document.querySelector('#tabla-productos tbody');
  tbody.innerHTML = '';
  const ventasPorProducto = {};

  ventas.forEach(venta => {
    // Solo procesar si productos es un array
    if (Array.isArray(venta.productos)) {
      venta.productos.forEach(producto => {
        const key = producto.nombre || 'Producto sin nombre'; // Usa el nombre real o un aviso
        if (!ventasPorProducto[key]) {
          ventasPorProducto[key] = { cantidad: 0, total: 0 };
        }
        ventasPorProducto[key].cantidad += producto.cantidad;
        ventasPorProducto[key].total += producto.precio * producto.cantidad;
      });
    } else {
      console.warn('Venta ignorada por falta de estructura de productos:', venta);
    }
  });

  Object.keys(ventasPorProducto).forEach(producto => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${producto}</td>
      <td>${ventasPorProducto[producto].cantidad}</td>
      <td>$${ventasPorProducto[producto].total.toFixed(2)}</td>
    `;
    tbody.appendChild(row);
  });
}

function generarGraficoProductos(ventas) {
  const ctx = document.getElementById('graficoProductos').getContext('2d');
  const ventasPorProducto = {};
  ventas.forEach(venta => {
    const productos = Array.isArray(venta.productos) ? venta.productos : [{ nombre: 'Producto general', precio: venta.total / (venta.productos || 1), cantidad: venta.productos || 1 }];
    productos.forEach(producto => {
      const key = producto.nombre;
      if (!ventasPorProducto[key]) {
        ventasPorProducto[key] = 0;
      }
      ventasPorProducto[key] += producto.precio * producto.cantidad;
    });
  });
  const labels = Object.keys(ventasPorProducto);
  const data = Object.values(ventasPorProducto);

// Destruir gráfico existente si lo hay para evitar superposiciones
  const existingChart = Chart.getChart(ctx);
  if (existingChart) {
    existingChart.destroy();
  }

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Total Vendido ($)',
        data: data,
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1
      }]
    },
    options: {
      scales: { y: { beginAtZero: true } }
    }
  });
}
  

document.addEventListener('DOMContentLoaded', () => {
  const ventas = obtenerVentas();
  if (ventas.length > 0) {
    popularTablaVentas(ventas);
    popularTablaProductos(ventas);
    popularTablaClientes(ventas);
    generarGraficoVentas(ventas);
    generarGraficoProductos(ventas);
  } else {
    console.log('No hay ventas registradas aún.');
  }
});