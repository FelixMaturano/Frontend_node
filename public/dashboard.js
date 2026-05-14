const token = localStorage.getItem('mi_token');
const URL_API = 'http://127.0.0.1:8000/api/libros';

// Redirigir al login si no hay token
if (!token) window.location.href = '/index.html';

const configAuth = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': 'Bearer ' + token
};

// 1. LEER DATOS (GET)
async function obtenerDatos() {
    try {
        const res = await fetch(URL_API, { method: 'GET', headers: configAuth });
        const data = await res.json();
        const cuerpoTabla = document.getElementById('cuerpoTabla');
        cuerpoTabla.innerHTML = ''; 

        if (res.ok) {
            data.forEach(libro => {
                cuerpoTabla.innerHTML += `
                    <tr>
                        <td>${libro.id}</td>
                        <td><strong>${libro.titulo}</strong></td>
                        <td>${libro.autor}</td>
                        <td>${libro.editorial}</td>
                        <td>${libro.numero_paginas}</td>
                        <td>${libro.fecha_publicacion}</td>
                        <td>
                            <button class="btn-amarillo" onclick="cargarLibro(${libro.id})">Editar</button>
                            <button class="btn-rojo" onclick="eliminarLibro(${libro.id})">Eliminar</button>
                        </td>
                    </tr>
                `;
            });
        }
    } catch (error) { console.error(error); }
}

// 2. CREAR (POST) o ACTUALIZAR (PUT)
document.getElementById('formLibro').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Recolectar datos del formulario
    const id = document.getElementById('libro_id').value;
    const libroData = {
        titulo: document.getElementById('titulo').value,
        autor: document.getElementById('autor').value,
        editorial: document.getElementById('editorial').value,
        isbn: document.getElementById('isbn').value, // <-- AÑADIDO: ISBN
        numero_paginas: document.getElementById('numero_paginas').value,
        fecha_publicacion: document.getElementById('fecha_publicacion').value
    };

    // Si hay un ID, actualizamos (PUT). Si no hay, creamos (POST)
    const metodo = id ? 'PUT' : 'POST';
    const urlFinal = id ? `${URL_API}/${id}` : URL_API;

    try {
        const res = await fetch(urlFinal, {
            method: metodo,
            headers: configAuth,
            body: JSON.stringify(libroData)
        });

        if (res.ok) {
            limpiarFormulario();
            obtenerDatos(); // Recargar la tabla
            alert(id ? '¡Libro actualizado correctamente!' : '¡Libro creado con éxito!');
        } else {
            // Capturamos el error exacto que envía Laravel
            const errorData = await res.json();
            console.error("Error devuelto por la API:", errorData);
            alert('Error al guardar el libro. Revisa la consola (F12) para ver qué dato fue rechazado.');
        }
    } catch (error) { console.error(error); }
});

// 3. CARGAR LIBRO PARA EDITAR (GET individual)
window.cargarLibro = async (id) => {
    try {
        const res = await fetch(`${URL_API}/${id}`, { method: 'GET', headers: configAuth });
        const libro = await res.json();
        
        if(res.ok) {
            // Llenamos el formulario con los datos del libro
            document.getElementById('libro_id').value = libro.id;
            document.getElementById('titulo').value = libro.titulo;
            document.getElementById('autor').value = libro.autor;
            document.getElementById('editorial').value = libro.editorial;
            document.getElementById('isbn').value = libro.isbn; // <-- AÑADIDO: ISBN
            document.getElementById('numero_paginas').value = libro.numero_paginas;
            document.getElementById('fecha_publicacion').value = libro.fecha_publicacion;
            
            document.getElementById('tituloFormulario').innerText = '✏️ Editar Libro';
            document.getElementById('btnCancelar').style.display = 'inline-block';
        }
    } catch (error) { console.error(error); }
};

// 4. ELIMINAR (DELETE)
window.eliminarLibro = async (id) => {
    if(confirm('¿Estás seguro de eliminar este libro?')) {
        try {
            const res = await fetch(`${URL_API}/${id}`, { method: 'DELETE', headers: configAuth });
            if(res.ok) {
                obtenerDatos(); // Recargar tabla
                alert('Libro eliminado correctamente.');
            }
        } catch (error) { console.error(error); }
    }
};

// Utilidades: Limpiar formulario
function limpiarFormulario() {
    document.getElementById('formLibro').reset(); // Esto limpia todos los inputs visibles
    document.getElementById('libro_id').value = ''; // Limpiamos el ID oculto manualmente
    document.getElementById('tituloFormulario').innerText = 'Agregar Nuevo Libro';
    document.getElementById('btnCancelar').style.display = 'none';
}

document.getElementById('btnCancelar').addEventListener('click', limpiarFormulario);

// Cerrar sesión
document.getElementById('btnCerrarSesion').addEventListener('click', () => {
    localStorage.removeItem('mi_token');
    window.location.href = '/index.html';
});

// Iniciar
obtenerDatos();