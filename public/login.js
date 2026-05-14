document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault(); // Evita que la página se recargue

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const mensajeError = document.getElementById('mensajeError');

    try {
        // Hacemos el POST a la API de Laravel
        const respuesta = await fetch('http://127.0.0.1:8000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ email: email, password: password })
        });

        const data = await respuesta.json();

        if (respuesta.ok) {
            // ¡LOGIN EXITOSO! Guardamos el token en el LocalStorage del navegador
            localStorage.setItem('mi_token', data.token);
            
            // Redirigimos al Dashboard
            window.location.href = '/dashboard.html';
        } else {
            // Mostramos el error (ej. "usuario invalido")
            mensajeError.innerText = data.mensaje || 'Error al iniciar sesión';
        }
    } catch (error) {
        mensajeError.innerText = 'Error de conexión con la API';
        console.error(error);
    }
});