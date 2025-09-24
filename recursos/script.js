document.addEventListener('DOMContentLoaded', function () {

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) {
            event.preventDefault();
            event.stopPropagation();
            
            const email = document.getElementById('email');
            const password = document.getElementById('password');

            email.classList.remove('is-invalid');
            password.classList.remove('is-invalid');

            let isValid = true;

            if (!email.value || !email.value.includes('@')) {
                email.classList.add('is-invalid');
                isValid = false;
            }

            if (!password.value) {
                password.classList.add('is-invalid');
                isValid = false;
            }

            if (isValid) {
                alert('¡Inicio de sesión exitoso!');
                setTimeout(function() {
                    window.location.href = 'index.html';
                }, 100);
            }
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function (event) {
            event.preventDefault();
            event.stopPropagation();
            
            const fullName = document.getElementById('fullName');
            const emailReg = document.getElementById('emailReg');
            const passwordReg = document.getElementById('passwordReg');
            const confirmPassword = document.getElementById('confirmPassword');

            fullName.classList.remove('is-invalid');
            emailReg.classList.remove('is-invalid');
            passwordReg.classList.remove('is-invalid');
            confirmPassword.classList.remove('is-invalid');

            let isValid = true;

            if (!fullName.value.trim()) {
                fullName.classList.add('is-invalid');
                isValid = false;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailReg.value || !emailRegex.test(emailReg.value)) {
                emailReg.classList.add('is-invalid');
                isValid = false;
            }

            if (passwordReg.value.length < 6) {
                passwordReg.classList.add('is-invalid');
                isValid = false;
            }

            if (passwordReg.value !== confirmPassword.value) {
                confirmPassword.classList.add('is-invalid');
                isValid = false;
            }

            if (isValid) {
                alert('¡Registro exitoso! Ahora puedes iniciar sesión.');
                setTimeout(function() {
                    window.location.href = 'login.html';
                }, 100);
            }
        });
    }

});