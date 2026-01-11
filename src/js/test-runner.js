/**
 * 🧪 TestRunner.js
 * Algoritmo de Testes Automatizados para validação do sistema
 */

const TestRunner = {
    results: [],

    // Executa todos os testes
    async run() {
        this.results = [];
        const output = document.getElementById('test-output');
        if (output) output.innerHTML = '<div class="text-muted">Iniciando bateria de testes...</div>';

        console.clear();
        console.log('🚀 Iniciando Testes...');

        // 1. Setup - Isolamento
        const originalPrefix = Storage.PREFIX;
        Storage.PREFIX = 'TEST_ENV_'; // Usa um prefixo diferente para não apagar dados reais
        this.clearTestData();

        try {
            // Executa Cenários
            await this.testAccountCreation();
            await this.testRevenueFlow();
            await this.testExpenseFlow();
            await this.testTransferFlow();
        } catch (error) {
            this.results.push({ status: 'error', msg: `Erro Fatal: ${error.message}` });
        } finally {
            // Teardown
            this.clearTestData();
            Storage.PREFIX = originalPrefix; // Restaura prefixo original
        }

        this.renderResults();
    },

    clearTestData() {
        // Limpa apenas chaves de teste
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('TEST_ENV_')) {
                localStorage.removeItem(key);
            }
        });
    },

    assert(condition, message) {
        if (condition) {
            this.results.push({ status: 'pass', msg: message });
            console.log(`✅ ${message}`);
        } else {
            this.results.push({ status: 'fail', msg: message });
            console.error(`❌ ${message}`);
        }
    },

    // --- CENÁRIOS DE TESTE ---

    async testAccountCreation() {
        console.group('Cenário: Criação de Conta');

        const account = {
            id: 'acc_test_1',
            name: 'Conta Teste',
            type: 'bank',
            initialBalance: 1000,
            currentBalance: 1000,
            userId: 'user_test'
        };

        Storage.saveAccount(account);

        const stored = Storage.getAccounts().find(a => a.id === 'acc_test_1');

        this.assert(stored !== undefined, 'Conta deve ser salva no Storage');
        this.assert(stored?.currentBalance === 1000, 'Saldo inicial deve ser preservado');

        console.groupEnd();
    },

    async testRevenueFlow() {
        console.group('Cenário: Fluxo de Receita');

        // Simula Logica de Adicionar Receita
        const transaction = {
            description: 'Salário Teste',
            value: 500,
            type: 'income',
            accountId: 'acc_test_1',
            userId: 'user_test',
            date: new Date().toISOString()
        };

        Storage.saveTransaction(transaction);

        // Na nossa arquitetura atual, o Controller (UI) atualiza o saldo, não o Storage.
        // Para este teste, vamos simular a atualização de saldo manualmente,
        // igual ao que o transactions.js faz.
        let account = Storage.getAccounts().find(a => a.id === 'acc_test_1');
        account.currentBalance += transaction.value;
        Storage.saveAccount(account);

        // Verificação
        const updatedAccount = Storage.getAccounts().find(a => a.id === 'acc_test_1');
        this.assert(updatedAccount.currentBalance === 1500, 'Saldo deve aumentar após receita (1000 + 500)');

        console.groupEnd();
    },

    async testExpenseFlow() {
        console.group('Cenário: Fluxo de Despesa');

        const transaction = {
            description: 'Lanche',
            value: 100,
            type: 'expense',
            accountId: 'acc_test_1',
            userId: 'user_test'
        };

        Storage.saveTransaction(transaction);

        let account = Storage.getAccounts().find(a => a.id === 'acc_test_1');
        account.currentBalance -= transaction.value;
        Storage.saveAccount(account);

        const updatedAccount = Storage.getAccounts().find(a => a.id === 'acc_test_1');
        this.assert(updatedAccount.currentBalance === 1400, 'Saldo deve diminuir após despesa (1500 - 100)');

        console.groupEnd();
    },

    async testTransferFlow() {
        console.group('Cenário: Transferência');

        // Criar conta destino
        const destAcc = {
            id: 'acc_test_2',
            name: 'Poupança',
            type: 'wallet',
            initialBalance: 0,
            currentBalance: 0,
            userId: 'user_test'
        };
        Storage.saveAccount(destAcc);

        // Transferir 400 da Conta 1 para Conta 2
        const amount = 400;

        let source = Storage.getAccounts().find(a => a.id === 'acc_test_1');
        let dest = Storage.getAccounts().find(a => a.id === 'acc_test_2');

        source.currentBalance -= amount;
        dest.currentBalance += amount;

        Storage.saveAccount(source);
        Storage.saveAccount(dest);

        const finalSource = Storage.getAccounts().find(a => a.id === 'acc_test_1');
        const finalDest = Storage.getAccounts().find(a => a.id === 'acc_test_2');

        this.assert(finalSource.currentBalance === 1000, 'Saldo Origem deve ser 1000 (1400 - 400)');
        this.assert(finalDest.currentBalance === 400, 'Saldo Destino deve ser 400 (0 + 400)');

        console.groupEnd();
    },

    renderResults() {
        const container = document.getElementById('test-result-container');
        if (!container) return;

        let html = '<ul class="test-list">';
        let passCount = 0;

        this.results.forEach(r => {
            if (r.status === 'pass') passCount++;
            const icon = r.status === 'pass' ? '✅' : '❌';
            const cls = r.status === 'pass' ? 'text-success' : 'text-danger';
            html += `<li class="${cls}"><strong>${icon}</strong> ${r.msg}</li>`;
        });
        html += '</ul>';

        const total = this.results.length;
        const score = Math.round((passCount / total) * 100);

        let summaryClass = score === 100 ? 'positive' : 'negative';

        container.innerHTML = `
            <div class="card ${summaryClass} mb-4">
                <div class="d-flex justify-between align-center p-4">
                    <h2 class="m-0">Resultado: ${score}% Aprovado</h2>
                    <span class="text-xl font-bold">${passCount}/${total}</span>
                </div>
            </div>
            ${html}
        `;
    }
};
