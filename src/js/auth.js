/**
 * ============================================
 * 🔐 Auth Module - Personal Finance Dashboard
 * ============================================
 * Gerenciamento de autenticação
 */

const Auth = {
    // ==========================================
    // 📝 CADASTRO
    // ==========================================

    /**
     * Valida formato do email
     * @param {string} email
     * @returns {boolean}
     */
    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    /**
     * Registra um novo usuário
     * @param {Object} data - Dados do cadastro
     * @returns {Object} Resultado
     */
    async register(data) {
        try {
            const { name, email, password, provider = 'local', photo } = data;

            // Validações
            if (!name || name.length < 2) return { success: false, error: 'Nome inválido' };
            if (!email || !this.isValidEmail(email)) return { success: false, error: 'Email inválido' };
            if (provider === 'local' && (!password || password.length < 6)) return { success: false, error: 'Senha curta' };

            // Chamada à API
            const response = await fetch('http://127.0.0.1:3000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, photo })
            });

            const result = await response.json();

            if (!response.ok) {
                return { success: false, error: result.error || 'Erro ao cadastrar' };
            }

            // NÃO faz login automático (pois precisa confirmar email)
            return { success: true, message: result.message };

        } catch (error) {
            console.error('Register Error:', error);
            return { success: false, error: 'Erro de conexão: ' + error.message };
        }
    },

    // ==========================================
    // 🔑 LOGIN
    // ==========================================

    async login(email, password) {
        try {
            // Chamada à API
            const response = await fetch('http://127.0.0.1:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error || 'Erro ao fazer login' };
            }

            // Cria sessão
            Storage.setSession(data.user);
            localStorage.setItem('auth_token', data.token);

            return { success: true, user: data.user };
        } catch (error) {
            console.error('Login Error:', error);
            return { success: false, error: 'Erro de conexão: ' + error.message };
        }
    },

    /**
     * Login com Google (simulado no MVP)
     * @returns {Object} Resultado
     */
    // ==========================================
    // 🌐 GOOGLE AUTH (REAL)
    // ==========================================

    /**
     * Inicializa a autenticação do Google
     */
    initGoogleAuth() {
        // ⚠️ IMPORTANTE: Substitua pelo seu Client ID real do Google Cloud Console
        const GOOGLE_CLIENT_ID = "419511179273-th6mc70ba124kgureja0d83usrth97pi.apps.googleusercontent.com"; // <--- COLOQUE SEU CLIENT ID AQUI

        if (typeof google === 'undefined') {
            // Aguarda a biblioteca carregar se ainda não estiver pronta
            setTimeout(() => this.initGoogleAuth(), 100);
            return;
        }

        try {
            google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: this.handleGoogleCallback.bind(this)
            });

            // Renderiza botão de Login (se existir o container)
            const loginContainer = document.getElementById('googleLoginBtnWrapper');
            if (loginContainer) {
                google.accounts.id.renderButton(
                    loginContainer,
                    { theme: "outline", size: "large", width: "100%", text: "sign_in_with", logo_alignment: "left" }
                );
            }

            // Renderiza botão de Cadastro (se existir o container)
            const signupContainer = document.getElementById('googleSignupBtnWrapper');
            if (signupContainer) {
                google.accounts.id.renderButton(
                    signupContainer,
                    { theme: "outline", size: "large", width: "100%", text: "signup_with", logo_alignment: "left" }
                );
            }
        } catch (e) {
            console.error("Erro ao inicializar Google Auth:", e);
        }
    },

    /**
     * Callback chamado pelo Google após login com sucesso
     * @param {Object} response - Resposta do Google contendo o JWT (credential)
     */
    async handleGoogleCallback(response) {
        try {
            // Envia o token para validação no backend
            const apiResponse = await fetch('http://127.0.0.1:3000/api/auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: response.credential })
            });

            const data = await apiResponse.json();

            if (!apiResponse.ok) {
                throw new Error(data.error || 'Erro na autenticação com Google');
            }

            // Sucesso: Salva sessão e redireciona
            Storage.setSession(data.user);
            localStorage.setItem('auth_token', data.token);
            window.location.href = 'index.html';

        } catch (error) {
            console.error(error);
            alert('Falha no login com Google: ' + error.message);
        }
    },
    /**
     * Faz logout do usuário
     */
    logout() {
        Storage.clearSession();

        // Tenta deslogar do Google
        if (window.google && google.accounts && google.accounts.id) {
            try {
                google.accounts.id.disableAutoSelect();
                const token = localStorage.getItem('auth_token'); // Apenas exemplo, google usa hint
                // Não temos o email aqui fácil pra revoke, mas disableAutoSelect ajuda
            } catch (e) {
                console.warn('Erro ao deslogar Google:', e);
            }
        }

        localStorage.removeItem('auth_token');
        window.location.href = 'login.html';
    },

    /**
     * Retorna usuário atual da sessão
     * @returns {Object|null}
     */
    getCurrentUser() {
        return Storage.getSession();
    },

    /**
     * Gera iniciais do nome
     * @param {string} name 
     * @returns {string}
     */
    getInitials(name) {
        if (!name) return 'U';
        const parts = name.trim().split(' ');
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    },

    /**
     * Verifica se está autenticado e redireciona se não
     * @returns {boolean}
     */
    requireAuth() {
        if (!Storage.isAuthenticated()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    },

    /**
     * Redireciona para dashboard se já estiver logado
     */
    redirectIfAuthenticated() {
        if (Storage.isAuthenticated()) {
            window.location.href = 'index.html';
            return true;
        }
        return false;
    },

    /**
     * Altera a senha do usuário
     * @param {string} currentPassword - Senha atual
     * @param {string} newPassword - Nova senha
     * @returns {Object} Resultado
     */
    async changePassword(currentPassword, newPassword) {
        try {
            const user = this.getCurrentUser();
            if (!user) throw new Error('Usuário não logado');

            // 1. Tenta atualizar via API (assumindo endpoint de profile ou password)
            const response = await fetch('http://127.0.0.1:3000/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    currentPassword,
                    newPassword
                })
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error || 'Erro ao alterar senha no servidor' };
            }

            return { success: true, message: 'Senha alterada com sucesso' };

        } catch (error) {
            console.error('Change Password Error:', error);
            return { success: false, error: 'Erro de conexão ou serviço indisponível.' };
        }
    }
};

// Exporta para uso global
window.Auth = Auth;

// ==========================================
// 📄 INICIALIZAÇÃO DAS PÁGINAS
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // Páginas que não precisam de auth
    const publicPages = ['login.html', 'cadastro.html', 'recuperar-senha.html'];

    // 1. Tenta inicializar formulários de autenticação (se existirem na página)
    initAuthPages();

    // 2. Redirecionamento e Proteção
    if (publicPages.includes(currentPage)) {
        Auth.redirectIfAuthenticated();
    } else {
        if (Auth.requireAuth()) {
            initProtectedPages();
        }
    }

    // 2. Inicializa Google Auth em paralelo
    Auth.initGoogleAuth();

    // 3. Sincroniza dados do servidor (pode demorar, mas UI já está reativa)
    try {
        await Storage.init();
        window.dispatchEvent(new Event('storage:synced'));
    } catch (e) {
        console.warn('Backend offline ou erro de sync:', e);
    }
});

/**
 * Inicializa páginas de autenticação (login/cadastro)
 */
function initAuthPages() {
    // Formulário de Login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Formulário de Cadastro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

/**
 * Inicializa páginas protegidas
 */
function initProtectedPages() {
    const user = Auth.getCurrentUser();

    if (user) {
        // Atualiza elementos com dados do usuário
        const userNameEl = document.getElementById('userName');
        const userInitialsEl = document.getElementById('userInitials');
        const userAvatarEl = document.getElementById('userAvatar');

        if (userNameEl) userNameEl.textContent = user.name;
        if (userInitialsEl) userInitialsEl.textContent = Auth.getInitials(user.name);

        if (userAvatarEl && user.photo) {
            userAvatarEl.innerHTML = `<img src="${user.photo}" alt="${user.name}">`;
        }
    }

    // Botão de logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            Auth.logout();
        });
    }
}

/**
 * Handler do formulário de login
 * @param {Event} e - Evento do form
 */
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    const errorMsg = document.getElementById('loginErrorMessage');
    const submitBtn = document.getElementById('loginBtn');

    // Desabilita botão
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading-spinner" style="width:20px;height:20px;"></span> Entrando...';

    // Simula delay de rede (agora é real via async)

    // Mostra loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading-spinner"></span> Entrando...';

    try {
        const result = await Auth.login(email, password);

        if (result.success) {
            errorDiv.classList.add('d-none');
            // Redireciona
            window.location.href = 'index.html';
        } else {
            errorDiv.classList.remove('d-none');
            errorMsg.textContent = result.error;
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Entrar</span><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
        }
    } catch (e) {
        errorDiv.classList.remove('d-none');
        errorMsg.textContent = 'Erro inesperado';
        console.error(e);
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Entrar</span><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    }
}

/**
 * Handler do formulário de cadastro
 * @param {Event} e - Evento do form
 */
async function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;

    const errorDiv = document.getElementById('registerError');
    const errorMsg = document.getElementById('registerErrorMessage');
    const successDiv = document.getElementById('registerSuccess');
    const submitBtn = document.getElementById('registerBtn');

    // Validações
    if (password !== confirmPassword) {
        errorDiv.classList.remove('d-none');
        errorMsg.textContent = 'As senhas não coincidem';
        return;
    }

    if (!terms) {
        errorDiv.classList.remove('d-none');
        errorMsg.textContent = 'Você deve aceitar os termos de uso';
        return;
    }

    // Desabilita botão
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading-spinner" style="width:20px;height:20px;"></span> Criando conta...';

    // Simula delay de rede
    // Simula delay de rede e chama API
    try {
        const result = await Auth.register({ name, email, password });

        if (result.success) {
            errorDiv.classList.add('d-none');
            successDiv.classList.remove('d-none');

            // NÃO redireciona para index.html imediatamente
            // Mostra apenas a mensagem de sucesso (que já orienta a checar o email)
        } else {
            errorDiv.classList.remove('d-none');
            errorMsg.textContent = result.error;
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Criar minha conta</span><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>';
        }
    } catch (e) {
        console.error(e);
        errorDiv.classList.remove('d-none');
        errorMsg.textContent = 'Erro inesperado';
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Criar minha conta</span>';
    }
}

