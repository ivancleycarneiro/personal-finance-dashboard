/**
 * ============================================
 * 📉 Budgets Module
 * ============================================
 * Gerenciamento de orçamentos mensais
 */

const Budgets = {
    currentMonth: null,
    currentYear: null,

    init() {
        this.setupDate();
        this.loadBudgets();
    },

    setupDate() {
        const now = new Date();
        const monthInput = document.getElementById('budgetMonth');

        if (monthInput) {
            // Se não tiver valor, define atual
            if (!monthInput.value) {
                const yyyy = now.getFullYear();
                const mm = String(now.getMonth() + 1).padStart(2, '0');
                monthInput.value = `${yyyy}-${mm}`;
            }

            // Define estado inicial
            const [y, m] = monthInput.value.split('-');
            this.currentYear = parseInt(y);
            this.currentMonth = parseInt(m);

            // Listener
            monthInput.addEventListener('change', (e) => {
                if (!e.target.value) return;
                const [y, m] = e.target.value.split('-');
                this.currentYear = parseInt(y);
                this.currentMonth = parseInt(m);
                this.loadBudgets();
            });
        } else {
            this.currentMonth = now.getMonth() + 1;
            this.currentYear = now.getFullYear();
        }
    },

    loadBudgets() {
        if (!this.currentMonth) return;

        const expensesByCategory = Storage.getExpensesByCategory(this.currentMonth, this.currentYear);
        const budgets = Storage.getBudgets(this.currentMonth, this.currentYear);
        const categories = Storage.getCategories().filter(c => c.type === 'expense');

        this.renderBudgets(categories, budgets, expensesByCategory);
    },

    renderBudgets(categories, budgets, expenses) {
        const container = document.getElementById('budgetsContainer');
        if (!container) return;

        if (categories.length === 0) {
            container.innerHTML = '<div class="text-center p-6 text-muted">Nenhuma categoria de despesa encontrada.</div>';
            return;
        }

        container.innerHTML = categories.map(cat => {
            const budget = budgets.find(b => b.categoryId === cat.id);
            const expense = expenses.find(e => e.id === cat.id);
            const spent = expense ? expense.total : 0;
            const limit = budget ? budget.amount : 0;

            let progress = 0;
            let statusClass = 'neutral';
            let statusText = 'Sem orçamento';

            if (limit > 0) {
                progress = (spent / limit) * 100;

                if (progress >= 100) {
                    statusClass = 'danger';
                    statusText = 'Orçamento estourado!';
                } else if (progress >= 80) {
                    statusClass = 'warning';
                    statusText = 'Atenção: perto do limite';
                } else {
                    statusClass = 'success';
                    statusText = 'Dentro do orçamento';
                }
            } else if (spent > 0) {
                statusText = 'Gasto sem orçamento definido';
            }

            const format = (v) => Storage.formatCurrency(v);
            const remaining = Math.max(0, limit - spent);

            return `
                <div class="card budget-card animate-fadeIn">
                    <div class="card-header">
                        <div class="cat-info">
                            <span class="cat-icon" style="background: ${cat.color}20; color: ${cat.color}">${cat.icon}</span>
                            <h3 class="m-0 text-lg">${cat.name}</h3>
                        </div>
                        <div class="budget-input-group">
                             <input type="number" 
                                    class="budget-input" 
                                    value="${limit > 0 ? limit : ''}" 
                                    placeholder="R$ 0,00"
                                    min="0"
                                    step="10"
                                    data-category="${cat.id}"
                                    onchange="Budgets.updateBudget('${cat.id}', this.value)">
                        </div>
                    </div>
                    
                    <div class="card-body">
                        <div class="budget-info">
                            <div class="d-flex flex-column">
                                <span class="text-xs text-muted">Gasto</span>
                                <strong class="${spent > limit && limit > 0 ? 'text-danger' : ''}">${format(spent)}</strong>
                            </div>
                            <div class="d-flex flex-column text-right">
                                <span class="text-xs text-muted">Restante</span>
                                <strong class="${remaining === 0 && limit > 0 ? 'text-danger' : 'text-success'}">${format(remaining)}</strong>
                            </div>
                        </div>

                        <div class="progress-bar-container">
                             <div class="progress-bar ${statusClass}" style="width: ${limit > 0 ? Math.min(100, progress) : 0}%"></div>
                        </div>

                        <div class="budget-status d-flex justify-between align-center">
                            <span class="text-xs ${statusClass === 'danger' ? 'text-danger' : 'text-muted'}">${statusText}</span>
                            <span class="text-xs font-bold">${limit > 0 ? progress.toFixed(1) + '%' : ''}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    updateBudget(categoryId, value) {
        const amount = parseFloat(value);

        // Se vazio ou 0, salva mas como 0 (poderia deletar, mas manter histórico ok)
        const validAmount = isNaN(amount) ? 0 : Math.abs(amount);

        Storage.saveBudget({
            categoryId,
            amount: validAmount,
            month: this.currentMonth,
            year: this.currentYear
        });

        // Recarrega para atualizar progresso
        this.loadBudgets();
    }
};

// Export global e inicializa
window.Budgets = Budgets;
document.addEventListener('DOMContentLoaded', () => Budgets.init());
