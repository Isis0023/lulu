// Dashboard.js - Sistema de dashboard e gerenciamento de usuários
class DashboardSystem {
    constructor() {
        this.apiBase = 'api/usuarios.php';
        this.authApiBase = 'api/auth.php';
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkSession();
        this.bindEvents();
    }

    bindEvents() {
        // Edit profile form
        const editForm = document.getElementById('editProfileForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEditProfile();
            });
        }

        // Change password form
        const passwordForm = document.getElementById('changePasswordForm');
        if (passwordForm) {
            passwordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleChangePassword();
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

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.id === 'editProfileModal') {
                this.closeEditProfileModal();
            }
            if (e.target.id === 'changePasswordModal') {
                this.closeChangePasswordModal();
            }
            this.closeUserMenu();
        });
    }

    async checkSession() {
        try {
            // First try to get user from sessionStorage (set by auth.js)
            const storedUser = sessionStorage.getItem('user');
            if (storedUser) {
                this.currentUser = JSON.parse(storedUser);
                this.loadDashboard(this.currentUser);
                return;
            }

            // Fallback to API check
            const response = await fetch(`${this.authApiBase}?action=check_session`);
            const data = await response.json();

            if (data.logged_in) {
                this.currentUser = data.user;
                this.loadDashboard(data.user);
            } else {
                window.location.href = 'index.html';
            }
        } catch (error) {
            console.error('Erro ao verificar sessão:', error);
            window.location.href = 'index.html';
        }
    }

    loadDashboard(user) {
        const welcomeElement = document.getElementById('userWelcome');
        if (welcomeElement) welcomeElement.textContent = `Olá, ${user.nome}!`;

        if (user.tipo_usuario === 'admin') {
            const adminPanel = document.getElementById('adminPanel');
            const userDashboard = document.getElementById('userDashboard');
            if (adminPanel) adminPanel.classList.remove('hidden');
            if (userDashboard) userDashboard.classList.add('hidden');
            this.loadUsers();
        } else {
            const adminPanel = document.getElementById('adminPanel');
            const userDashboard = document.getElementById('userDashboard');
            if (adminPanel) adminPanel.classList.add('hidden');
            if (userDashboard) userDashboard.classList.remove('hidden');
        }
    }

    async loadUsers() {
        try {
            const response = await fetch(`${this.apiBase}?action=listar`);
            const data = await response.json();
            
            if (data.success) {
                this.renderUsersTable(data.usuarios);
            } else {
                this.showAlert(data.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao carregar usuários.', 'error');
        }
    }

    renderUsersTable(usuarios) {
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        usuarios.forEach(usuario => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">${usuario.nome}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">${usuario.email}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${usuario.tipo_usuario === 'admin' ? 'bg-purple-900/50 text-purple-300 border border-purple-500/30' : 'bg-blue-900/50 text-blue-300 border border-blue-500/30'}">
                        ${usuario.tipo_usuario === 'admin' ? 'Administrador' : 'Usuário'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${usuario.ativo ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/30' : 'bg-red-900/50 text-red-300 border border-red-500/30'}">
                        ${usuario.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">${new Date(usuario.data_cadastro).toLocaleDateString('pt-BR')}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="dashboardSystem.editUser(${usuario.id})" class="text-emerald-400 hover:text-emerald-300 mr-3 transition duration-200">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="dashboardSystem.changeUserPassword(${usuario.id})" class="text-blue-400 hover:text-blue-300 mr-3 transition duration-200">
                        <i class="fas fa-key"></i>
                    </button>
                    <button onclick="dashboardSystem.deleteUser(${usuario.id})" class="text-red-400 hover:text-red-300 transition duration-200">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    async editUser(userId) {
        try {
            const response = await fetch(`${this.apiBase}?action=buscar&id=${userId}`);
            const data = await response.json();
            
            if (data.success) {
                this.showEditProfileModal(data.usuario);
            } else {
                this.showAlert(data.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao carregar dados do usuário.', 'error');
        }
    }

    showEditProfileModal(user = null) {
        const modal = document.getElementById('editProfileModal');
        if (!modal) return;

        if (user) {
            const editUserId = document.getElementById('editUserId');
            const editNome = document.getElementById('editNome');
            const editEmail = document.getElementById('editEmail');
            const editTipoUsuario = document.getElementById('editTipoUsuario');
            const editAtivo = document.getElementById('editAtivo');

            if (editUserId) editUserId.value = user.id;
            if (editNome) editNome.value = user.nome;
            if (editEmail) editEmail.value = user.email;
            if (editTipoUsuario) editTipoUsuario.value = user.tipo_usuario;
            if (editAtivo) editAtivo.checked = user.ativo;

            // Show admin fields only for admins
            const tipoDiv = document.getElementById('editTipoUsuarioDiv');
            const ativoDiv = document.getElementById('editAtivoDiv');
            if (this.currentUser.tipo_usuario === 'admin') {
                if (tipoDiv) tipoDiv.classList.remove('hidden');
                if (ativoDiv) ativoDiv.classList.remove('hidden');
            } else {
                if (tipoDiv) tipoDiv.classList.add('hidden');
                if (ativoDiv) ativoDiv.classList.add('hidden');
            }
        } else {
            // Editing own profile
            const editUserId = document.getElementById('editUserId');
            const editNome = document.getElementById('editNome');
            const editEmail = document.getElementById('editEmail');
            const editTipoUsuario = document.getElementById('editTipoUsuario');
            const editAtivo = document.getElementById('editAtivo');

            if (editUserId) editUserId.value = this.currentUser.id;
            if (editNome) editNome.value = this.currentUser.nome;
            if (editEmail) editEmail.value = this.currentUser.email;
            if (editTipoUsuario) editTipoUsuario.value = this.currentUser.tipo_usuario;
            if (editAtivo) editAtivo.checked = true;

            const tipoDiv = document.getElementById('editTipoUsuarioDiv');
            const ativoDiv = document.getElementById('editAtivoDiv');
            if (tipoDiv) tipoDiv.classList.add('hidden');
            if (ativoDiv) ativoDiv.classList.add('hidden');
        }

        modal.classList.remove('hidden');
    }

    closeEditProfileModal() {
        const modal = document.getElementById('editProfileModal');
        if (modal) modal.classList.add('hidden');
    }

    async handleEditProfile() {
        const formData = new FormData(document.getElementById('editProfileForm'));
        const nome = formData.get('nome').trim();
        const email = formData.get('email').trim();

        // Basic validation
        if (nome.length < 2) {
            this.showAlert('Nome deve ter pelo menos 2 caracteres.', 'error');
            return;
        }

        const data = {
            id: formData.get('id'),
            nome: nome,
            email: email,
            tipo_usuario: formData.get('tipo_usuario'),
            ativo: formData.get('ativo') ? true : false
        };

        const btn = document.getElementById('saveProfileBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Salvando...';

        try {
            const response = await fetch(`${this.apiBase}?action=atualizar`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Perfil atualizado com sucesso!', 'success');
                this.closeEditProfileModal();
                if (this.currentUser.tipo_usuario === 'admin') {
                    this.loadUsers();
                }
            } else {
                this.showAlert(result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao atualizar perfil.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = 'Salvar';
        }
    }

    async changeUserPassword(userId) {
        const userIdField = document.getElementById('changePasswordUserId');
        const modal = document.getElementById('changePasswordModal');
        if (userIdField) userIdField.value = userId;
        if (modal) modal.classList.remove('hidden');
    }

    closeChangePasswordModal() {
        const modal = document.getElementById('changePasswordModal');
        const form = document.getElementById('changePasswordForm');
        if (modal) modal.classList.add('hidden');
        if (form) form.reset();
    }

    async handleChangePassword() {
        const formData = new FormData(document.getElementById('changePasswordForm'));
        const novaSenha = formData.get('nova_senha');
        const confirmarSenha = formData.get('confirmar_senha');

        if (novaSenha !== confirmarSenha) {
            this.showAlert('As senhas não coincidem.', 'error');
            return;
        }

        if (novaSenha.length < 6) {
            this.showAlert('A senha deve ter pelo menos 6 caracteres.', 'error');
            return;
        }

        const data = {
            id: formData.get('id'),
            nova_senha: novaSenha
        };

        const btn = document.getElementById('savePasswordBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Alterando...';

        try {
            const response = await fetch(`${this.apiBase}?action=atualizar_senha`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Senha alterada com sucesso!', 'success');
                this.closeChangePasswordModal();
            } else {
                this.showAlert(result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao alterar senha.', 'error');
        } finally {
            btn.disabled = false;
            btn.innerHTML = 'Alterar Senha';
        }
    }

    async deleteUser(userId) {
        if (!confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}?action=excluir&id=${userId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Usuário excluído com sucesso!', 'success');
                this.loadUsers();
            } else {
                this.showAlert(result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Erro ao excluir usuário.', 'error');
        }
    }

    toggleUserMenu() {
        const menu = document.getElementById('userMenu');
        if (menu) menu.classList.toggle('hidden');
    }

    closeUserMenu() {
        const menu = document.getElementById('userMenu');
        if (menu) menu.classList.add('hidden');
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
function showEditProfile() {
    dashboardSystem.showEditProfileModal();
}

function showChangePassword() {
    dashboardSystem.changeUserPassword(dashboardSystem.currentUser.id);
}

function showAddUserModal() {
    // This would open a modal to add new users
    // For now, redirect to registration
    this.showAlert('Para adicionar novos usuários, use a página de cadastro.', 'info');
    setTimeout(() => {
        window.open('index.html', '_blank');
    }, 2000);
}

function showStats() {
    dashboardSystem.showAlert('Funcionalidade em desenvolvimento. Em breve você poderá visualizar gráficos detalhados de receitas, despesas e análise de gastos por categoria.', 'info');
}

function logout() {
    fetch('api/auth.php?action=logout', { method: 'POST' })
        .then(() => {
            sessionStorage.removeItem('user'); // Clear stored user data
            window.location.href = 'index.html';
        })
        .catch(error => {
            console.error('Erro ao fazer logout:', error);
            sessionStorage.removeItem('user');
            window.location.href = 'index.html';
        });
}

// Initialize dashboard system
const dashboardSystem = new DashboardSystem();
