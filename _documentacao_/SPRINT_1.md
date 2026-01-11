# 🏃 Sprint 1 - Personal Finance Dashboard

> **Objetivo:** Entregar o MVP funcional com infraestrutura, autenticação e funcionalidades básicas  
> **Duração:** 5 dias  
> **Início:** 09/01/2026  
> **Fim Previsto:** 14/01/2026

---

## 🎯 Meta da Sprint

Entregar uma aplicação web funcional onde o usuário possa:
1. Se cadastrar e fazer login (Google + tradicional)
2. Registrar receitas e despesas
3. Visualizar um dashboard com resumo financeiro e gráficos

---

## 📋 Sprint Backlog

### Dia 1: Infraestrutura e Setup

| ID | Tarefa | Tipo | Estimativa | Status |
|----|--------|------|------------|--------|
| T-001 | Criar estrutura de pastas do projeto | Setup | 0.5h | ✅ Concluído |
| T-002 | Configurar HTML base e CSS inicial | Setup | 1h | ✅ Concluído |
| T-003 | Criar design system (cores, tipografia, variáveis) | Design | 1h | ✅ Concluído |
| T-004 | Implementar layout responsivo base | Frontend | 1h | ✅ Concluído |
| T-005 | Criar componentes base (botões, inputs, cards) | Frontend | 2h | ✅ Concluído |

### Dia 2: Autenticação

| ID | Tarefa | Tipo | Estimativa | Status |
|----|--------|------|------------|--------|
| T-006 | Criar página de Login | Frontend | 1.5h | ✅ Concluído |
| T-007 | Criar página de Cadastro | Frontend | 1.5h | ✅ Concluído |
| T-008 | Implementar lógica de cadastro tradicional | Frontend | 1h | ✅ Concluído |
| T-009 | Implementar lógica de login | Frontend | 1h | ✅ Concluído |
| T-010 | Configurar Local Storage para usuários (MVP) | Frontend | 1h | ✅ Concluído |
| T-011 | Implementar botão Google OAuth (simulado MVP) | Frontend | 1h | ✅ Concluído |

### Dia 3: CRUD de Transações

| ID | Tarefa | Tipo | Estimativa | Status |
|----|--------|------|------------|--------|
| T-012 | Criar página de listagem de transações | Frontend | 2h | ✅ Concluído |
| T-013 | Criar modal/formulário de nova transação | Frontend | 2h | ✅ Concluído |
| T-014 | Implementar cadastro de receita | Frontend | 1h | ✅ Concluído |
| T-015 | Implementar cadastro de despesa | Frontend | 1h | ✅ Concluído |
| T-016 | Implementar lógica de categorias/subcategorias | Frontend | 1h | ✅ Concluído |

### Dia 4: CRUD de Transações (cont.) + Dashboard

| ID | Tarefa | Tipo | Estimativa | Status |
|----|--------|------|------------|--------|
| T-017 | Implementar edição de transação | Frontend | 1h | ✅ Concluído |
| T-018 | Implementar exclusão de transação | Frontend | 0.5h | ✅ Concluído |
| T-019 | Implementar filtros na listagem | Frontend | 1h | ✅ Concluído |
| T-020 | Criar página do Dashboard | Frontend | 2h | ✅ Concluído |
| T-021 | Implementar cards de resumo (saldo, receitas, despesas) | Frontend | 1h | ✅ Concluído |
| T-022 | Implementar mensagem de saúde financeira | Frontend | 0.5h | ✅ Concluído |

### Dia 5: Dashboard (cont.) + Polimento

| ID | Tarefa | Tipo | Estimativa | Status |
|----|--------|------|------------|--------|
| T-023 | Implementar seção de contas atrasadas | Frontend | 1h | ✅ Concluído |
| T-024 | Implementar card de próxima conta a vencer | Frontend | 1h | ✅ Concluído |
| T-025 | Integrar Chart.js e criar gráfico de pizza | Frontend | 2h | ✅ Concluído |
| T-026 | Testes manuais de todas as funcionalidades | QA | 1h | ✅ Concluído |
| T-027 | Correções de bugs e ajustes finais | Fix | 1h | 🔄 Em progresso |
| T-028 | Documentação de uso básico | Docs | 1h | ⬜ A fazer |

---

## 📊 User Stories da Sprint

| US | Título | Story Points | Tarefas |
|----|--------|--------------|---------|
| US-001 | Cadastro com Google OAuth | 8 | T-011 |
| US-002 | Cadastro Tradicional | 5 | T-007, T-008, T-010 |
| US-003 | Login no Sistema | 3 | T-006, T-009, T-010 |
| US-005 | Cadastrar Receita | 5 | T-013, T-014, T-016 |
| US-006 | Cadastrar Despesa | 5 | T-013, T-015, T-016 |
| US-008 | Editar Transação | 3 | T-017 |
| US-009 | Excluir Transação | 2 | T-018 |
| US-010 | Listar Transações | 5 | T-012, T-019 |
| US-012 | Dashboard Principal | 8 | T-020, T-021 |
| US-013 | Mensagem Saúde Financeira | 3 | T-022 |
| US-014 | Alerta Contas Atrasadas | 3 | T-023 |
| US-015 | Próxima Conta a Vencer | 2 | T-024 |
| US-016 | Gráfico de Pizza | 5 | T-025 |

**Total:** 52 Story Points

---

## 🏗️ Arquitetura MVP

```
src/
├── index.html              # Página principal (Dashboard)
├── login.html              # Página de login
├── cadastro.html           # Página de cadastro
├── transacoes.html         # Página de transações
├── styles/
│   ├── main.css            # Estilos globais
│   ├── variables.css       # Variáveis CSS (cores, fontes)
│   ├── components.css      # Componentes reutilizáveis
│   └── pages.css           # Estilos específicos de páginas
├── js/
│   ├── app.js              # Lógica principal
│   ├── auth.js             # Autenticação
│   ├── transactions.js     # CRUD de transações
│   ├── dashboard.js        # Lógica do dashboard
│   ├── charts.js           # Configuração de gráficos
│   └── storage.js          # Gerenciamento de Local Storage
└── assets/
    ├── icons/              # Ícones do sistema
    └── images/             # Imagens
```

---

## 🎨 Design System

### Paleta de Cores

| Uso | Cor | Hex |
|-----|-----|-----|
| Primária | Azul | #3B82F6 |
| Sucesso/Receita | Verde | #10B981 |
| Perigo/Despesa | Vermelho | #EF4444 |
| Alerta | Amarelo | #F59E0B |
| Background | Cinza Escuro | #1F2937 |
| Card Background | Cinza | #374151 |
| Texto | Branco | #F9FAFB |
| Texto Secundário | Cinza Claro | #9CA3AF |

### Tipografia

- **Fonte Principal:** Inter (Google Fonts)
- **Títulos:** 600 (Semi-bold)
- **Corpo:** 400 (Regular)

---

## ✅ Definition of Done

Uma tarefa é considerada **DONE** quando:

- [ ] Código implementado e funcionando
- [ ] Testado manualmente no navegador
- [ ] Responsivo (funciona em desktop e mobile)
- [ ] Sem erros no console do navegador
- [ ] Código limpo e comentado quando necessário

---

## 🔄 Cerimônias

| Cerimônia | Frequência | Duração |
|-----------|------------|---------|
| Daily | Início de cada dia de trabalho | 5 min |
| Review | Ao final da Sprint | 30 min |

---

## 📝 Notas e Decisões

- **MVP com Local Storage:** Dados serão salvos no navegador para simplificar a primeira versão
- **Google OAuth Simulado:** No MVP, o botão de Google irá simular o login (implementação real na Sprint 2)
- **Sem Backend:** A Sprint 1 é 100% frontend, sem necessidade de servidor

---

*Documento atualizado conforme progresso da Sprint.*
