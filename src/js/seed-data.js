/**
 * ============================================
 * 🌱 Seed Data v2 - Personal Finance Dashboard
 * ============================================
 * Script para popular dados fictícios para demonstração
 * Cria Contas, Transações, Transferências e Orçamentos.
 */

const SeedData = {
    generate() {
        const session = Storage.getSession();
        if (!session) {
            alert('Você precisa estar logado para gerar dados.');
            return;
        }

        if (!confirm('⚠️ ATENÇÃO ⚠️\n\nIsso apagará TODAS as suas transações, contas e orçamentos atuais e criará um conjunto de dados de teste.\n\nDeseja continuar?')) {
            return;
        }

        console.log('🌱 Iniciando geração de dados...');

        // 1. Limpar dados do usuário atual
        this.clearData(session.userId);

        // 2. Criar Contas Iniciais
        const accounts = this.createAccounts(session.userId);

        // 3. Gerar Dados para os últimos 6 meses
        const now = new Date();
        for (let i = 0; i < 6; i++) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            this.generateMonthData(date.getFullYear(), date.getMonth() + 1, accounts);
        }

        // 4. Gerar Orçamentos para o mês atual
        this.createBudgets(now.getFullYear(), now.getMonth() + 1, session.userId);

        console.log('✅ Dados gerados com sucesso!');
        alert('Dados de demonstração gerados com sucesso!\nA página será recarregada.');
        window.location.reload();
    },

    clearData(userId) {
        // Limpar Transações
        const trKey = Storage.PREFIX + 'transactions';
        const transactions = JSON.parse(localStorage.getItem(trKey) || '[]');
        const keepTr = transactions.filter(t => t.userId !== userId);
        localStorage.setItem(trKey, JSON.stringify(keepTr));

        // Limpar Contas
        const acKey = Storage.PREFIX + 'accounts';
        const accounts = JSON.parse(localStorage.getItem(acKey) || '[]');
        const keepAc = accounts.filter(a => a.userId !== userId);
        localStorage.setItem(acKey, JSON.stringify(keepAc));

        // Limpar Budgets
        localStorage.removeItem(`${Storage.PREFIX}budgets_${userId}`);

        // Limpar Metas (se houver)
        const glKey = Storage.PREFIX + 'goals';
        if (localStorage.getItem(glKey)) {
            const goals = JSON.parse(localStorage.getItem(glKey));
            const keepGl = goals.filter(g => g.userId !== userId);
            localStorage.setItem(glKey, JSON.stringify(keepGl));
        }
    },

    createAccounts(userId) {
        const newAccounts = [
            { name: 'Carteira', type: 'wallet', initialBalance: 150, color: '#10B981', userId },
            { name: 'Nubank', type: 'bank', initialBalance: 2500, color: '#8B5CF6', userId },
            { name: 'Inter', type: 'bank', initialBalance: 4000, color: '#F59E0B', userId }
        ];

        newAccounts.forEach(acc => Storage.saveAccount(acc));

        // Recarrega para pegar os IDs gerados
        const allAccounts = JSON.parse(localStorage.getItem(Storage.PREFIX + 'accounts') || '[]');
        return allAccounts.filter(a => a.userId === userId);
    },

    generateMonthData(year, month, accounts) {
        const isCurrent = new Date().getMonth() + 1 === month && new Date().getFullYear() === year;
        const lastDay = isCurrent ? new Date().getDate() : 28;

        const getAcc = () => accounts[Math.floor(Math.random() * accounts.length)].id;
        const getBank = () => accounts.find(a => a.type === 'bank')?.id || accounts[0].id; // Prefer bank

        // --- RECEITAS ---
        // Salário (Dia 5)
        if (lastDay >= 5) {
            this.add({
                type: 'income',
                description: 'Salário Mensal',
                value: 6500,
                date: this.fmt(year, month, 5),
                category: 'salario',
                accountId: getBank(),
                status: 'paid'
            });
        }

        // Freelance (Aleatório)
        if (Math.random() > 0.6 && lastDay >= 15) {
            this.add({
                type: 'income',
                description: 'Projeto Freelance',
                value: 1800,
                date: this.fmt(year, month, 15),
                category: 'freelance',
                accountId: getBank(),
                status: 'paid'
            });
        }

        // --- DESPESAS ---
        const expensesTemplate = [
            { d: 'Aluguel', v: 2200, c: 'moradia', day: 10, acc: getBank() },
            { d: 'Mercado Semanal', v: 450, c: 'alimentacao', day: 5, acc: getAcc() },
            { d: 'Mercado Extra', v: 200, c: 'alimentacao', day: 20, acc: getAcc() },
            { d: 'Uber para Trabalho', v: 25, c: 'transporte', day: 3, acc: getAcc() },
            { d: 'Uber para Trabalho', v: 28, c: 'transporte', day: 8, acc: getAcc() },
            { d: 'Combustível', v: 250, c: 'transporte', day: 15, acc: getAcc() },
            { d: 'Netflix', v: 59.90, c: 'lazer', day: 1, acc: getAcc() },
            { d: 'Spotify', v: 21.90, c: 'lazer', day: 2, acc: getAcc() },
            { d: 'Jantar Restaurante', v: 180, c: 'alimentacao', day: 18, acc: getAcc() },
            { d: 'Internet Fibra', v: 129.90, c: 'moradia', day: 12, acc: getBank() },
            { d: 'Energia Elétrica', v: 240, c: 'moradia', day: 25, acc: getBank() },
            { d: 'Farmácia', v: 85, c: 'saude', day: 14, acc: getAcc() },
            { d: 'Cinema', v: 60, c: 'lazer', day: 22, acc: getAcc() }
        ];

        expensesTemplate.forEach(e => {
            if (e.day <= lastDay) {
                // Varia um pouco o valor
                const variance = (Math.random() * 0.2) - 0.1; // +/- 10%
                const finalValue = Math.round(e.v * (1 + variance) * 100) / 100;

                this.add({
                    type: 'expense',
                    description: e.d,
                    value: finalValue,
                    date: this.fmt(year, month, e.day),
                    category: e.c,
                    accountId: e.acc,
                    status: 'paid'
                });
            }
        });

        // --- TRANSFERÊNCIAS ---
        // Saque ou transferência entre bancos
        if (lastDay > 10) {
            const bankIdx = accounts.findIndex(a => a.type === 'bank');
            const walletIdx = accounts.findIndex(a => a.type === 'wallet');

            if (bankIdx >= 0 && walletIdx >= 0) {
                this.addTransfer({
                    value: 200,
                    date: this.fmt(year, month, 8),
                    sourceId: accounts[bankIdx].id,
                    destId: accounts[walletIdx].id,
                    desc: 'Saque para carteira'
                });
            }
        }
    },

    createBudgets(year, month, userId) {
        // Define orçamentos parciais (props: categoryId, amount)
        const budgets = [
            { categoryId: 'alimentacao', amount: 1500 },
            { categoryId: 'moradia', amount: 2800 },
            { categoryId: 'transporte', amount: 600 },
            { categoryId: 'lazer', amount: 400 },
            { categoryId: 'saude', amount: 300 }
        ];

        budgets.forEach(b => {
            Storage.saveBudget({
                month,
                year,
                categoryId: b.categoryId,
                amount: b.amount
            });
        });
    },

    add(data) {
        const session = Storage.getSession();
        const transaction = {
            id: Storage.generateId(),
            userId: session.userId,
            description: data.description,
            value: data.value,
            type: data.type,
            date: data.date,
            category: data.category,
            accountId: data.accountId,
            status: data.status || 'pending',
            createdAt: new Date().toISOString()
        };

        let trs = JSON.parse(localStorage.getItem(Storage.PREFIX + 'transactions') || '[]');
        trs.push(transaction);
        localStorage.setItem(Storage.PREFIX + 'transactions', JSON.stringify(trs));

        // Atualizar saldo
        const delta = data.type === 'income' ? data.value : -data.value;
        this.updateBalance(data.accountId, delta);
    },

    addTransfer(data) {
        const session = Storage.getSession();
        const transaction = {
            id: Storage.generateId(),
            userId: session.userId,
            description: data.desc,
            value: data.value,
            type: 'transfer',
            date: data.date,
            category: 'transfer',
            accountId: null,
            sourceAccountId: data.sourceId,
            destinationAccountId: data.destId,
            status: 'completed',
            createdAt: new Date().toISOString()
        };

        let trs = JSON.parse(localStorage.getItem(Storage.PREFIX + 'transactions') || '[]');
        trs.push(transaction);
        localStorage.setItem(Storage.PREFIX + 'transactions', JSON.stringify(trs));

        this.updateBalance(data.sourceId, -data.value);
        this.updateBalance(data.destId, data.value);
    },

    updateBalance(accountId, delta) {
        let accounts = JSON.parse(localStorage.getItem(Storage.PREFIX + 'accounts') || '[]');
        const idx = accounts.findIndex(a => a.id === accountId);
        if (idx >= 0) {
            accounts[idx].balance += delta;
            // Arredonda para 2 casas
            accounts[idx].balance = Math.round(accounts[idx].balance * 100) / 100;
            localStorage.setItem(Storage.PREFIX + 'accounts', JSON.stringify(accounts));
        }
    },

    fmt(y, m, d) {
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
};

window.SeedData = SeedData;
