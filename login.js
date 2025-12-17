// Credenciales de administrador
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '93393893Maxito';

// Verificar si ya está logueado
window.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('isAdmin') === 'true') {
        window.location.href = 'admin.html';
    }
});

// Manejar el login
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    const loginBtn = document.getElementById('loginBtn');
    
    // Limpiar mensajes anteriores
    errorDiv.textContent = '';
    errorDiv.classList.remove('show');
    
    // Deshabilitar botón para evitar múltiples clics
    loginBtn.disabled = true;
    loginBtn.textContent = 'Verificando...';
    
    // Validar credenciales
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Login exitoso
        sessionStorage.setItem('isAdmin', 'true');
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 500);
    } else {
        // Credenciales incorrectas
        errorDiv.textContent = 'Usuario o contraseña incorrectos';
        errorDiv.classList.add('show');
        loginBtn.disabled = false;
        loginBtn.textContent = 'Iniciar Sesión';
    }
}

