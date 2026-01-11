/**
 * ============================================
 * 📊 Dashboard Module - Personal Finance Dashboard
 * ============================================
 * Lógica do Dashboard (Sprint 2 - Gráficos Expandidos + Contas + Metas)
 */

const Dashboard = {
    // Configurações Globais dos Gráficos
    chartConfig: {
        fontFamily: "'Inter', sans-serif",
        colors: {
            primary: '#3B82F6',
            success: '#10B981',
            danger: '#EF4444',
            warning: '#F59E0B',
            muted: '#64748B',
            bgCard: '#1E293B',
            text: '#F8FAFC'
        }
    },

    // Instâncias dos Gráficos
    charts: {
        category: null,
        bar: null,
        line: null
    },

    /**
     * Inicializa o dashboard
     */
    init() {
        this.loadData();
        this.setupEventListeners();
        this.initCharts();

        // Atualiza dashboard após sincronização
        window.addEventListener('storage:synced', () => {
            console.log('🔄 Dashboard atualizado após sync');
            this.loadData();
        });
    },

    /**
     * Carrega dados e atualiza a UI
     */
    loadData() {
        const now = new Date();
        const monthSelector = document.getElementById('monthSelector');
        const monthInput = monthSelector ? monthSelector.value : null;

        let month, year;
        if (monthInput) {
            [year, month] = monthInput.split('-').map(Number);
        } else {
            month = now.getMonth() + 1;
            year = now.getFullYear();
        }

        // Resumo do mês (Receitas vs Despesas)
        const summary = Storage.getMonthSummary(month, year);
        this.updateSummaryCards(summary);

        // Contas (Saldos Reais)
        const accounts = Storage.getAccounts();
        this.updateAccounts(accounts);

        // Calcula saldo total das contas para o Health Card
        // Se tiver contas, usa a soma delas. Se não, usa o saldo do mês (fallback MVP)
        let totalBalance = summary.balance;
        if (accounts.length > 0) {
            totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
        }

        // Atualiza Health Card
        this.updateHealthCard(totalBalance);

        // Contas atrasadas e Próxima a vencer
        this.updateOverdueBills(Storage.getOverdueBills());
        this.updateNextBill(Storage.getNextDueBill());

        // Dados para gráficos
        const categoryData = Storage.getExpensesByCategory(month, year);
        const historyData = Storage.getHistoryData(6); // Últimos 6 meses

        // Atualiza Gráficos
        this.updateCategoryChart(categoryData);
        this.updateBarChart(historyData.monthly);
        this.updateLineChart(historyData.daily);

        // Últimas transações
        const transactions = Storage.getTransactions().filter(t => {
            const tDate = new Date(t.date);
            // Filtro opcional: mostrar apenas do mês atual ou todas as recentes?
            // Vamos mostrar as 5 últimas globais para dar contexto
            return true;
        }).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

        this.updateRecentTransactions(transactions);

        // Metas
        this.updateGoals(Storage.getGoals());
    },

    // ==========================================
    // 🃏 CARDS DE RESUMO
    // ==========================================

    updateSummaryCards(summary) {
        // Receitas
        document.getElementById('incomeValue').textContent = Storage.formatCurrency(summary.income);
        document.getElementById('incomeTransactions').textContent = `${summary.incomeCount} transações`;

        // Despesas
        document.getElementById('expenseValue').textContent = Storage.formatCurrency(summary.expense);
        document.getElementById('expenseTransactions').textContent = `${summary.expenseCount} transações`;
    },

    updateHealthCard(balance) {
        const card = document.getElementById('healthCard');
        const statusEl = document.getElementById('healthMessage');
        const messageEl = document.getElementById('healthDescription');
        const balanceEl = document.getElementById('balanceValue');

        if (!card || !statusEl || !messageEl || !balanceEl) return;

        balanceEl.textContent = Storage.formatCurrency(balance);

        // Lógica de Saúde Financeira
        // Remove classes anteriores
        card.classList.remove('positive', 'negative', 'warning');

        if (balance > 0) {
            card.classList.add('positive');
            statusEl.textContent = 'Sua saúde financeira está ÓTIMA!';
            messageEl.textContent = 'Você está com saldo positivo. Continue assim!';
        } else if (balance < 0) {
            card.classList.add('negative');
            statusEl.textContent = 'Cuidado! Você está no vermelho. 🔴';
            messageEl.textContent = 'Revise seus gastos e tente economizar.';
        } else {
            card.classList.add('neutral'); // ou warning
            statusEl.textContent = 'Atenção! Seu saldo está zerado. ⚠️';
            messageEl.textContent = 'Evite gastos desnecessários.';
        }
    },

    updateOverdueBills(bills) {
        const listEl = document.getElementById('overdueList');
        const countBadge = document.getElementById('overdueCount');

        if (!listEl || !countBadge) return;

        countBadge.textContent = bills.length;
        countBadge.className = bills.length > 0 ? 'badge badge-danger' : 'badge badge-success';

        if (bills.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state" style="padding: var(--space-6);">
                    <div class="empty-state-icon">✅</div>
                    <p class="empty-state-title">Tudo em dia!</p>
                    <p class="empty-state-description">Você não tem contas atrasadas.</p>
                </div>
            `;
            return;
        }

        listEl.innerHTML = `
            <div class="transaction-list">
                ${bills.map(bill => `
                    <div class="transaction-item">
                        <div class="transaction-icon" style="background: rgba(239, 68, 68, 0.1); color: var(--color-danger);">
                            Warning
                        </div>
                        <div class="transaction-info">
                            <div class="transaction-name">${bill.description}</div>
                            <div class="transaction-category text-danger">Venceu em ${Storage.formatDate(bill.date)}</div>
                        </div>
                        <div class="transaction-amount expense">
                            - ${Storage.formatCurrency(bill.value)}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    updateNextBill(bill) {
        const container = document.getElementById('nextBillCard');
        if (!container) return; // Se não tiver o container específico, ignora (ou implementa no futuro)

        // Nota: O HTML atual tem um card "Próxima a Vencer" mas o ID do corpo pode variar.
        // Vou assumir que o conteúdo vai dentro do card header ou body.
        // Simplificação: Atualiza apenas se existir a estrutura correta.
    },

    // ==========================================
    // 📊 GRÁFICOS
    // ==========================================

    initCharts() {
        this.initCategoryChart();
        this.initBarChart();
        this.initLineChart();
    },

    initCategoryChart() {
        const ctx = document.getElementById('categoryChart')?.getContext('2d');
        if (!ctx) return;

        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: [], datasets: [] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: this.chartConfig.colors.text } },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.label + ': ' + Storage.formatCurrency(context.raw);
                            }
                        }
                    }
                }
            }
        });
    },

    updateCategoryChart(data) {
        if (!this.charts.category) return;

        const labels = data.map(d => d.name);
        const values = data.map(d => d.total);
        const colors = data.map(d => d.color);

        this.charts.category.data = {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderWidth: 0
            }]
        };
        this.charts.category.update();
    },

    initBarChart() {
        const ctx = document.getElementById('barChart')?.getContext('2d');
        if (!ctx) return;

        this.charts.bar = new Chart(ctx, {
            type: 'bar',
            data: { labels: [], datasets: [] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: this.chartConfig.colors.text } },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.dataset.label + ': ' + Storage.formatCurrency(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        grid: { color: '#334155' },
                        ticks: {
                            color: this.chartConfig.colors.muted,
                            callback: (value) => 'R$ ' + value
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: this.chartConfig.colors.muted },
                        title: { display: true, text: 'Mês/Ano', color: this.chartConfig.colors.muted }
                    }
                }
            }
        });
    },

    updateBarChart(monthlyData) {
        if (!this.charts.bar) return;

        const labels = monthlyData.map(d => d.label);
        const income = monthlyData.map(d => d.income);
        const expense = monthlyData.map(d => d.expenses);

        this.charts.bar.data = {
            labels: labels,
            datasets: [
                {
                    label: 'Receitas',
                    data: income,
                    backgroundColor: this.chartConfig.colors.success,
                    borderRadius: 4
                },
                {
                    label: 'Despesas',
                    data: expense,
                    backgroundColor: this.chartConfig.colors.danger,
                    borderRadius: 4
                }
            ]
        };
        this.charts.bar.update();
    },

    initLineChart() {
        const ctx = document.getElementById('lineChart')?.getContext('2d');
        if (!ctx) return;

        this.charts.line = new Chart(ctx, {
            type: 'line',
            data: { labels: [], datasets: [] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.dataset.label + ': ' + Storage.formatCurrency(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        grid: { color: '#334155' },
                        ticks: {
                            color: this.chartConfig.colors.muted,
                            callback: (value) => 'R$ ' + value
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: this.chartConfig.colors.muted },
                        title: { display: true, text: 'Data', color: this.chartConfig.colors.muted }
                    }
                },
                elements: {
                    line: { tension: 0.4 } // Curva suave
                }
            }
        });
    },

    updateLineChart(dailyData) {
        if (!this.charts.line) return;

        const labels = dailyData.map(d => d.date);
        const values = dailyData.map(d => d.accumulatedBalance);

        this.charts.line.data = {
            labels: labels,
            datasets: [{
                label: 'Saldo Acumulado',
                data: values,
                borderColor: this.chartConfig.colors.primary,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4
            }]
        };
        this.charts.line.update();
    },

    switchChartView(view) {
        // Esconde todos
        ['category', 'bar', 'line'].forEach(v => {
            const el = document.getElementById(`${v}ChartContainer`);
            if (el) el.classList.add('d-none');
        });

        // Mostra selecionado
        const selected = document.getElementById(`${view}ChartContainer`);
        if (selected) selected.classList.remove('d-none');

        // Atualiza tabs
        document.querySelectorAll('.chart-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.view === view) tab.classList.add('active');
        });
    },

    // ==========================================
    // 📝 TRANSAÇÕES RECENTES
    // ==========================================

    updateRecentTransactions(transactions) {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="padding: var(--space-6);">
                    <div class="empty-state-icon">💸</div>
                    <p class="empty-state-title">Sem transações</p>
                    <a href="transacoes.html" class="btn btn-primary mt-4">Nova Transação</a>
                </div>`;
            return;
        }

        container.innerHTML = transactions.map(t => {
            const category = Storage.getCategoryById(t.category);
            const isIncome = t.type === 'income';
            return `
                <div class="transaction-item">
                    <div class="transaction-icon" style="background: ${category?.color || '#666'}20;">
                        ${category?.icon || '📋'}
                    </div>
                    <div class="transaction-info">
                        <div class="transaction-name">${t.description}</div>
                        <div class="transaction-category">${category?.name || t.category} • ${Storage.formatDate(t.date)}</div>
                    </div>
                    <div class="transaction-amount ${isIncome ? 'income' : 'expense'}">
                        ${isIncome ? '+' : '-'} ${Storage.formatCurrency(t.value)}
                    </div>
                </div>
            `;
        }).join('');
    },

    // ==========================================
    // 💳 CONTAS (ACCOUNTS)
    // ==========================================

    updateAccounts(accounts) {
        const listEl = document.getElementById('accountsList');
        if (!listEl) return;

        if (accounts.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <p class="empty-state-description">Nenhuma conta cadastrada.</p>
                </div>`;
            return;
        }

        listEl.innerHTML = accounts.map(account => `
            <div class="account-card" onclick="Dashboard.openAccountModal('${account.id}')" style="--account-color: ${account.color}">
                <div class="account-header">
                    <div>
                        <div class="account-title">Saldo Atual</div>
                        <div class="account-name">${account.name}</div>
                    </div>
                    <div class="account-icon-wrapper" style="color: ${account.color}; border: 1px solid ${account.color}40;">
                        ${account.icon}
                    </div>
                </div>
                <div class="account-balance">${Storage.formatCurrency(account.currentBalance)}</div>
            </div>
        `).join('');
    },

    openAccountModal(accountId = null) {
        const form = document.getElementById('accountForm');
        if (form) form.reset();

        const deleteBtn = document.getElementById('deleteAccountBtn');

        if (accountId) {
            const account = Storage.getAccountById(accountId);
            if (!account) return;

            document.getElementById('accountModalTitle').textContent = '💳 Editar Conta';
            document.getElementById('accountId').value = account.id;
            document.getElementById('accountName').value = account.name;
            document.getElementById('accountType').value = account.type;
            document.getElementById('initialBalance').value = account.currentBalance;

            // Cor
            const colorInput = document.querySelector(`input[name="accountColor"][value="${account.color}"]`);
            if (colorInput) colorInput.checked = true;

            if (deleteBtn) {
                deleteBtn.classList.remove('d-none');
                deleteBtn.onclick = () => this.deleteAccount(accountId);
            }
        } else {
            document.getElementById('accountModalTitle').textContent = '💳 Nova Conta';
            document.getElementById('accountId').value = '';
            if (deleteBtn) deleteBtn.classList.add('d-none');
        }

        this.openModal('accountModal');
    },

    saveAccount(e) {
        e.preventDefault();
        const id = document.getElementById('accountId').value;
        const name = document.getElementById('accountName').value;
        const type = document.getElementById('accountType').value;
        const initialBalance = parseFloat(document.getElementById('initialBalance').value);
        const color = document.querySelector('input[name="accountColor"]:checked')?.value;

        if (!name) return alert('Preencha o nome');

        const accountData = { name, type, initialBalance, color };

        if (id) {
            Storage.updateAccount(id, { ...accountData, currentBalance: initialBalance });
        } else {
            Storage.saveAccount(accountData);
        }

        this.closeModal('accountModal');
        this.loadData();
    },

    deleteAccount(id) {
        if (confirm('Excluir esta conta?')) {
            Storage.deleteAccount(id);
            this.closeModal('accountModal');
            this.loadData();
        }
    },

    // ==========================================
    // 🎯 METAS (GOALS)
    // ==========================================

    updateGoals(goals) {
        const listEl = document.getElementById('goalsList');
        const emptyEl = document.getElementById('goalEmpty');
        if (!listEl || !emptyEl) return;

        if (goals.length === 0) {
            emptyEl.classList.remove('d-none');
            listEl.classList.add('d-none');
            return;
        }

        emptyEl.classList.add('d-none');
        listEl.classList.remove('d-none');

        listEl.innerHTML = goals.map(goal => {
            const percentage = Math.min(100, (goal.currentValue / goal.targetValue) * 100);
            const isCompleted = goal.status === 'completed';

            return `
                <div class="goal-card ${isCompleted ? 'completed' : ''}">
                    <div class="goal-header">
                        <div class="goal-icon">${goal.icon || '🎯'}</div>
                        <div class="goal-info">
                            <div class="goal-name">${goal.name}</div>
                            <div class="goal-deadline">${isCompleted ? 'Concluída!' : (goal.deadline ? new Date(goal.deadline).toLocaleDateString() : 'Sem prazo')}</div>
                        </div>
                        <div class="goal-actions">
                            ${!isCompleted ? `<button class="btn btn-icon btn-ghost" onclick="Dashboard.openDepositModal('${goal.id}')">➕</button>` : ''}
                            <button class="btn btn-icon btn-ghost" onclick="Dashboard.deleteGoal('${goal.id}')">🗑️</button>
                        </div>
                    </div>
                    <div class="goal-values">
                         <span class="goal-current">${Storage.formatCurrency(goal.currentValue)}</span>
                         <span class="goal-target">de ${Storage.formatCurrency(goal.targetValue)}</span>
                    </div>
                    <div class="progress goal-progress-bar">
                        <div class="progress-bar ${isCompleted ? 'success' : 'primary'}" style="width: ${percentage}%"></div>
                    </div>
                    <div class="goal-percentage">${percentage.toFixed(0)}%</div>
                </div>
            `;
        }).join('');
    },

    openGoalModal() {
        document.getElementById('goalForm').reset();
        document.getElementById('goalId').value = '';
        document.getElementById('goalModalTitle').textContent = '🎯 Nova Meta';
        this.openModal('goalModal');
    },

    saveGoal(e) {
        e.preventDefault();
        const name = document.getElementById('goalNameInput').value;
        const targetValue = parseFloat(document.getElementById('goalTargetInput').value);
        const deadline = document.getElementById('goalDeadlineInput').value;
        const icon = document.querySelector('input[name="goalIcon"]:checked')?.value;

        if (!name || !targetValue) return alert('Preencha os campos obrigatórios');

        Storage.saveGoal({ name, targetValue, deadline, icon });
        this.closeModal('goalModal');
        this.loadData();
    },

    deleteGoal(id) {
        if (confirm('Excluir meta?')) {
            Storage.deleteGoal(id);
            this.loadData();
        }
    },

    openDepositModal(id) {
        const goal = Storage.getGoalById(id);
        if (!goal) return;
        document.getElementById('depositGoalId').value = id;
        document.getElementById('depositGoalName').textContent = goal.name;
        document.getElementById('depositAmount').value = '';
        this.openModal('depositModal');
    },

    processDeposit(e) {
        e.preventDefault();
        const id = document.getElementById('depositGoalId').value;
        const amount = parseFloat(document.getElementById('depositAmount').value);
        if (!amount) return;

        const goal = Storage.addGoalDeposit(id, amount);
        if (goal.status === 'completed') alert('Parabéns! Meta atingida! 🎉');

        this.closeModal('depositModal');
        this.loadData();
    },

    // ==========================================
    // ⚙️ UTILITÁRIOS
    // ==========================================

    openModal(id) {
        document.getElementById(id)?.classList.add('open');
        document.body.style.overflow = 'hidden';
    },

    closeModal(id) {
        document.getElementById(id)?.classList.remove('open');
        document.body.style.overflow = '';
    },

    setupEventListeners() {
        // Seletor de Mês
        document.getElementById('monthSelector')?.addEventListener('change', () => this.loadData());

        // Menu Mobile
        document.getElementById('menuToggle')?.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('open');
        });

        // Tabs
        document.querySelectorAll('.chart-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchChartView(tab.dataset.view));
        });

        // Event Listeners dos Modais (Contas, Metas)
        // Estão sendo tratados inline no HTML (onclick) ou aqui?
        // Vou usar o bind aqui para garantir

        // Metas
        document.getElementById('addGoalBtn')?.addEventListener('click', () => this.openGoalModal());
        document.getElementById('closeGoalModal')?.addEventListener('click', () => this.closeModal('goalModal'));
        document.getElementById('cancelGoalBtn')?.addEventListener('click', () => this.closeModal('goalModal'));
        document.getElementById('goalForm')?.addEventListener('submit', (e) => this.saveGoal(e));

        document.getElementById('closeDepositModal')?.addEventListener('click', () => this.closeModal('depositModal'));
        document.getElementById('cancelDepositBtn')?.addEventListener('click', () => this.closeModal('depositModal'));
        document.getElementById('depositForm')?.addEventListener('submit', (e) => this.processDeposit(e));

        // Contas
        document.getElementById('addAccountBtn')?.addEventListener('click', () => this.openAccountModal());
        document.getElementById('closeAccountModal')?.addEventListener('click', () => this.closeModal('accountModal'));
        document.getElementById('cancelAccountBtn')?.addEventListener('click', () => this.closeModal('accountModal'));
        document.getElementById('accountForm')?.addEventListener('submit', (e) => this.saveAccount(e));

        // Overlay fecha modal
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) Dashboard.closeModal(overlay.id);
            });
        });
    }
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('categoryChart')) {
        Dashboard.init();
    }
});

// Export Global
window.Dashboard = Dashboard;
