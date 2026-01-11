/**
 * 💳 Accounts Module (Sprint 4)
 * Gerencia a lógica da página de Contas (CRUD)
 */
const Accounts = {
    selectedColor: '#3B82F6',

    init() {
        Auth.checkAuth();
        Storage.init().then(() => this.renderAccounts()); // Força update após promise resolver
        this.renderAccounts();
        this.setupColorPicker();

        // Atualiza UI após sincronização
        window.addEventListener('storage:synced', () => {
            console.log('🔄 Contas atualizadas após sync');
            this.renderAccounts();
        });
    },

    renderAccounts() {
        const accounts = Storage.getAccounts();
        console.log('Renderizando contas:', accounts); // Debug
        const container = document.getElementById('accounts-grid');
        if (!container) return;

        if (accounts.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center p-8 text-muted card border-dashed">
                    <p class="mb-4">Nenhuma conta cadastrada.</p>
                    <button class="btn btn-primary" onclick="Accounts.openModal()">
                        Criar primeira conta
                    </button>
                </div>
            `;
            return;
        }

        const cardsHtml = accounts.map(acc => {
            const balanceClass = acc.currentBalance >= 0 ? 'text-success' : 'text-danger';
            return `
            <div class="card account-card animate-fadeIn" style="border-top: 4px solid ${acc.color || '#3B82F6'}">
                <div class="account-actions">
                    <button class="btn-icon btn-ghost btn-sm" onclick="Accounts.edit('${acc.id}')" title="Editar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="btn-icon btn-ghost btn-sm text-danger" onclick="Accounts.delete('${acc.id}')" title="Excluir">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
                
                <div class="card-body">
                    <div class="d-flex align-center gap-4 mb-4">
                        <div class="account-icon" style="background: ${acc.color}20; color: ${acc.color}">
                            ${this.getIcon(acc.type)}
                        </div>
                        <div>
                            <h3 class="font-bold m-0 text-lg">${acc.name}</h3>
                            <span class="text-xs text-muted block capitalize">${this.translateType(acc.type)}</span>
                        </div>
                    </div>
                    
                    <div>
                        <span class="text-xs text-muted block mb-1">Saldo Atual</span>
                        <span class="text-2xl font-bold ${balanceClass}">
                            ${Storage.formatCurrency(acc.currentBalance)}
                        </span>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        // Adiciona o card de "Nova Conta" ao final
        container.innerHTML = cardsHtml + `
            <button class="add-account-card rounded-lg" onclick="Accounts.openModal()">
                <div class="text-4xl mb-2 text-primary">+</div>
                <div class="font-medium">Adicionar Conta</div>
            </button>
        `;
    },

    getIcon(type) {
        switch (type) {
            case 'bank': return '🏦';
            case 'wallet': return '💵';
            case 'investment': return '📈';
            default: return '💳';
        }
    },

    translateType(type) {
        const types = { 'bank': 'Banco', 'wallet': 'Carteira', 'investment': 'Investimento', 'other': 'Outro' };
        return types[type] || type;
    },

    setupColorPicker() {
        // Inicializa o picker
        this.selectColor(this.selectedColor);
    },

    openModal() {
        document.getElementById('accountModal').classList.add('open');
        document.getElementById('modalTitle').textContent = 'Nova Conta';
        document.getElementById('accountForm').reset();
        document.getElementById('accId').value = '';
        this.selectColor('#3B82F6');
    },

    edit(id) {
        const acc = Storage.getAccounts().find(a => a.id === id);
        if (!acc) return;

        document.getElementById('accountModal').classList.add('open');
        document.getElementById('modalTitle').textContent = 'Editar Conta';
        document.getElementById('accId').value = acc.id;
        document.getElementById('accName').value = acc.name;
        document.getElementById('accType').value = acc.type;
        document.getElementById('accBalance').value = acc.currentBalance;
        this.selectColor(acc.color || '#3B82F6');
    },

    closeModal() {
        document.getElementById('accountModal').classList.remove('open');
    },

    selectColor(color) {
        this.selectedColor = color;
        const input = document.getElementById('accColor');
        if (input) input.value = color;

        document.querySelectorAll('.color-dot').forEach(el => {
            if (el.dataset.color === color) el.classList.add('selected');
            else el.classList.remove('selected');
        });
    },

    handleSave(e) {
        e.preventDefault();

        const id = document.getElementById('accId').value;
        const name = document.getElementById('accName').value;
        const type = document.getElementById('accType').value;
        const balance = parseFloat(document.getElementById('accBalance').value);
        const color = document.getElementById('accColor').value;

        if (!name || isNaN(balance)) {
            alert('Preencha os campos obrigatórios.');
            return;
        }

        const accountData = {
            name,
            type,
            color,
            currentBalance: balance, // MVP: Edição direta
            initialBalance: balance  // Simplificado
        };

        if (id) {
            Storage.updateAccount(id, accountData);
        } else {
            Storage.saveAccount(accountData);
        }

        this.closeModal();
        this.renderAccounts();
    },

    delete(id) {
        if (!confirm('Tem certeza que deseja excluir esta conta?')) return;

        Storage.deleteAccount(id);
        this.renderAccounts();
    }
};

window.Accounts = Accounts;
document.addEventListener('DOMContentLoaded', () => Accounts.init());
