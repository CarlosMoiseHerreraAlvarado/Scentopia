/* ========== AUTH BÁSICO CON LOCALSTORAGE (EDUCATIVO) ========== */
/* Guarda usuarios en: localStorage.users
   Guarda sesión en:   localStorage.session
   Admin demo: admin@site.com / admin123
*/

function initAuth() {
  if (!localStorage.getItem('users')) {
    const admin = {
      name: 'Administrador',
      email: 'admin@site.com',
      password: 'admin123', 
      role: 'admin'
    };
    localStorage.setItem('users', JSON.stringify([admin]));
  }
}

function getUsers() {
  return JSON.parse(localStorage.getItem('users')) || [];
}
function setUsers(arr) {
  localStorage.setItem('users', JSON.stringify(arr));
}

function getSession() {
  return JSON.parse(localStorage.getItem('session'));
}
function setSession(user) {
  localStorage.setItem('session', JSON.stringify(user));
}
function logoutUser() {
  localStorage.removeItem('session');
  renderUserArea(); // refresca navbar si está presente
  showToast('Sesión cerrada.', 'info');
}

/* ========== HELPERS ========== */
function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

/* ========== TOASTS (ÚNICA VERSIÓN) ========== */
function showToast(message, type = 'info', delay = 3000) {
  // type: primary | success | danger | warning | info | dark | light
  const container = document.querySelector('.toast-container');
  if (!container) return alert(message); // fallback simple

  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center text-bg-${type} border-0 mb-2`;
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');

  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  container.appendChild(toastEl);

  const bsToast = new bootstrap.Toast(toastEl, { delay });
  bsToast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/* ========== REGISTRO (register.html) ========== */
function registerUser(name, email, password) {
  const users = getUsers();
  email = (email || '').trim().toLowerCase();

  if (users.some(u => u.email === email)) {
    return { ok:false, msg:'Ese correo ya está registrado.' };
  }
  users.push({ name: (name||'').trim(), email, password, role:'cliente' });
  setUsers(users);
  return { ok:true };
}

document.addEventListener('DOMContentLoaded', function () {
  initAuth();

  const regForm = document.getElementById('registerForm');
  if (regForm) {
    const fullName = document.getElementById('fullName');
    const emailReg = document.getElementById('emailReg');
    const passReg  = document.getElementById('passwordReg');
    const pass2    = document.getElementById('confirmPassword');

    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      regForm.classList.add('was-validated');

      const name  = (fullName.value || '').trim();
      const email = (emailReg.value || '').trim().toLowerCase();
      const pass  = passReg.value || '';
      const passc = pass2.value || '';

      if (!name)               return showToast('Por favor, ingresa tu nombre completo.', 'warning');
      if (!isValidEmail(email))return showToast('Ingresa un correo válido.', 'warning');
      if (pass.length < 6)     return showToast('La contraseña debe tener al menos 6 caracteres.', 'warning');
      if (pass !== passc)      return showToast('Las contraseñas no coinciden.', 'warning');

      const res = registerUser(name, email, pass);
      if (res.ok) {
        showToast('Usuario creado correctamente. Ahora puedes iniciar sesión.', 'success');
        regForm.reset();
        regForm.classList.remove('was-validated');
        setTimeout(()=> location.href = 'login.html', 900);
      } else {
        showToast(res.msg, 'danger');
      }
    });
  }
});

/* ========== LOGIN (login.html) ========== */
function loginUser(email, password) {
  const users = getUsers();
  email = (email || '').trim().toLowerCase();
  const u = users.find(x => x.email === email && x.password === password);
  return u || null;
}

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('loginForm');
  if (!form) return; // no estamos en login.html

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.classList.add('was-validated');

    const email = (document.getElementById('email').value || '').trim().toLowerCase();
    const pass  = document.getElementById('password').value || '';
    if (!email || !pass) return;

    const user = loginUser(email, pass);
    if (!user) {
      return showToast('Correo o contraseña incorrectos.', 'danger');
    }

    setSession({ name:user.name, email:user.email, role:user.role });
    showToast('Inicio de sesión correcto. Redirigiendo…', 'success', 1500);

    // Soporta ?next=/ruta
    const params = new URLSearchParams(location.search);
    const next = params.get('next');

    setTimeout(() => {
      if (next) location.href = next;
      else if (user.role === 'admin') location.href = 'index.html';
      else location.href = 'index.html';
    }, 900);
  });
});

/* ========== NAVBAR: MOSTRAR ESTADO (público/cliente/admin) ========== */
function renderUserArea() {
  const userArea = document.getElementById('userArea');
  const galeriaLink = document.getElementById('galeriaLink');
  const ventasLink = document.getElementById('ventasLink'); // <-- nuevo
  if (!userArea) return;

  const s = getSession();

  // Control de visibilidad de Galería
  if (galeriaLink) {
    if (s && s.role === 'admin') {
      galeriaLink.style.display = 'block';
    } else {
      galeriaLink.style.display = 'none';
    }
  }

  // Control de visibilidad de Ventas
  if (ventasLink) {
    if (s && s.role === 'admin') {
      ventasLink.style.display = 'block';
    } else {
      ventasLink.style.display = 'none';
    }
  }

  // Render del área de usuario
  if (s) {
    userArea.innerHTML = `
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle d-flex align-items-center" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
          <i class="bi bi-person-circle fs-4 me-1"></i>${s.name}
        </a>
        <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
          <li><span class="dropdown-item-text">${s.email}</span></li>
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item" href="#" id="logoutLink">Cerrar sesión</a></li>
        </ul>
      </li>
    `;
    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
      logoutLink.addEventListener('click', function (e) {
        e.preventDefault();
        logoutUser();
        location.href = 'index.html';
      });
    }
  } else {
    userArea.innerHTML = `
      <li class="nav-item"><a class="nav-link" href="login.html">Iniciar Sesión</a></li>
      <li class="nav-item"><a class="nav-link" href="register.html">Registrarse</a></li>
    `;
  }
}

/* Render de respaldo */
document.addEventListener('DOMContentLoaded', renderUserArea);

/* ========== PROTEGER PÁGINAS (opcional) ========== */
function requireAuth(redirectTo) {
  if (!getSession()) {
    location.href = `login.html?next=${encodeURIComponent(redirectTo || location.pathname)}`;
    return false;
  }
  return true;
}

function requireAdmin(redirectTo) {
  const s = getSession();
  if (!s || s.role !== 'admin') {
    location.href = redirectTo || 'index.html';
    return false;
  }
  return true;
}
