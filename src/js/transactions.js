/**
 * ============================================
 * 💰 Transactions Module - Personal Finance Dashboard
 * ============================================
 * Gerenciamento de transações (CRUD)
 */

const Transactions = {
    currentId: null, // ID da transação sendo editada
    deleteId: null,  // ID da transação a ser excluída
    attachmentData: null, // Dados do comprovante (Base64)

    /**
     * Inicializa o módulo
     */
    init() {
        this.loadCategories();
        this.loadTransactions();
        this.loadAccountsForFilter();
        this.setupEventListeners();
        this.setupAttachmentHandlers();
        this.setDefaultDate();

        // Recarrega dados quando a sincronização terminar
        window.addEventListener('storage:synced', () => {
            console.log('🔄 Atualizando interface após sincronização...');
            this.loadCategories();
            this.loadTransactions();
            this.loadAccountsForFilter();
        });
    },

    /**
     * Carrega categorias nos selects
     */
    loadCategories() {
        const categories = Storage.getCategories();
        const filterCategory = document.getElementById('filterCategory');
        const formCategory = document.getElementById('category');

        // Limpa opções existentes (mantendo a primeira)
        if (filterCategory) {
            filterCategory.innerHTML = '<option value="">Todas categorias</option>';
            categories.forEach(cat => {
                filterCategory.innerHTML += `<option value="${cat.id}">${cat.icon} ${cat.name}</option>`;
            });
        }

        // Categorias no formulário serão atualizadas baseado no tipo selecionado
    },

    /**
     * Carrega contas no filtro
     */
    loadAccountsForFilter() {
        const accounts = Storage.getAccounts();
        const filterAccount = document.getElementById('filterAccount');

        if (filterAccount) {
            filterAccount.innerHTML = '<option value="">Todas as contas</option>';
            accounts.forEach(acc => {
                filterAccount.innerHTML += `<option value="${acc.id}">${acc.name}</option>`;
            });
        }
    },

    /**
     * Atualiza categorias do formulário baseado no tipo
     * @param {string} type - 'income' ou 'expense'
     */
    updateFormCategories(type) {
        const categories = Storage.getCategories().filter(c => c.type === type);
        const formCategory = document.getElementById('category');
        const subcategoryGroup = document.getElementById('subcategoryGroup');
        const expenseOptions = document.getElementById('expenseOptions');

        if (formCategory) {
            formCategory.innerHTML = '<option value="">Selecione...</option>';
            categories.forEach(cat => {
                formCategory.innerHTML += `<option value="${cat.id}">${cat.icon} ${cat.name}</option>`;
            });
        }

        // Mostra/esconde opções de despesa
        if (expenseOptions) {
            expenseOptions.classList.toggle('d-none', type !== 'expense');
        }

        // Limpa subcategorias
        if (subcategoryGroup) {
            document.getElementById('subcategory').innerHTML = '<option value="">Selecione...</option>';
        }
    },

    /**
     * Atualiza subcategorias baseado na categoria selecionada
     * @param {string} categoryId - ID da categoria
     */
    updateSubcategories(categoryId) {
        const category = Storage.getCategoryById(categoryId);
        const subcategorySelect = document.getElementById('subcategory');

        if (!subcategorySelect || !category) return;

        subcategorySelect.innerHTML = '<option value="">Selecione...</option>';

        if (category.subcategories && category.subcategories.length > 0) {
            category.subcategories.forEach(sub => {
                subcategorySelect.innerHTML += `<option value="${sub}">${sub}</option>`;
            });
        }
    },

    /**
     * Carrega e exibe transações
     */
    loadTransactions() {
        // Pega filtros
        const type = document.getElementById('filterType')?.value;
        const category = document.getElementById('filterCategory')?.value;
        const status = document.getElementById('filterStatus')?.value;
        const account = document.getElementById('filterAccount')?.value;
        const monthInput = document.getElementById('filterMonth')?.value;

        let filters = {};
        if (type) filters.type = type;
        if (category) filters.category = category;
        if (status) filters.status = status;
        if (account) filters.account = account;

        if (monthInput) {
            const [year, month] = monthInput.split('-');
            filters.month = parseInt(month);
            filters.year = parseInt(year);
        }

        // Busca transações
        const transactions = Storage.getTransactions(filters);

        // Atualiza contagem
        const countEl = document.getElementById('transactionCount');
        if (countEl) {
            countEl.textContent = `${transactions.length} transação${transactions.length !== 1 ? 's' : ''}`;
        }

        // Atualiza resumo
        this.updateSummary(transactions);

        // Renderiza tabela
        this.renderTable(transactions);
    },

    /**
     * Atualiza resumo de totais
     * @param {Array} transactions - Lista de transações
     */
    updateSummary(transactions) {
        // Ignora transferências no resumo global de receitas/despesas
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.value), 0);

        const expenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.value), 0);

        const balance = income - expenses;

        const incomeEl = document.getElementById('totalIncome');
        const expenseEl = document.getElementById('totalExpenses');
        const balanceEl = document.getElementById('totalBalance');

        if (incomeEl) incomeEl.textContent = Storage.formatCurrency(income);
        if (expenseEl) expenseEl.textContent = Storage.formatCurrency(expenses);
        if (balanceEl) {
            balanceEl.textContent = Storage.formatCurrency(balance);
            balanceEl.className = `stat-value m-0 ${balance >= 0 ? 'text-success' : 'text-danger'}`;
        }
    },

    /**
     * Renderiza tabela de transações
     * @param {Array} transactions - Lista de transações
     */
    renderTable(transactions) {
        const tbody = document.getElementById('transactionsBody');
        const tableContainer = document.getElementById('transactionsTableContainer');
        const emptyState = document.getElementById('emptyState');

        if (!tbody) return;

        if (transactions.length === 0) {
            tableContainer.classList.add('d-none');
            emptyState.classList.remove('d-none');
            return;
        }

        tableContainer.classList.remove('d-none');
        emptyState.classList.add('d-none');

        tbody.innerHTML = transactions.map(t => {
            const categoryObj = t.type === 'transfer'
                ? { name: 'Transferência', icon: '↔️' }
                : Storage.getCategoryById(t.category);

            const isIncome = t.type === 'income';

            let statusBadge = '';
            if (t.type === 'transfer') {
                statusBadge = '<span class="badge badge-info">Transferência</span>';
            } else if (t.type === 'expense') {
                statusBadge = t.status === 'paid'
                    ? '<span class="badge badge-success">✅ Pago</span>'
                    : '<span class="badge badge-warning">⏳ Pendente</span>';
            } else {
                statusBadge = '<span class="badge badge-success">✅ Recebido</span>';
            }

            // Indicador de comprovante
            const attachmentIndicator = t.attachment
                ? `<span class="attachment-indicator" data-id="${t.id}" title="Ver comprovante">📎</span>`
                : '';

            // Classe da cor do valor e sinal
            let amountClass = '';
            let sign = '';
            if (t.type === 'income') {
                amountClass = 'income';
                sign = '+';
            } else if (t.type === 'expense') {
                amountClass = 'expense';
                sign = '-';
            } else {
                amountClass = 'text-primary'; // Transfer
                sign = '';
            }

            return `
        <tr>
          <td>${Storage.formatDate(t.date)}</td>
          <td>
            <strong>${t.description}</strong> ${attachmentIndicator}
            ${t.subcategory ? `<br><small class="text-muted">${t.subcategory}</small>` : ''}
          </td>
          <td>
            <span class="category-tag" data-category="${t.category || 'transfer'}">
              ${categoryObj?.icon || '📋'} ${categoryObj?.name || t.category || 'Transfer'}
            </span>
          </td>
          <td>${statusBadge}</td>
          <td>
            <span class="amount ${amountClass}">
              ${sign} ${Storage.formatCurrency(t.value)}
            </span>
          </td>
          <td>
            <div class="actions">
              <button class="btn btn-icon btn-ghost edit-btn" data-id="${t.id}" title="Editar">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="btn btn-icon btn-ghost delete-btn" data-id="${t.id}" title="Excluir">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
        }).join('');

        // Adiciona event listeners aos botões
        tbody.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => this.editTransaction(btn.dataset.id));
        });

        tbody.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.confirmDelete(btn.dataset.id));
        });

        // Adiciona event listeners para visualizar comprovantes
        tbody.querySelectorAll('.attachment-indicator').forEach(indicator => {
            indicator.addEventListener('click', () => this.viewAttachment(indicator.dataset.id));
        });
    },

    /**
     * Abre modal para nova transação
     */
    openNewModal() {
        this.currentId = null;
        document.getElementById('modalTitle').textContent = 'Nova Transação';
        document.getElementById('transactionForm').reset();
        document.getElementById('formError').classList.add('d-none');

        // Esconde opções de despesa, transfer e subcategorias
        document.getElementById('expenseOptions').classList.add('d-none');
        document.getElementById('installmentFields').classList.add('d-none');
        document.getElementById('transferFields').classList.add('d-none');

        // Mostra campos padrão (Income/Expense)
        document.getElementById('categoryFields').classList.remove('d-none');
        document.getElementById('singleAccountField').classList.remove('d-none');

        document.getElementById('category').innerHTML = '<option value="">Selecione o tipo primeiro...</option>';
        document.getElementById('subcategory').innerHTML = '<option value="">Selecione...</option>';

        // Carrega contas
        this.populateAccountSelects();

        // Reseta comprovante
        this.resetAttachment();

        this.setDefaultDate();
        this.openModal('transactionModal');
    },

    /**
     * Abre modal para editar transação
     * @param {string} id - ID da transação
     */
    editTransaction(id) {
        const transaction = Storage.getTransactionById(id);
        if (!transaction) return;

        this.currentId = id;
        document.getElementById('modalTitle').textContent = 'Editar Transação';
        document.getElementById('formError').classList.add('d-none');

        // Preenche formulário
        document.getElementById('transactionId').value = id;

        // Populate accounts first
        this.populateAccountSelects();

        // Tipo
        const typeRadio = document.querySelector(`input[name="type"][value="${transaction.type}"]`);
        if (typeRadio) {
            typeRadio.checked = true;
            // Trigger change event to update fields
            typeRadio.dispatchEvent(new Event('change'));

            // Depois do change, categories são carregadas. Ajusta category
            this.updateFormCategories(transaction.type);
        }

        // Campos básicos
        document.getElementById('description').value = transaction.description;
        document.getElementById('value').value = transaction.value;
        document.getElementById('date').value = transaction.date;

        // Conta e Categoria
        if (transaction.type === 'transfer') {
            if (transaction.sourceAccountId) document.getElementById('sourceAccount').value = transaction.sourceAccountId;
            if (transaction.destinationAccountId) document.getElementById('destinationAccount').value = transaction.destinationAccountId;
        } else {
            if (transaction.accountId) document.getElementById('accountId').value = transaction.accountId;
            if (transaction.category) document.getElementById('category').value = transaction.category;

            // Atualiza subcategorias
            this.updateSubcategories(transaction.category);
            if (transaction.subcategory) {
                document.getElementById('subcategory').value = transaction.subcategory;
            }
        }

        // Campos de despesa
        if (transaction.type === 'expense') {
            if (transaction.dueDate) {
                document.getElementById('dueDate').value = transaction.dueDate;
            }
            document.getElementById('status').value = transaction.status || 'pending';
            document.getElementById('isFixed').checked = transaction.isFixed || false;

            if (transaction.isInstallment) {
                document.getElementById('isInstallment').checked = true;
                document.getElementById('installmentFields').classList.remove('d-none');
                document.getElementById('currentInstallment').value = transaction.currentInstallment || 1;
                document.getElementById('totalInstallments').value = transaction.totalInstallments || 12;
            }
        }

        // Carrega comprovante existente
        if (transaction.attachment) {
            this.attachmentData = transaction.attachment;
            this.showAttachmentPreview();
        } else {
            this.resetAttachment();
        }

        this.openModal('transactionModal');
    },

    /**
     * Salva transação (nova ou edição)
     * @param {Event} e - Evento do form
     */
    async saveTransaction(e) {
        e.preventDefault();

        const form = document.getElementById('transactionForm');
        const errorDiv = document.getElementById('formError');
        const errorMsg = document.getElementById('formErrorMessage');

        // Helper para mostrar erro
        const showError = (msg) => {
            errorDiv.classList.remove('d-none');
            errorMsg.textContent = msg;
        };

        // Coleta dados
        const formData = new FormData(form);
        const type = formData.get('type');
        const description = formData.get('description');
        const value = parseFloat(formData.get('value'));
        const date = formData.get('date');
        let category = formData.get('category');

        // Validações Básicas
        if (!type) return showError('Selecione o tipo da transação');
        if (!description || description.length < 2) return showError('Descrição deve ter pelo menos 2 caracteres');
        if (!value || value <= 0) return showError('Valor deve ser maior que zero');
        if (!date) return showError('Data é obrigatória');

        // Validações Específicas
        if (type === 'transfer') {
            const source = formData.get('sourceAccount');
            const dest = formData.get('destinationAccount');
            if (!source || !dest) return showError('Selecione contas de origem e destino');
            if (source === dest) return showError('Origem e destino devem ser diferentes');
            category = 'transfer';
        } else {
            if (!category) return showError('Categoria é obrigatória');
        }

        // Monta objeto base
        const transaction = {
            type,
            description,
            value,
            date,
            category,
            subcategory: formData.get('subcategory') || null,
            attachment: this.attachmentData || null,
            accountId: formData.get('accountId') || null,
            sourceAccountId: formData.get('sourceAccount') || null,
            destinationAccountId: formData.get('destinationAccount') || null,
            status: 'paid'
        };

        // Campos específicos de despesa
        if (type === 'expense') {
            transaction.dueDate = formData.get('dueDate') || null;
            transaction.status = formData.get('status') || 'pending';
            transaction.isFixed = document.getElementById('isFixed').checked;
            transaction.isInstallment = document.getElementById('isInstallment').checked;

            if (transaction.isInstallment) {
                transaction.currentInstallment = parseInt(formData.get('currentInstallment')) || 1;
                transaction.totalInstallments = parseInt(formData.get('totalInstallments')) || 12;
            }
        }

        try {
            if (this.currentId) {
                // UPDATE
                if (transaction.isInstallment && type === 'expense') {
                    transaction.currentInstallment = parseInt(formData.get('currentInstallment')) || 1;
                    transaction.totalInstallments = parseInt(formData.get('totalInstallments')) || 12;
                }
                await Storage.updateTransaction(this.currentId, transaction);
                this.showToast('Transação atualizada!', 'success');
            } else {
                // CREATE
                if (transaction.isInstallment && transaction.totalInstallments > 1 && type === 'expense') {
                    // Parcelamento
                    const totalParcelas = transaction.totalInstallments;
                    const baseDescription = transaction.description;
                    const [y, m, d] = transaction.date.split('-').map(Number);

                    for (let i = 0; i < totalParcelas; i++) {
                        const parcela = { ...transaction };
                        parcela.currentInstallment = i + 1;
                        parcela.description = `${baseDescription} (${parcela.currentInstallment}/${totalParcelas})`;
                        const dataParcela = new Date(y, m - 1 + i, d);
                        parcela.date = dataParcela.toISOString().split('T')[0];
                        parcela.dueDate = parcela.date;

                        await Storage.saveTransaction(parcela);

                        if (parcela.status === 'paid' && parcela.accountId) {
                            Storage.updateAccountBalance(parcela.accountId, -parcela.value);
                        }
                    }
                    this.showToast(`${totalParcelas} parcelas criadas!`, 'success');
                } else {
                    // Normal / Transfer
                    await Storage.saveTransaction(transaction);
                    this.showToast('Transação criada!', 'success');

                    // Atualiza Saldos
                    if (transaction.status === 'paid') {
                        if (type === 'transfer') {
                            Storage.updateAccountBalance(transaction.sourceAccountId, -value);
                            Storage.updateAccountBalance(transaction.destinationAccountId, value);
                        } else if (type === 'expense' && transaction.accountId) {
                            Storage.updateAccountBalance(transaction.accountId, -value);
                        } else if (type === 'income' && transaction.accountId) {
                            Storage.updateAccountBalance(transaction.accountId, value);
                        }
                    }
                }
            }

            this.closeModal('transactionModal');
            this.loadTransactions();

        } catch (error) {
            showError(error.message);
        }
    },

    /**
     * Abre modal de confirmação de exclusão
     * @param {string} id - ID da transação
     */
    confirmDelete(id) {
        this.deleteId = id;
        this.openModal('deleteModal');
    },

    /**
     * Exclui a transação
     */
    async deleteTransaction() {
        if (!this.deleteId) return;

        await Storage.deleteTransaction(this.deleteId);
        this.closeModal('deleteModal');
        this.loadTransactions();
        this.showToast('Transação excluída!', 'success');
        this.deleteId = null;
    },

    /**
     * Define data padrão como hoje
     */
    setDefaultDate() {
        const dateInput = document.getElementById('date');
        const monthInput = document.getElementById('filterMonth');
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = today.substring(0, 7);

        if (dateInput && !dateInput.value) {
            dateInput.value = today;
        }

        if (monthInput && !monthInput.value) {
            monthInput.value = currentMonth;
        }
    },

    /**
     * Limpa filtros
     */
    clearFilters() {
        document.getElementById('filterType').value = '';
        document.getElementById('filterCategory').value = '';
        document.getElementById('filterStatus').value = '';
        document.getElementById('filterMonth').value = '';
        this.loadTransactions();
    },

    /**
     * Abre um modal
     * @param {string} modalId - ID do modal
     */
    openModal(modalId) {
        document.getElementById(modalId).classList.add('open');
        document.body.style.overflow = 'hidden';
    },

    /**
     * Fecha um modal
     * @param {string} modalId - ID do modal
     */
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('open');
        document.body.style.overflow = '';
    },

    /**
     * Exibe toast de feedback
     * @param {string} message - Mensagem
     * @param {string} type - Tipo (success, error)
     */
    showToast(message, type = 'success') {
        // Cria toast se não existir
        let toast = document.getElementById('toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.className = `toast toast-${type} show`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    // ==========================================
    // 📎 GERENCIAMENTO DE COMPROVANTES
    // ==========================================

    /**
     * Configura handlers do dropzone de upload
     */
    setupAttachmentHandlers() {
        const dropzone = document.getElementById('attachmentDropzone');
        const fileInput = document.getElementById('attachmentInput');
        const removeBtn = document.getElementById('removeAttachment');

        if (!dropzone || !fileInput) return;

        // Click para abrir seletor
        dropzone.addEventListener('click', (e) => {
            if (e.target.id !== 'removeAttachment' && !e.target.closest('#removeAttachment')) {
                fileInput.click();
            }
        });

        // Quando arquivo é selecionado
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileUpload(e.target.files[0]);
            }
        });

        // Drag & Drop
        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        });

        dropzone.addEventListener('dragleave', () => {
            dropzone.classList.remove('dragover');
        });

        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                this.handleFileUpload(e.dataTransfer.files[0]);
            }
        });

        // Remover comprovante
        removeBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeAttachment();
        });

        // Modal de visualização
        document.getElementById('closeAttachmentModal')?.addEventListener('click', () => {
            this.closeModal('attachmentViewModal');
        });
        document.getElementById('closeAttachmentBtn')?.addEventListener('click', () => {
            this.closeModal('attachmentViewModal');
        });
    },

    /**
     * Processa arquivo de upload
     * @param {File} file - Arquivo selecionado
     */
    handleFileUpload(file) {
        // Validações
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            this.showToast('Formato inválido. Use JPG, PNG ou PDF.', 'error');
            return;
        }

        const maxSize = 2 * 1024 * 1024; // 2MB
        if (file.size > maxSize) {
            this.showToast('Arquivo muito grande. Máximo 2MB.', 'error');
            return;
        }

        // Lê arquivo como Base64
        const reader = new FileReader();
        reader.onload = (e) => {
            this.attachmentData = {
                name: file.name,
                type: file.type,
                size: file.size,
                data: e.target.result
            };

            this.showAttachmentPreview();
        };
        reader.readAsDataURL(file);
    },

    /**
     * Exibe preview do comprovante no formulário
     */
    showAttachmentPreview() {
        const dropzoneContent = document.getElementById('dropzoneContent');
        const dropzonePreview = document.getElementById('dropzonePreview');
        const previewImg = document.getElementById('attachmentPreviewImg');
        const previewName = document.getElementById('attachmentName');
        const previewSize = document.getElementById('attachmentSize');

        if (!this.attachmentData) return;

        // Esconde conteúdo padrão
        dropzoneContent.classList.add('d-none');
        dropzonePreview.classList.remove('d-none');

        // Atualiza preview
        if (this.attachmentData.type === 'application/pdf') {
            previewImg.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="60" x="25" font-size="50">📄</text></svg>');
        } else {
            previewImg.src = this.attachmentData.data;
        }

        previewName.textContent = this.attachmentData.name;
        previewSize.textContent = this.formatFileSize(this.attachmentData.size);
    },

    /**
     * Remove comprovante do formulário
     */
    removeAttachment() {
        this.attachmentData = null;

        const dropzoneContent = document.getElementById('dropzoneContent');
        const dropzonePreview = document.getElementById('dropzonePreview');
        const fileInput = document.getElementById('attachmentInput');

        dropzoneContent.classList.remove('d-none');
        dropzonePreview.classList.add('d-none');
        if (fileInput) fileInput.value = '';
    },

    /**
     * Reseta o dropzone para estado inicial
     */
    resetAttachment() {
        this.attachmentData = null;
        const dropzoneContent = document.getElementById('dropzoneContent');
        const dropzonePreview = document.getElementById('dropzonePreview');
        const fileInput = document.getElementById('attachmentInput');

        if (dropzoneContent) dropzoneContent.classList.remove('d-none');
        if (dropzonePreview) dropzonePreview.classList.add('d-none');
        if (fileInput) fileInput.value = '';
    },

    /**
     * Visualiza comprovante de uma transação
     * @param {string} transactionId - ID da transação
     */
    viewAttachment(transactionId) {
        const transaction = Storage.getTransactionById(transactionId);
        if (!transaction || !transaction.attachment) return;

        const viewImg = document.getElementById('attachmentViewImg');
        const downloadBtn = document.getElementById('downloadAttachmentBtn');

        if (transaction.attachment.type === 'application/pdf') {
            // Para PDF, abre em nova aba
            const pdfWindow = window.open();
            pdfWindow.document.write(`<embed src="${transaction.attachment.data}" width="100%" height="100%" type="application/pdf">`);
            return;
        }

        viewImg.src = transaction.attachment.data;
        downloadBtn.href = transaction.attachment.data;
        downloadBtn.download = transaction.attachment.name || 'comprovante';

        this.openModal('attachmentViewModal');
    },

    /**
     * Formata tamanho do arquivo
     * @param {number} bytes - Tamanho em bytes
     * @returns {string} Tamanho formatado
     */
    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    },

    /**
     * Exporta dados para CSV
     */
    exportCSV() {
        const type = document.getElementById('filterType')?.value;
        const category = document.getElementById('filterCategory')?.value;
        const status = document.getElementById('filterStatus')?.value;
        const monthInput = document.getElementById('filterMonth')?.value;

        let filters = {};
        if (type) filters.type = type;
        if (category) filters.category = category;
        if (status) filters.status = status;

        if (monthInput) {
            const [year, month] = monthInput.split('-');
            filters.month = parseInt(month);
            filters.year = parseInt(year);
        }

        const transactions = Storage.getTransactions(filters);

        if (transactions.length === 0) {
            this.showToast('Nenhuma transação para exportar.', 'error');
            return;
        }

        const headers = ['Data', 'Descricao', 'Categoria', 'Tipo', 'Valor', 'Status'];
        const csvContent = [
            headers.join(','),
            ...transactions.map(t => {
                const catObj = Storage.getCategoryById(t.category);
                const catName = t.type === 'transfer' ? 'Transferência' : (catObj?.name || t.category || '');

                return [
                    t.date,
                    `"${(t.description || '').replace(/"/g, '""')}"`,
                    `"${catName}"`,
                    t.type,
                    t.value,
                    t.status
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `transacoes_export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    },

    /**
     * Popula selects de contas
     */
    populateAccountSelects() {
        const accounts = Storage.getAccounts();
        const selects = ['accountId', 'sourceAccount', 'destinationAccount'];

        selects.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                // Guarda valor selecionado se houver (para edição)
                const currentVal = el.value;
                el.innerHTML = '<option value="">Selecione...</option>';
                accounts.forEach(acc => {
                    el.innerHTML += `<option value="${acc.id}">${acc.icon} ${acc.name} (${Storage.formatCurrency(acc.currentBalance)})</option>`;
                });

                // Restaura valor (importante para edit)
                if (currentVal) {
                    // Verifica se a conta ainda existe
                    if ([...el.options].some(o => o.value === currentVal)) {
                        el.value = currentVal;
                    }
                } else if (id === 'accountId' && accounts.length > 0 && !this.currentId) {
                    // Auto-seleciona a primeira conta para novas transações de receita/despesa
                    el.value = accounts[0].id;
                }
            }
        });
    },

    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Export buttons
        document.getElementById('exportCsvBtn')?.addEventListener('click', () => this.exportCSV());
        document.getElementById('printReportBtn')?.addEventListener('click', () => window.print());

        // Botões de nova transação
        document.getElementById('newTransactionBtn')?.addEventListener('click', () => this.openNewModal());
        document.getElementById('emptyNewBtn')?.addEventListener('click', () => this.openNewModal());

        // Fechar modais
        document.getElementById('closeModal')?.addEventListener('click', () => this.closeModal('transactionModal'));
        document.getElementById('cancelBtn')?.addEventListener('click', () => this.closeModal('transactionModal'));
        document.getElementById('closeDeleteModal')?.addEventListener('click', () => this.closeModal('deleteModal'));
        document.getElementById('cancelDeleteBtn')?.addEventListener('click', () => this.closeModal('deleteModal'));

        // Confirmar exclusão
        document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => this.deleteTransaction());

        // Submit do formulário
        document.getElementById('transactionForm')?.addEventListener('submit', (e) => this.saveTransaction(e));

        // Tipo de transação
        document.querySelectorAll('input[name="type"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const type = e.target.value;
                const transferFields = document.getElementById('transferFields');
                const categoryFields = document.getElementById('categoryFields');
                const singleAccountField = document.getElementById('singleAccountField');
                const expenseOptions = document.getElementById('expenseOptions');

                if (type === 'transfer') {
                    if (transferFields) transferFields.classList.remove('d-none');
                    if (categoryFields) categoryFields.classList.add('d-none');
                    if (singleAccountField) singleAccountField.classList.add('d-none');
                    if (expenseOptions) expenseOptions.classList.add('d-none');

                    // Validação
                    document.getElementById('category')?.removeAttribute('required');
                    document.getElementById('accountId')?.removeAttribute('required');
                    document.getElementById('sourceAccount')?.setAttribute('required', 'true');
                    document.getElementById('destinationAccount')?.setAttribute('required', 'true');

                } else {
                    if (transferFields) transferFields.classList.add('d-none');
                    if (categoryFields) categoryFields.classList.remove('d-none');
                    if (singleAccountField) singleAccountField.classList.remove('d-none');

                    this.updateFormCategories(type);

                    // Validação
                    document.getElementById('category')?.setAttribute('required', 'true');
                    document.getElementById('accountId')?.setAttribute('required', 'true');
                    document.getElementById('sourceAccount')?.removeAttribute('required');
                    document.getElementById('destinationAccount')?.removeAttribute('required');
                }
            });
        });

        // Categoria -> Subcategorias
        document.getElementById('category')?.addEventListener('change', (e) => {
            this.updateSubcategories(e.target.value);
        });

        // Toggle parcelamento
        document.getElementById('isInstallment')?.addEventListener('change', (e) => {
            document.getElementById('installmentFields').classList.toggle('d-none', !e.target.checked);
        });

        // Filtros
        document.getElementById('filterType')?.addEventListener('change', () => this.loadTransactions());
        document.getElementById('filterCategory')?.addEventListener('change', () => this.loadTransactions());
        document.getElementById('filterStatus')?.addEventListener('change', () => this.loadTransactions());
        document.getElementById('filterMonth')?.addEventListener('change', () => this.loadTransactions());
        document.getElementById('clearFilters')?.addEventListener('click', () => this.clearFilters());

        // Menu toggle mobile
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');
        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }

        // Fecha modal clicando fora
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('open');
                    document.body.style.overflow = '';
                }
            });
        });

        // Verifica se veio com ação de nova transação
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('action') === 'new') {
            this.openNewModal();
        }
    }
};

// Adiciona estilo do toast
const toastStyle = document.createElement('style');
toastStyle.textContent = `
  .toast {
    position: fixed;
    bottom: -100px;
    left: 50%;
    transform: translateX(-50%);
    padding: var(--space-3) var(--space-6);
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    z-index: 9999;
    transition: bottom var(--transition-normal);
  }

  .toast.show {
    bottom: var(--space-8);
  }

  .toast-success {
    border-color: var(--color-success);
    background: rgba(16, 185, 129, 0.1);
    color: var(--color-success);
  }

  .toast-error {
    border-color: var(--color-danger);
    background: rgba(239, 68, 68, 0.1);
    color: var(--color-danger);
  }
`;
document.head.appendChild(toastStyle);

// Inicializa quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    // Só inicializa se estiver na página de transações
    if (document.getElementById('transactionsTable')) {
        Transactions.init();
    }
});

// Exporta para uso global
window.Transactions = Transactions;
