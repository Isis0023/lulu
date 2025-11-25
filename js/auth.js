// Auth.js - Sistema de autenticação
class AuthSystem {
    constructor() {
        this.apiBase = 'api/auth.php';
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkSession();
    }

    bindEvents() {
        // Login form
        const loginForm = document.getElementById('loginFormElement');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Register form
        const registerForm = document.getElementById('registerFormElement');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }

        // Forgot password form
        const forgotForm = document.getElementById('forgotPasswordFormElement');
        if (forgotForm) {
            forgotForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleForgotPassword();
            });
        }

        // User menu toggle
        const userMenuBtn = document.getElementById('userMenuBtn');
        if (userMenuBtn) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleUserMenu();
            });
        }

        // Close user menu when clicking outside
        document.addEventListener('click', () => {
            this.closeUserMenu();
        });
    }

    async checkSession() {
        try {
            const response = await fetch(`${this.apiBase}?action=check_session`);
            const data = await response.json();
            
            if (data.logged_in) {
                this.showDashboard(data.user);
            }
        } catch (error) {
            console.error('Erro ao verificar sessão:', error);
        }
    }

    async handleLogin() {
        const formData = new FormData(document.getElementById('loginFormElement'));
        const email = formData.get('email').trim();
        const senha = formData.get('senha');

        // Basic validation
        if (!email || !senha) {
            this.showAlert('Email e senha são obrigatórios.', 'error');
            return;
        }

        const data = {
            email: email,
            senha: senha
        };

        const btn = document.getElementById('loginBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Entrando...';

        try {
            const response = await fetch(`${this.apiBase}?action=login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Login realizado com sucesso!', 'success');
                setTimeout(() => {
                    this.showDashboard(result.user);
                }, 1000);
            } else {
                this.showAlert(result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao fazer login. Tente novamente.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Entrar';
        }
    }

    async handleRegister() {
        const formData = new FormData(document.getElementById('registerFormElement'));
        const nome = formData.get('nome').trim();
        const email = formData.get('email').trim();
        const senha = formData.get('senha');

        // Basic validation
        if (nome.length < 2) {
            this.showAlert('Nome deve ter pelo menos 2 caracteres.', 'error');
            return;
        }

        if (senha.length < 6) {
            this.showAlert('Senha deve ter pelo menos 6 caracteres.', 'error');
            return;
        }

        const data = {
            nome: nome,
            email: email,
            senha: senha
        };

        const btn = document.getElementById('registerBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Cadastrando...';

        try {
            const response = await fetch(`${this.apiBase}?action=cadastrar`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Usuário cadastrado com sucesso! Faça login para continuar.', 'success');
                setTimeout(() => {
                    this.showLoginForm();
                }, 2000);
            } else {
                this.showAlert(result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao cadastrar usuário. Tente novamente.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-user-plus mr-2"></i>Cadastrar';
        }
    }

    async handleForgotPassword() {
        const formData = new FormData(document.getElementById('forgotPasswordFormElement'));
        const email = formData.get('email').trim();

        // Basic validation
        if (!email) {
            this.showAlert('Email é obrigatório.', 'error');
            return;
        }

        const data = {
            email: email
        };

        const btn = document.getElementById('forgotPasswordBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Enviando...';

        try {
            const response = await fetch(`${this.apiBase}?action=reset_password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Token gerado com sucesso! Em produção, verifique seu email. Para desenvolvimento, use o token: ' + result.token, 'success');
            } else {
                this.showAlert(result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao gerar token. Tente novamente.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-key mr-2"></i>Enviar Token';
        }
    }

    async logout() {
        try {
            const response = await fetch(`${this.apiBase}?action=logout`, {
                method: 'POST'
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Logout realizado com sucesso!', 'success');
                sessionStorage.removeItem('user'); // Clear stored user data
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                this.showAlert('Erro ao fazer logout.', 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao fazer logout.', 'error');
            sessionStorage.removeItem('user');
        }
    }

    showDashboard(user) {
        // Store user data in sessionStorage for dashboard access
        sessionStorage.setItem('user', JSON.stringify(user));
        window.location.href = 'dashboard.html';
    }

    showLoginForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const forgotForm = document.getElementById('forgotPasswordForm');

        if (loginForm) loginForm.classList.remove('hidden');
        if (registerForm) registerForm.classList.add('hidden');
        if (forgotForm) forgotForm.classList.add('hidden');
    }

    showRegisterForm() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const forgotForm = document.getElementById('forgotPasswordForm');

        if (loginForm) loginForm.classList.add('hidden');
        if (registerForm) registerForm.classList.remove('hidden');
        if (forgotForm) forgotForm.classList.add('hidden');
    }

    showForgotPassword() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const forgotForm = document.getElementById('forgotPasswordForm');

        if (loginForm) loginForm.classList.add('hidden');
        if (registerForm) registerForm.classList.add('hidden');
        if (forgotForm) forgotForm.classList.remove('hidden');
    }

    toggleUserMenu() {
        const menu = document.getElementById('userMenu');
        if (menu) {
            menu.classList.toggle('hidden');
        }
    }

    closeUserMenu() {
        const menu = document.getElementById('userMenu');
        if (menu) {
            menu.classList.add('hidden');
        }
    }

    showAlert(message, type = 'info') {
        const alertContainer = document.getElementById('alertContainer');
        if (!alertContainer) return;

        const alertId = 'alert-' + Date.now();

        const alertClass = {
            'success': 'bg-green-100 border-green-400 text-green-700',
            'error': 'bg-red-100 border-red-400 text-red-700',
            'warning': 'bg-yellow-100 border-yellow-400 text-yellow-700',
            'info': 'bg-blue-100 border-blue-400 text-blue-700'
        };

        const alertHTML = `
            <div id="${alertId}" class="border-l-4 p-4 mb-4 rounded ${alertClass[type]} max-w-md">
                <div class="flex">
                    <div class="flex-shrink-0">
                        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                    </div>
                    <div class="ml-3">
                        <p class="text-sm">${message}</p>
                    </div>
                    <div class="ml-auto pl-3">
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" class="text-lg">&times;</button>
                    </div>
                </div>
            </div>
        `;

        alertContainer.insertAdjacentHTML('beforeend', alertHTML);

        // Auto remove after 5 seconds
        setTimeout(() => {
            const alertElement = document.getElementById(alertId);
            if (alertElement) {
                alertElement.remove();
            }
        }, 5000);
    }
}

// Global functions for HTML onclick events
function showLoginForm() {
    if (document.getElementById('loginForm')) {
        document.getElementById('loginForm').style.display = 'block';
    }
    if (document.getElementById('registerForm')) {
        document.getElementById('registerForm').style.display = 'none';
    }
    if (document.getElementById('forgotPasswordForm')) {
        document.getElementById('forgotPasswordForm').style.display = 'none';
    }
}

function showRegisterForm() {
    if (document.getElementById('loginForm')) {
        document.getElementById('loginForm').style.display = 'none';
    }
    if (document.getElementById('registerForm')) {
        document.getElementById('registerForm').style.display = 'block';
    }
    if (document.getElementById('forgotPasswordForm')) {
        document.getElementById('forgotPasswordForm').style.display = 'none';
    }
}

function showForgotPassword() {
    if (document.getElementById('loginForm')) {
        document.getElementById('loginForm').style.display = 'none';
    }
    if (document.getElementById('registerForm')) {
        document.getElementById('registerForm').style.display = 'none';
    }
    if (document.getElementById('forgotPasswordForm')) {
        document.getElementById('forgotPasswordForm').style.display = 'block';
    }
}

function logout() {
    console.log('logout called');
    if (typeof window.authSystem !== 'undefined') {
        window.authSystem.logout();
    } else {
        console.error('authSystem not initialized');
    }
}

// Initialize auth system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing auth system');
    window.authSystem = new AuthSystem();
    console.log('Auth system initialized:', window.authSystem);
});

// Fallback initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        window.authSystem = new AuthSystem();
    });
} else {
    window.authSystem = new AuthSystem();
}

// Remove duplicate fallback functions - the class methods handle this properly
