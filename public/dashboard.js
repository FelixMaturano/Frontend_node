const token = localStorage.getItem('mi_token');

// 🌟 NUEVA RUTA ÚNICA DE GRAPHQL
const URL_GRAPHQL = 'http://127.0.0.1:8000/graphql';

// Redirigir al login si no hay token
if (!token) window.location.href = '/index.html';

const configAuth = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': 'Bearer ' + token
};

// 🌟 FUNCIÓN MAESTRA: Envía cualquier Query o Mutation a Laravel
async function ejecutarGraphQL(query, variables = {}) {
    const res = await fetch(URL_GRAPHQL, {
        method: 'POST', // Siempre es POST en GraphQL
        headers: configAuth,
        body: JSON.stringify({
            query: query,
            variables: variables
        })
    });
    return await res.json();
}

// 1. LEER DATOS (Query)
async function obtenerDatos() {
    const queryListar = `
        query {
            libros {
                id
                titulo
                autor
                editorial
                numero_paginas
                fecha_publicacion
            }
        }
    `;

    try {
        const respuesta = await ejecutarGraphQL(queryListar);
        
        // GraphQL siempre devuelve la respuesta dentro de la propiedad "data"
        const libros = respuesta.data.libros; 
        const cuerpoTabla = document.getElementById('cuerpoTabla');
        cuerpoTabla.innerHTML = ''; 

        libros.forEach(libro => {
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
    } catch (error) { 
        console.error("Error al listar libros:", error); 
    }
}

// 2. CREAR o ACTUALIZAR (Mutations)
document.getElementById('formLibro').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('libro_id').value;
    const libroData = {
        titulo: document.getElementById('titulo').value,
        autor: document.getElementById('autor').value,
        editorial: document.getElementById('editorial').value,
        isbn: document.getElementById('isbn').value,
        numero_paginas: parseInt(document.getElementById('numero_paginas').value), // Convertir a entero para GraphQL
        fecha_publicacion: document.getElementById('fecha_publicacion').value
    };

    let query = '';
    let variables = {};

    if (id) {
        // MUTACIÓN PARA ACTUALIZAR
        query = `
            mutation($id: ID!, $titulo: String, $autor: String, $editorial: String, $isbn: String, $paginas: Int, $fecha: Date) {
                actualizarLibro(id: $id, titulo: $titulo, autor: $autor, editorial: $editorial, isbn: $isbn, numero_paginas: $paginas, fecha_publicacion: $fecha) {
                    id
                }
            }
        `;
        variables = { id: id, ...libroData, paginas: libroData.numero_paginas, fecha: libroData.fecha_publicacion };
    } else {
        // MUTACIÓN PARA CREAR
        query = `
            mutation($titulo: String!, $autor: String!, $editorial: String!, $isbn: String!, $paginas: Int!, $fecha: Date!) {
                crearLibro(titulo: $titulo, autor: $autor, editorial: $editorial, isbn: $isbn, numero_paginas: $paginas, fecha_publicacion: $fecha) {
                    id
                }
            }
        `;
        variables = { ...libroData, paginas: libroData.numero_paginas, fecha: libroData.fecha_publicacion };
    }

    try {
        const respuesta = await ejecutarGraphQL(query, variables);
        
        // En GraphQL los errores de validación vienen dentro de respuesta.errors
        if (respuesta.errors) {
            console.error("Errores de Laravel GraphQL:", respuesta.errors);
            alert("Error: " + respuesta.errors[0].message);
        } else {
            limpiarFormulario();
            obtenerDatos(); // Recargar la tabla
            alert(id ? '¡Libro actualizado con éxito!' : '¡Libro creado con éxito!');
        }
    } catch (error) { 
        console.error("Error en el formulario:", error); 
    }
});

// 3. CARGAR LIBRO PARA EDITAR (Query por ID)
window.cargarLibro = async (id) => {
    const queryBuscar = `
        query($id: ID!) {
            libro(id: $id) {
                id
                titulo
                autor
                editorial
                isbn
                numero_paginas
                fecha_publicacion
            }
        }
    `;

    try {
        const respuesta = await ejecutarGraphQL(queryBuscar, { id: id });
        const libro = respuesta.data.libro;
        
        if (libro) {
            document.getElementById('libro_id').value = libro.id;
            document.getElementById('titulo').value = libro.titulo;
            document.getElementById('autor').value = libro.autor;
            document.getElementById('editorial').value = libro.editorial;
            document.getElementById('isbn').value = libro.isbn;
            document.getElementById('numero_paginas').value = libro.numero_paginas;
            document.getElementById('fecha_publicacion').value = libro.fecha_publicacion;
            
            document.getElementById('tituloFormulario').innerText = '✏️ Editar Libro';
            document.getElementById('btnCancelar').style.display = 'inline-block';
        }
    } catch (error) { 
        console.error("Error al cargar el libro:", error); 
    }
};

// 4. ELIMINAR (Mutation)
window.eliminarLibro = async (id) => {
    if (confirm('¿Estás seguro de eliminar este libro?')) {
        const mutacionEliminar = `
            mutation($id: ID!) {
                eliminarLibro(id: $id) {
                    id
                }
            }
        `;

        try {
            const respuesta = await ejecutarGraphQL(mutacionEliminar, { id: id });
            
            if (respuesta.errors) {
                alert("No se pudo eliminar el libro.");
            } else {
                obtenerDatos(); // Recargar tabla
                alert('Libro eliminado correctamente.');
            }
        } catch (error) { 
            console.error("Error al eliminar:", error); 
        }
    }
};

// Utilidades: Limpiar formulario
function limpiarFormulario() {
    document.getElementById('formLibro').reset();
    document.getElementById('libro_id').value = '';
    document.getElementById('tituloFormulario').innerText = 'Agregar Nuevo Libro';
    document.getElementById('btnCancelar').style.display = 'none';
}

document.getElementById('btnCancelar').addEventListener('click', limpiarFormulario);

// Cerrar sesión
document.getElementById('btnCerrarSesion').addEventListener('click', () => {
    localStorage.removeItem('mi_token');
    window.location.href = '/index.html';
});

// Cargar la lista al entrar
obtenerDatos();