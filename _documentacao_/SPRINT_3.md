# Planejamento da Sprint 3

**Objetivo:** Conectar as contas através de transferências e implementar funcionalidades de inteligência financeira (Orçamentos e Relatórios).

**Duração Estimada:** 5 dias
**Status:** ✅ Concluído

---

## 📋 Backlog da Sprint

| ID | História de Usuário | Prioridade | Status | Story Points |
|:---|:---|:---|:---|:---|
| **US-011** | **Transferência entre Contas** | 🔴 Alta | ✅ Concluído | 5 |
| **US-009** | **Orçamento Mensal (Budgets)** | 🔴 Alta | ✅ Concluído | 8 |
| **US-021** | **Exportar Relatórios** | 🟡 Média | ✅ Concluído | 3 |
| **US-022** | **Modo Claro (Light Mode)** | 🟢 Baixa | ✅ Concluído | 2 |

---

## 📅 Roteiro de Execução

### Dia 1: Fluxo de Caixa Real (US-011)
- [x] Atualizar `storage.js` para suportar tipo `transfer`.
- [x] Criar lógica de atualização dupla de saldo (Origem/Destino).
- [x] Atualizar Interface de Nova Transação para incluir opção "Transferência".
- [x] Adaptar Dashboard para não duplicar valores de transferências nos totais.

### Dia 2-3: Controle de Gastos (US-009)
- [x] Criar entidade `Budget` no Storage.
- [x] Interface para definir limite de gastos por categoria.
- [x] Indicadores visuais de progresso do orçamento (Barra de progresso nas categorias).

### Dia 4: Relatórios e Exportação (US-021)
- [x] Implementar geração de CSV das transações.
- [x] Implementar geração de PDF básico do resumo mensal.

### Dia 5: Polimento e Temas (US-022)
- [x] Implementar toggle de tema Claro/Escuro.
- [x] Revisão final e testes de regressão.

---

## ✅ Definição de Pronto (DoD)
1. Funcionalidades implementadas conforme critérios de aceitação.
2. Não quebrar funcionalidades existentes (Regressão).
3. Design consistente com o sistema.
4. Testado no navegador.
