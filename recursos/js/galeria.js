const STORAGE_KEY = 'galeria-perfumes';
const P = (sel) => document.querySelector(sel);

let perfumes = cargar();
let editIndex = null;

function guardar() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(perfumes));
}

function cargar() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    } catch {
        return [];
    }
}

let galeria = document.querySelector('.row');
let btnAgregar = document.getElementById('btnAgregar');
let modal, formPerfume, inputImg, inputTitulo, inputDescripcion, inputPrecio, vistaPrevia;
let imagenBase64 = ""; 

function renderGaleria() {
    galeria.innerHTML = "";
    perfumes.forEach((element, i) => {
        const col = document.createElement('div');
        col.className = 'col';
        col.innerHTML = `
            <div class="gallery-item card p-2 shadow-sm bg-dark">
                <div class="d-flex justify-content-between mt-2">
                    <button class="btn btn-warning btn-sm btnEditar" onclick="editarPerfume(${i})">Editar</button>
                    <button class="btn btn-danger btn-sm btnEliminar" onclick="eliminarPerfume(${i})">Eliminar</button>
                </div>
                <img src="${element.img}" class="img-fluid rounded mb-2" alt="${element.titulo}">
                <div class="item-description">
                    <h5 class="titulo-perfume">${element.titulo}</h5>
                    <p class="subtitulo2">${element.descripcion}</p>
                    <p class="bg-white text-muted">Precio: $${element.precio}</p>
                </div>
            </div>
        `;
        galeria.appendChild(col);
    });
}

function eliminarPerfume(i) {
    perfumes.splice(i, 1);
    guardar();
    renderGaleria();
}

function editarPerfume(index) {
    editIndex = index;
    document.getElementById('modalPerfumeLabel').textContent = "Editar Perfume";

    vistaPrevia.src = perfumes[index].img;
    vistaPrevia.style.display = "block";
    imagenBase64 = perfumes[index].img;

    inputTitulo.value = perfumes[index].titulo;
    inputDescripcion.value = perfumes[index].descripcion;
    inputPrecio.value = perfumes[index].precio;
    modal.show();
}

// Inicialización del modal
fetch("./recursos/modal.html")
    .then(response => response.text())
    .then(data => {
        document.getElementById("modal-placeholder").innerHTML = data;

        modal = new bootstrap.Modal(document.getElementById('modalPerfume'));
        formPerfume = document.getElementById('formPerfume');
        inputImg = document.getElementById('perfumeImg');
        inputPrecio = document.getElementById('perfumePrecio');
        inputTitulo = document.getElementById('perfumeTitulo');
        inputDescripcion = document.getElementById('perfumeDescripcion');
        vistaPrevia = document.getElementById('vistaPrevia');

        inputImg.addEventListener('change', (event) => {
            const archivo = event.target.files[0];
            if (archivo) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagenBase64 = e.target.result;
                    vistaPrevia.src = imagenBase64;
                    vistaPrevia.style.display = "block";
                };
                reader.readAsDataURL(archivo);
            }
        });

        btnAgregar.addEventListener('click', () => {
            editIndex = null;
            formPerfume.reset();
            imagenBase64 = "";
            vistaPrevia.style.display = "none";
            document.getElementById('modalPerfumeLabel').textContent = "Agregar Perfume";
            modal.show();
        });

        formPerfume.addEventListener('submit', (e) => {
            e.preventDefault();

            const nuevoPerfume = {
                img: imagenBase64,
                titulo: inputTitulo.value.trim(),
                descripcion: inputDescripcion.value.trim(),
                precio: parseFloat(inputPrecio.value)
            };

            if (!nuevoPerfume.img || !nuevoPerfume.titulo || !nuevoPerfume.descripcion || isNaN(nuevoPerfume.precio)) {
                alert("Todos los campos son obligatorios.");
                return;
            }

            if (editIndex === null) {
                perfumes.push(nuevoPerfume);
            } else {
                perfumes[editIndex] = nuevoPerfume;
            }

            guardar();
            renderGaleria();
            modal.hide();
        });

        renderGaleria();
    });
