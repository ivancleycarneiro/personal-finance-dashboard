/**
 * ============================================
 * 💾 Storage Manager - Personal Finance Dashboard
 * ============================================
 * Gerenciamento de dados com Local Storage
 */

const Storage = {
    // Prefixo para evitar conflitos
    PREFIX: 'pf_',

    // ==========================================
    // 🔐 USUÁRIOS
    // ==========================================

    /**
     * Salva um novo usuário
     * @param {Object} user - Dados do usuário
     * @returns {Object} Usuário salvo
     */
    saveUser(user) {
        const users = this.getUsers();

        // Verifica se email já existe
        if (users.find(u => u.email === user.email)) {
            throw new Error('Email já cadastrado');
        }

        // Gera ID único
        user.id = this.generateId();
        user.createdAt = new Date().toISOString();
        user.lastAccess = new Date().toISOString();

        users.push(user);
        localStorage.setItem(this.PREFIX + 'users', JSON.stringify(users));

        return user;
    },

    /**
     * Retorna todos os usuários
     * @returns {Array} Lista de usuários
     */
    getUsers() {
        const data = localStorage.getItem(this.PREFIX + 'users');
        return data ? JSON.parse(data) : [];
    },

    /**
     * Busca usuário por email
     * @param {string} email - Email do usuário
     * @returns {Object|null} Usuário encontrado ou null
     */
    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email) || null;
    },

    /**
     * Atualiza dados do usuário
     * @param {string} userId - ID do usuário
     * @param {Object} updates - Dados para atualizar
     */
    updateUser(userId, updates) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);

        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            localStorage.setItem(this.PREFIX + 'users', JSON.stringify(users));
        }
    },

    // ==========================================
    // 🔑 SESSÃO
    // ==========================================

    /**
     * Salva sessão do usuário logado
     * @param {Object} user - Usuário logado
     */
    setSession(user) {
        const session = {
            userId: user.id,
            name: user.name,
            email: user.email,
            photo: user.photo || null,
            loginAt: new Date().toISOString()
        };
        localStorage.setItem(this.PREFIX + 'session', JSON.stringify(session));
    },

    /**
     * Retorna sessão atual
     * @returns {Object|null} Sessão ou null
     */
    getSession() {
        const data = localStorage.getItem(this.PREFIX + 'session');
        return data ? JSON.parse(data) : null;
    },

    /**
     * Limpa a sessão (logout)
     */
    clearSession() {
        localStorage.removeItem(this.PREFIX + 'session');
    },

    /**
     * Verifica se há usuário logado
     * @returns {boolean}
     */
    isAuthenticated() {
        return this.getSession() !== null;
    },

    // URL da API
    API_URL: 'http://localhost:3000/api',

    /**
     * Inicializa e sincroniza dados
     */
    async init() {
        const session = this.getSession();
        if (session) {
            try {
                // Sincroniza Contas
                const accRes = await fetch(`${this.API_URL}/accounts?userId=${session.userId || session.user?.id}`);
                if (accRes.ok) {
                    const accounts = await accRes.json();
                    localStorage.setItem(this.PREFIX + 'accounts', JSON.stringify(accounts));
                    // Dispara evento específico ou genérico para atualizar UI imediatamente
                    window.dispatchEvent(new Event('storage:synced'));
                }

                // Sincroniza Transações
                const res = await fetch(`${this.API_URL}/transactions?userId=${session.userId || session.user?.id}`);
                if (res.ok) {
                    const transactions = await res.json();
                    localStorage.setItem(this.PREFIX + 'transactions', JSON.stringify(transactions));
                    console.log('Dados sincronizados com sucesso');
                    window.dispatchEvent(new Event('storage:synced'));
                }
            } catch (err) {
                console.error('Erro ao sincronizar dados:', err);
            }
        }
    },

    // ==========================================
    // 💰 TRANSAÇÕES
    // ==========================================

    /**
     * Salva uma nova transação
     * @param {Object} transaction - Dados da transação
     * @returns {Object} Transação salva
     */
    async saveTransaction(transaction) {
        const session = this.getSession();
        if (!session) throw new Error('Usuário não autenticado');

        // Preparar payload para API
        // Certifica de ter user_id (API espera userId, mas DB usa user_id, meu back espera userId no body)
        const payload = {
            ...transaction,
            userId: session.userId || session.user?.id
        };

        try {
            // Tenta salvar no servidor
            const res = await fetch(`${this.API_URL}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                // Se salvou no servidor, usa o ID gerado pelo servidor
                const savedTransaction = await res.json();

                // Atualiza localmente
                const transactions = this.getTransactions();
                transactions.push(savedTransaction);
                // Ordena
                transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
                localStorage.setItem(this.PREFIX + 'transactions', JSON.stringify(transactions));

                return savedTransaction;
            } else {
                throw new Error('Erro ao salvar no servidor');
            }
        } catch (err) {
            console.error('Offline mode fallback:', err);
            // Fallback: Salva localmente com ID temporário
            transaction.id = transaction.id || this.generateId();
            transaction.userId = session.userId || session.user?.id;
            transaction.createdAt = new Date().toISOString();

            const transactions = this.getTransactions();
            transactions.push(transaction);
            transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
            localStorage.setItem(this.PREFIX + 'transactions', JSON.stringify(transactions));
            return transaction;
        }
    },

    /**
     * Retorna transações do usuário logado (Lê do Cache Local para velocidade)
     * @param {Object} filters - Filtros opcionais
     * @returns {Array} Lista de transações
     */
    getTransactions(filters = {}) {
        const session = this.getSession();
        if (!session) return [];

        const data = localStorage.getItem(this.PREFIX + 'transactions');
        let transactions = data ? JSON.parse(data) : [];

        // Filtra por usuário (suporta id numérico do PG ou string do LS antigo)
        const currentUserId = session.userId || session.user?.id;
        transactions = transactions.filter(t => t.userId == currentUserId || t.user_id == currentUserId);

        // Aplica filtros
        if (filters.type) {
            transactions = transactions.filter(t => t.type === filters.type);
        }

        if (filters.category) {
            transactions = transactions.filter(t => t.category === filters.category);
        }

        if (filters.status) {
            transactions = transactions.filter(t => t.status === filters.status);
        }

        if (filters.account) {
            transactions = transactions.filter(t =>
                t.accountId == filters.account ||
                t.sourceAccountId == filters.account ||
                t.destinationAccountId == filters.account ||
                t.account_id == filters.account // Compatibilidade com DB
            );
        }

        if (filters.month && filters.year) {
            transactions = transactions.filter(t => {
                const date = new Date(t.date);
                // Ajuste de fuso horário simples para garantir dia correto
                const userTimezoneOffset = date.getTimezoneOffset() * 60000;
                const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
                return (adjustedDate.getMonth() + 1) === filters.month && adjustedDate.getFullYear() === filters.year;
            });
        }

        // Ordena por data (mais recente primeiro)
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        return transactions;
    },

    /**
     * Busca transação por ID
     * @param {string} id - ID da transação
     * @returns {Object|null}
     */
    getTransactionById(id) {
        const transactions = this.getTransactions();
        return transactions.find(t => t.id == id) || null;
    },

    /**
     * Atualiza uma transação
     * @param {string} id - ID da transação
     * @param {Object} updates - Dados para atualizar
     */
    async updateTransaction(id, updates) {
        const session = this.getSession();
        if (!session) return;

        try {
            const res = await fetch(`${this.API_URL}/transactions/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });

            if (!res.ok) throw new Error('Falha ao atualizar API');
        } catch (e) {
            console.error(e);
        }

        // Atualiza Local (Optimistic)
        const data = localStorage.getItem(this.PREFIX + 'transactions');
        let transactions = data ? JSON.parse(data) : [];

        const currentUserId = session.userId || session.user?.id;
        const index = transactions.findIndex(t => t.id == id && (t.userId == currentUserId || t.user_id == currentUserId));

        if (index !== -1) {
            transactions[index] = { ...transactions[index], ...updates, updatedAt: new Date().toISOString() };
            localStorage.setItem(this.PREFIX + 'transactions', JSON.stringify(transactions));
        }
    },

    /**
     * Exclui uma transação
     * @param {string} id - ID da transação
     */
    async deleteTransaction(id) {
        const session = this.getSession();
        if (!session) return;

        try {
            await fetch(`${this.API_URL}/transactions/${id}`, { method: 'DELETE' });
        } catch (e) {
            console.error(e);
        }

        // Remove Local (Optimistic)
        const data = localStorage.getItem(this.PREFIX + 'transactions');
        let transactions = data ? JSON.parse(data) : [];

        const currentUserId = session.userId || session.user?.id;
        transactions = transactions.filter(t => !(t.id == id && (t.userId == currentUserId || t.user_id == currentUserId)));
        localStorage.setItem(this.PREFIX + 'transactions', JSON.stringify(transactions));
    },

    // ==========================================
    // 🏷️ CATEGORIAS
    // ==========================================

    /**
     * Retorna categorias padrão
     * @returns {Array} Lista de categorias
     */
    getCategories() {
        return [
            {
                id: 'alimentacao',
                name: 'Alimentação',
                icon: '🍔',
                color: '#F97316',
                type: 'expense',
                subcategories: ['Restaurante', 'Supermercado', 'Delivery']
            },
            {
                id: 'transporte',
                name: 'Transporte',
                icon: '🚗',
                color: '#8B5CF6',
                type: 'expense',
                subcategories: ['Impostos', 'Combustível', 'Uber', 'Manutenção']
            },
            {
                id: 'moradia',
                name: 'Moradia',
                icon: '🏠',
                color: '#EC4899',
                type: 'expense',
                subcategories: ['Parcela', 'Condomínio', 'Contas Fixas', 'Taxas e Impostos']
            },
            {
                id: 'saude',
                name: 'Saúde',
                icon: '💊',
                color: '#14B8A6',
                type: 'expense',
                subcategories: ['Farmácia', 'Plano de Saúde', 'Consultas']
            },
            {
                id: 'lazer',
                name: 'Lazer',
                icon: '🎮',
                color: '#F43F5E',
                type: 'expense',
                subcategories: ['Streaming', 'Jogos', 'Viagens']
            },
            {
                id: 'educacao',
                name: 'Educação',
                icon: '📚',
                color: '#6366F1',
                type: 'expense',
                subcategories: ['Cursos', 'Livros', 'Material']
            },
            {
                id: 'vestuario',
                name: 'Vestuário',
                icon: '👕',
                color: '#A855F7',
                type: 'expense',
                subcategories: []
            },
            {
                id: 'financeiro',
                name: 'Financeiro',
                icon: '💳',
                color: '#22C55E',
                type: 'expense',
                subcategories: ['Taxas', 'Juros', 'Investimentos']
            },
            {
                id: 'outros',
                name: 'Outros',
                icon: '📦',
                color: '#6B7280',
                type: 'expense',
                subcategories: []
            },
            {
                id: 'salario',
                name: 'Salário',
                icon: '💵',
                color: '#10B981',
                type: 'income',
                subcategories: []
            },
            {
                id: 'freelance',
                name: 'Freelance',
                icon: '💼',
                color: '#3B82F6',
                type: 'income',
                subcategories: []
            },
            {
                id: 'investimentos',
                name: 'Investimentos',
                icon: '📈',
                color: '#8B5CF6',
                type: 'income',
                subcategories: []
            },
            {
                id: 'outros_receitas',
                name: 'Outras Receitas',
                icon: '💰',
                color: '#14B8A6',
                type: 'income',
                subcategories: []
            }
        ];
    },

    /**
     * Busca categoria por ID
     * @param {string} id - ID da categoria
     * @returns {Object|null}
     */
    getCategoryById(id) {
        return this.getCategories().find(c => c.id === id) || null;
    },

    // ==========================================
    // 🎯 METAS
    // ==========================================

    /**
     * Salva uma nova meta
     * @param {Object} goal - Dados da meta
     * @returns {Object} Meta salva
     */
    saveGoal(goal) {
        const session = this.getSession();
        if (!session) throw new Error('Usuário não autenticado');

        const goals = this.getGoals();

        goal.id = this.generateId();
        goal.userId = session.userId;
        goal.currentValue = 0;
        goal.status = 'active';
        goal.createdAt = new Date().toISOString();

        goals.push(goal);
        localStorage.setItem(this.PREFIX + 'goals', JSON.stringify(goals));

        return goal;
    },

    /**
     * Retorna metas do usuário logado
     * @returns {Array} Lista de metas
     */
    getGoals() {
        const session = this.getSession();
        if (!session) return [];

        const data = localStorage.getItem(this.PREFIX + 'goals');
        let goals = data ? JSON.parse(data) : [];

        return goals.filter(g => g.userId === session.userId);
    },

    /**
     * Atualiza uma meta
     * @param {string} id - ID da meta
     * @param {Object} updates - Dados para atualizar
     */
    updateGoal(id, updates) {
        const session = this.getSession();
        if (!session) return;

        const data = localStorage.getItem(this.PREFIX + 'goals');
        let goals = data ? JSON.parse(data) : [];

        const index = goals.findIndex(g => g.id === id && g.userId === session.userId);

        if (index !== -1) {
            goals[index] = { ...goals[index], ...updates };
            localStorage.setItem(this.PREFIX + 'goals', JSON.stringify(goals));
        }
    },

    /**
     * Exclui uma meta
     * @param {string} id - ID da meta
     */
    deleteGoal(id) {
        const session = this.getSession();
        if (!session) return;

        const data = localStorage.getItem(this.PREFIX + 'goals');
        let goals = data ? JSON.parse(data) : [];

        goals = goals.filter(g => !(g.id === id && g.userId === session.userId));
        localStorage.setItem(this.PREFIX + 'goals', JSON.stringify(goals));
    },

    /**
     * Busca meta por ID
     * @param {string} id - ID da meta
     * @returns {Object|null} Meta encontrada ou null
     */
    getGoalById(id) {
        const goals = this.getGoals();
        return goals.find(g => g.id === id) || null;
    },

    /**
     * Adiciona depósito a uma meta
     * @param {string} goalId - ID da meta
     * @param {number} amount - Valor do depósito
     * @returns {Object} Meta atualizada
     */
    addGoalDeposit(goalId, amount) {
        const session = this.getSession();
        if (!session) throw new Error('Usuário não autenticado');

        const data = localStorage.getItem(this.PREFIX + 'goals');
        let goals = data ? JSON.parse(data) : [];

        const index = goals.findIndex(g => g.id === goalId && g.userId === session.userId);

        if (index === -1) throw new Error('Meta não encontrada');

        const goal = goals[index];
        goal.currentValue = (parseFloat(goal.currentValue) || 0) + parseFloat(amount);

        // Registra histórico de depósitos
        if (!goal.deposits) goal.deposits = [];
        goal.deposits.push({
            amount: parseFloat(amount),
            date: new Date().toISOString()
        });

        // Verifica se atingiu a meta
        if (goal.currentValue >= goal.targetValue) {
            goal.status = 'completed';
            goal.completedAt = new Date().toISOString();
        }

        goals[index] = goal;
        localStorage.setItem(this.PREFIX + 'goals', JSON.stringify(goals));

        return goal;
    },

    // ==========================================
    // 💳 CONTAS E CARTEIRAS
    // ==========================================

    /**
     * Salva uma nova conta
     * @param {Object} account - Dados da conta
     * @returns {Object} Conta salva
     */
    saveAccount(account) {
        const session = this.getSession();
        if (!session) throw new Error('Usuário não autenticado');

        const accounts = this.getAccounts();

        account.id = this.generateId();
        account.userId = session.userId;
        account.type = account.type || 'checking'; // checking, savings, wallet, investment
        account.currentBalance = parseFloat(account.initialBalance || 0);
        account.createdAt = new Date().toISOString();

        // Ícones e cores padrão baseados no tipo
        if (!account.icon) {
            const types = {
                checking: { icon: '🏦', color: '#3B82F6' },
                savings: { icon: '🐷', color: '#10B981' },
                wallet: { icon: '💵', color: '#F59E0B' },
                investment: { icon: '📈', color: '#8B5CF6' }
            };
            const defaultType = types[account.type] || types.checking;
            account.icon = defaultType.icon;
            account.color = account.color || defaultType.color;
        }

        // Tenta salvar no backend
        fetch(`${this.API_URL}/accounts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(account)
        }).then(res => {
            if (res.ok) console.log('Conta salva no servidor');
            else console.error('Erro ao salvar conta no servidor');
        }).catch(err => console.error('Erro de conexão ao salvar conta:', err));

        accounts.push(account);
        localStorage.setItem(this.PREFIX + 'accounts', JSON.stringify(accounts));

        return account;
    },

    /**
     * Retorna contas do usuário
     * @returns {Array} Lista de contas
     */
    getAccounts() {
        const session = this.getSession();
        if (!session) return [];

        const data = localStorage.getItem(this.PREFIX + 'accounts');
        let accounts = data ? JSON.parse(data) : [];

        // Filtra por usuário e ordena por nome
        return accounts
            .filter(a => a.userId == session.userId)
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    /**
     * Busca conta por ID
     * @param {string} id - ID da conta
     * @returns {Object|null} Conta encontrada
     */
    getAccountById(id) {
        const accounts = this.getAccounts();
        return accounts.find(a => a.id === id) || null;
    },

    /**
     * Atualiza dados de uma conta
     * @param {string} id - ID da conta
     * @param {Object} updates - Dados para atualizar
     */
    updateAccount(id, updates) {
        const session = this.getSession();
        if (!session) return;

        const data = localStorage.getItem(this.PREFIX + 'accounts');
        let accounts = data ? JSON.parse(data) : [];

        const index = accounts.findIndex(a => a.id === id && a.userId === session.userId);

        if (index !== -1) {
            accounts[index] = { ...accounts[index], ...updates };
            localStorage.setItem(this.PREFIX + 'accounts', JSON.stringify(accounts));
        }
    },

    /**
     * Atualiza saldo da conta (delta pode ser positivo ou negativo)
     * @param {string} id - ID da conta
     * @param {number} delta - Valor a adicionar/subtrair
     */
    updateAccountBalance(id, delta) {
        const account = this.getAccountById(id);
        if (account) {
            const newBalance = (parseFloat(account.currentBalance) || 0) + delta;
            this.updateAccount(id, { currentBalance: newBalance });
        }
    },

    /**
     * Exclui uma conta
     * @param {string} id - ID da conta
     */
    deleteAccount(id) {
        const session = this.getSession();
        if (!session) return;

        // Verifica transações associadas (opcional: impedir exclusão)
        // Por enquanto apenas remove

        const data = localStorage.getItem(this.PREFIX + 'accounts');
        let accounts = data ? JSON.parse(data) : [];

        accounts = accounts.filter(a => !(a.id === id && a.userId === session.userId));
        localStorage.setItem(this.PREFIX + 'accounts', JSON.stringify(accounts));
    },

    /**
     * Recalcula saldo das contas com base nas transações
     * (Será útil quando implementarmos vínculo de transação com conta)
     */
    recalculateAccountBalances() {
        // Implementar na Sprint 3
    },

    // ==========================================
    // 📊 ESTATÍSTICAS
    // ==========================================

    /**
     * Calcula resumo financeiro do mês
     * @param {number} month - Mês (1-12)
     * @param {number} year - Ano
     * @returns {Object} Resumo
     */
    getMonthSummary(month, year) {
        const transactions = this.getTransactions({ month, year });

        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + (parseFloat(t.value) || 0), 0);

        const expenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + (parseFloat(t.value) || 0), 0);

        const incomeCount = transactions.filter(t => t.type === 'income').length;
        const expenseCount = transactions.filter(t => t.type === 'expense').length;

        return {
            income,
            expense: expenses,
            balance: income - expenses,
            incomeCount,
            expenseCount,
            totalTransactions: transactions.length
        };
    },

    /**
     * Retorna gastos por categoria do mês
     * @param {number} month - Mês (1-12)
     * @param {number} year - Ano
     * @returns {Array} Gastos por categoria
     */
    getExpensesByCategory(month, year) {
        const transactions = this.getTransactions({ month, year, type: 'expense' });
        const categories = this.getCategories().filter(c => c.type === 'expense');

        return categories.map(cat => {
            const total = transactions
                .filter(t => t.category === cat.id)
                .reduce((sum, t) => sum + parseFloat(t.value), 0);

            return {
                ...cat,
                total,
                percentage: 0 // Será calculado posteriormente
            };
        }).filter(c => c.total > 0);
    },

    /**
     * Retorna contas atrasadas
     * @returns {Array} Lista de contas atrasadas
     */
    getOverdueBills() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const transactions = this.getTransactions({ type: 'expense', status: 'pending' });

        return transactions.filter(t => {
            if (!t.dueDate) return false;
            const dueDate = new Date(t.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            return dueDate < today;
        }).map(t => {
            const dueDate = new Date(t.dueDate);
            const diffTime = today - dueDate;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return { ...t, daysOverdue: diffDays };
        });
    },

    /**
     * Retorna próxima conta a vencer
     * @returns {Object|null}
     */
    getNextDueBill() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const transactions = this.getTransactions({ type: 'expense', status: 'pending' });

        const upcoming = transactions.filter(t => {
            if (!t.dueDate) return false;
            const dueDate = new Date(t.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            return dueDate >= today;
        }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

        if (upcoming.length === 0) return null;

        const next = upcoming[0];
        const dueDate = new Date(next.dueDate);
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return { ...next, daysUntilDue: diffDays };
    },

    // ==========================================
    // 📈 DADOS HISTÓRICOS (Sprint 2)
    // ==========================================

    /**
     * Retorna dados históricos para gráficos
     * @param {number} monthsLimit - Quantidade de meses (padrão 6)
     * @returns {Object} Dados para gráficos
     */
    getHistoryData(monthsLimit = 6) {
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        // Gera array dos últimos N meses
        const monthlyData = [];
        const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

        for (let i = 0; i < monthsLimit; i++) {
            let month = currentMonth - i;
            let year = currentYear;

            // Ajusta para anos anteriores
            while (month <= 0) {
                month += 12;
                year -= 1;
            }

            const summary = this.getMonthSummary(month, year);
            const shortYear = year.toString().slice(-2);

            monthlyData.push({
                month,
                year,
                label: `${monthNames[month - 1]}/${shortYear}`,
                income: summary.income,
                expenses: summary.expense,
                balance: summary.balance
            });
        }

        // Inverte para ordem cronológica (mais antigo primeiro)
        monthlyData.reverse();

        // Dados diários do mês atual
        const dailyData = this.getDailyBalance(currentMonth, currentYear);

        // Calcula metadados
        const totalIncome = monthlyData.reduce((sum, m) => sum + m.income, 0);
        const totalExpenses = monthlyData.reduce((sum, m) => sum + m.expenses, 0);
        const averageMonthlyBalance = monthlyData.length > 0
            ? monthlyData.reduce((sum, m) => sum + m.balance, 0) / monthlyData.length
            : 0;

        return {
            monthly: monthlyData,
            daily: dailyData,
            meta: {
                currentMonth,
                currentYear,
                monthsAnalyzed: monthsLimit,
                totalIncome,
                totalExpenses,
                averageMonthlyBalance
            }
        };
    },

    /**
     * Retorna evolução diária do saldo no mês
     * @param {number} month - Mês (1-12)
     * @param {number} year - Ano
     * @returns {Array} Dados diários
     */
    getDailyBalance(month, year) {
        const transactions = this.getTransactions({ month, year });

        // Agrupa transações por dia
        const dailyMap = {};

        transactions.forEach(t => {
            const dateKey = t.date; // Formato: YYYY-MM-DD
            if (!dailyMap[dateKey]) {
                dailyMap[dateKey] = { income: 0, expenses: 0 };
            }

            if (t.type === 'income') {
                dailyMap[dateKey].income += parseFloat(t.value);
            } else {
                dailyMap[dateKey].expenses += parseFloat(t.value);
            }
        });

        // Gera array de dias do mês (do dia 1 até hoje ou fim do mês)
        const now = new Date();
        const isCurrentMonth = month === (now.getMonth() + 1) && year === now.getFullYear();
        const lastDay = isCurrentMonth
            ? now.getDate()
            : new Date(year, month, 0).getDate(); // Último dia do mês

        const dailyData = [];
        let accumulatedBalance = 0;

        for (let day = 1; day <= lastDay; day++) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayData = dailyMap[dateStr] || { income: 0, expenses: 0 };
            const dayBalance = dayData.income - dayData.expenses;
            accumulatedBalance += dayBalance;

            dailyData.push({
                date: dateStr,
                day,
                label: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`,
                income: dayData.income,
                expenses: dayData.expenses,
                dayBalance,
                accumulatedBalance
            });
        }

        return dailyData;
    },

    // ==========================================
    // 💰 ORÇAMENTOS (Budgets)
    // ==========================================

    /**
     * Salva ou atualiza um orçamento
     * @param {Object} budget - Dados do orçamento
     */
    saveBudget(budget) {
        const session = this.getSession();
        if (!session) return;

        const data = localStorage.getItem(this.PREFIX + 'budgets');
        let budgets = data ? JSON.parse(data) : [];

        const index = budgets.findIndex(b =>
            b.userId === session.userId &&
            b.categoryId === budget.categoryId &&
            b.month === parseInt(budget.month) &&
            b.year === parseInt(budget.year)
        );

        if (index !== -1) {
            budgets[index] = { ...budgets[index], amount: parseFloat(budget.amount) };
        } else {
            budget.id = this.generateId();
            budget.userId = session.userId;
            budget.amount = parseFloat(budget.amount);
            budget.month = parseInt(budget.month);
            budget.year = parseInt(budget.year);
            budgets.push(budget);
        }

        localStorage.setItem(this.PREFIX + 'budgets', JSON.stringify(budgets));
    },

    /**
     * Retorna orçamentos de um período
     * @param {number} month 
     * @param {number} year 
     */
    getBudgets(month, year) {
        const session = this.getSession();
        if (!session) return [];

        const data = localStorage.getItem(this.PREFIX + 'budgets');
        const budgets = data ? JSON.parse(data) : [];

        return budgets.filter(b =>
            b.userId === session.userId &&
            b.month === parseInt(month) &&
            b.year === parseInt(year)
        );
    },

    // ==========================================
    // 🔧 UTILITÁRIOS
    // ==========================================

    /**
     * Gera ID único
     * @returns {string}
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Formata valor para moeda
     * @param {number} value - Valor
     * @returns {string}
     */
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    },

    /**
     * Formata data
     * @param {string} dateStr - Data em ISO
     * @returns {string}
     */
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat('pt-BR').format(date);
    },

    /**
     * Limpa todos os dados (usar com cuidado!)
     */
    clearAll() {
        const keys = Object.keys(localStorage).filter(k => k.startsWith(this.PREFIX));
        keys.forEach(k => localStorage.removeItem(k));
    }
};

// Exporta para uso global
window.Storage = Storage;
