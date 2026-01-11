# 📋 Product Backlog - Personal Finance Dashboard

> **Projeto:** Personal Finance Dashboard  
> **Product Owner:** Usuário  
> **Última Atualização:** 09/01/2026

---

## 📊 Resumo do Backlog

| Épico | User Stories | Story Points |
|-------|--------------|--------------|
| Épico 1: Autenticação | 4 | 21 |
| Épico 2: Transações | 6 | 34 |
| Épico 3: Dashboard | 7 | 29 |
| Épico 4: Metas e Orçamentos | 4 | 21 |
| Épico 5: Contas | 2 | 8 |
| **TOTAL** | **23** | **113** |

---

## 🔐 Épico 1: Autenticação e Usuários

### US-001: Cadastro com Google OAuth
**Como** usuário novo,  
**Quero** me cadastrar usando minha conta Google,  
**Para que** eu possa acessar o sistema de forma rápida e segura.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 8 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Botão "Entrar com Google" visível na tela de login
- [ ] Integração com Google OAuth 2.0 funcional
- [ ] Após autenticação, usuário é redirecionado ao dashboard
- [ ] Dados básicos do Google (nome, email, foto) são salvos no perfil

---

### US-002: Cadastro Tradicional (Email/Senha)
**Como** usuário novo,  
**Quero** me cadastrar com email e senha,  
**Para que** eu tenha uma alternativa ao login com Google.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 5 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Formulário de cadastro com campos: nome, email, senha, confirmar senha
- [ ] Validação de email único
- [ ] Senha com mínimo de 6 caracteres
- [ ] Confirmação de senha deve coincidir
- [ ] Mensagem de sucesso após cadastro
- [ ] Redirecionamento para login

---

### US-003: Login no Sistema
**Como** usuário cadastrado,  
**Quero** fazer login no sistema,  
**Para que** eu possa acessar minhas finanças.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 3 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Formulário de login com email e senha
- [ ] Opção "Entrar com Google"
- [ ] Validação de credenciais
- [ ] Mensagem de erro para credenciais inválidas
- [ ] Redirecionamento para dashboard após login bem-sucedido

---

### US-004: Recuperação de Senha
**Como** usuário que esqueceu a senha,  
**Quero** recuperar minha senha via email,  
**Para que** eu possa voltar a acessar o sistema.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 2 |

**Critérios de Aceitação:**
- [ ] Link "Esqueci minha senha" na tela de login
- [ ] Formulário para inserir email
- [ ] Email de recuperação enviado (simulado no MVP)
- [ ] Link para redefinição de senha
- [ ] Nova senha salva com sucesso

---

## 💰 Épico 2: Gestão de Transações

### US-005: Cadastrar Receita
**Como** usuário,  
**Quero** cadastrar minhas receitas (salário, freelance, etc),  
**Para que** eu possa controlar meu dinheiro entrando.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 5 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Formulário com campos: descrição, valor, data, categoria, conta
- [ ] Valor aceita apenas números positivos
- [ ] Data com seletor de calendário
- [ ] Categoria selecionável (dropdown)
- [ ] Receita salva e aparece na listagem
- [ ] Mensagem de confirmação

---

### US-006: Cadastrar Despesa
**Como** usuário,  
**Quero** cadastrar minhas despesas,  
**Para que** eu possa controlar meu dinheiro saindo.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 5 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Formulário com campos: descrição, valor, data, categoria, subcategoria, conta
- [ ] Campo para marcar como despesa fixa ou variável
- [ ] Data de vencimento
- [ ] Status: Pago / Pendente
- [ ] Despesa salva e aparece na listagem

---

### US-007: Cadastrar Despesa Parcelada
**Como** usuário,  
**Quero** cadastrar despesas parceladas ou financiamentos,  
**Para que** o sistema controle automaticamente as parcelas.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 8 |
| Sprint | 2 |

**Critérios de Aceitação:**
- [ ] Campo para número de parcelas
- [ ] Campo para parcela atual (ex: 3/12)
- [ ] Sistema gera automaticamente as parcelas futuras
- [ ] Cada parcela aparece no mês correspondente
- [ ] Gráficos refletem as parcelas distribuídas

---

### US-008: Editar Transação
**Como** usuário,  
**Quero** editar uma transação existente,  
**Para que** eu possa corrigir erros ou atualizar informações.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 3 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Botão de editar em cada transação
- [ ] Formulário preenchido com dados atuais
- [ ] Alterações salvas com sucesso
- [ ] Dashboard atualizado refletindo mudanças

---

### US-009: Excluir Transação
**Como** usuário,  
**Quero** excluir uma transação,  
**Para que** eu possa remover lançamentos incorretos.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 2 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Botão de excluir em cada transação
- [ ] Confirmação antes de excluir ("Tem certeza?")
- [ ] Transação removida da listagem
- [ ] Dashboard atualizado

---

### US-010: Listar Transações
**Como** usuário,  
**Quero** ver a lista de todas as minhas transações,  
**Para que** eu tenha uma visão geral dos meus lançamentos.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 5 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Tabela com colunas: Data, Descrição, Categoria, Valor, Status
- [ ] Filtro por período (mês/ano)
- [ ] Filtro por tipo (receita/despesa)
- [ ] Filtro por categoria
- [ ] Ordenação por data ou valor
- [ ] Valores de receita em verde, despesa em vermelho

---

### US-011: Transferência entre Contas
**Como** usuário,  
**Quero** registrar transferências entre minhas contas,  
**Para que** eu mantenha o controle do dinheiro movimentado.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 3 |

**Critérios de Aceitação:**
- [ ] Formulário com: conta origem, conta destino, valor, data
- [ ] Saldo da conta origem diminui
- [ ] Saldo da conta destino aumenta
- [ ] Registro aparece no extrato de ambas as contas

---

## 📊 Épico 3: Dashboard e Visualização

### US-012: Dashboard Principal
**Como** usuário,  
**Quero** ver um dashboard com resumo das minhas finanças,  
**Para que** eu entenda rapidamente minha situação financeira.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 8 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Card com saldo atual
- [ ] Card com total de receitas do mês
- [ ] Card com total de despesas do mês
- [ ] Layout responsivo e visualmente atraente

---

### US-013: Mensagem de Saúde Financeira
**Como** usuário,  
**Quero** ver uma mensagem sobre minha saúde financeira,  
**Para que** eu saiba se estou no caminho certo.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 3 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Mensagem baseada no saldo (positivo/negativo)
- [ ] Saldo positivo: "Sua saúde financeira está ótima! 💚"
- [ ] Saldo zerado: "Atenção! Seu saldo está zerado. ⚠️"
- [ ] Saldo negativo: "Cuidado! Você está no vermelho. 🔴"
- [ ] Ícone/emoji correspondente ao status

---

### US-014: Alerta de Contas Atrasadas
**Como** usuário,  
**Quero** ver quais contas estão atrasadas,  
**Para que** eu possa quitá-las o mais rápido possível.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 3 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Seção destacada com contas vencidas (status pendente + data < hoje)
- [ ] Lista com: descrição, valor, dias de atraso
- [ ] Destaque visual em vermelho
- [ ] Link para marcar como pago

---

### US-015: Próxima Conta a Vencer
**Como** usuário,  
**Quero** ver qual é a próxima conta a vencer,  
**Para que** eu me prepare para pagá-la.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 2 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Card mostrando próxima despesa pendente
- [ ] Informações: descrição, valor, data de vencimento, dias restantes
- [ ] Destaque visual (amarelo se < 3 dias, verde se > 3 dias)

---

### US-016: Gráfico de Pizza (Gastos por Categoria)
**Como** usuário,  
**Quero** ver um gráfico de pizza dos meus gastos por categoria,  
**Para que** eu entenda onde estou gastando mais.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 5 |
| Sprint | 1 |

**Critérios de Aceitação:**
- [ ] Gráfico de pizza com todas as categorias de despesa
- [ ] Cores distintas para cada categoria
- [ ] Legenda com nome da categoria e porcentagem
- [ ] Tooltip ao passar o mouse mostrando valor
- [ ] Filtro por mês

---

### US-017: Gráfico de Barras (Comparativo Mensal)
**Como** usuário,  
**Quero** ver um gráfico de barras comparando receitas x despesas,  
**Para que** eu compare meus ganhos e gastos mensais.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 5 |
| Sprint | 2 |

**Critérios de Aceitação:**
- [ ] Gráfico de barras com meses no eixo X
- [ ] Barras de receita (verde) e despesa (vermelho) lado a lado
- [ ] Últimos 6 meses por padrão
- [ ] Tooltip com valores

---

### US-018: Gráfico de Linha (Evolução Temporal)
**Como** usuário,  
**Quero** ver um gráfico de linha da evolução do meu saldo,  
**Para que** eu acompanhe a tendência das minhas finanças.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 2 |

**Critérios de Aceitação:**
- [ ] Gráfico de linha com dias/meses no eixo X
- [ ] Saldo acumulado no eixo Y
- [ ] Linha verde para saldo positivo, vermelha para negativo
- [ ] Período selecionável

---

### US-019: Indicador de Meta de Economia
**Como** usuário,  
**Quero** ver quanto falta para atingir minha meta de economia,  
**Para que** eu me mantenha motivado.

| Campo | Valor |
|-------|-------|
| Prioridade | 🔴 Alta |
| Story Points | 3 |
| Sprint | 2 |

**Critérios de Aceitação:**
- [ ] Barra de progresso visual
- [ ] Porcentagem atingida
- [ ] Valor atual vs valor da meta
- [ ] Mensagem motivacional

---

## 🎯 Épico 4: Metas e Orçamentos

### US-020: Definir Orçamento por Categoria
**Como** usuário,  
**Quero** definir um orçamento máximo para cada categoria,  
**Para que** eu controle meus gastos.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 3 |

**Critérios de Aceitação:**
- [ ] Tela para configurar orçamentos
- [ ] Campo de valor para cada categoria
- [ ] Orçamentos salvos por mês
- [ ] Visualização do quanto já gastou vs orçamento

---

### US-021: Criar Meta de Economia
**Como** usuário,  
**Quero** criar metas de economia com prazo,  
**Para que** eu poupe para objetivos específicos.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 3 |

**Critérios de Aceitação:**
- [ ] Formulário: nome da meta, valor alvo, data limite
- [ ] Possibilidade de adicionar depósitos à meta
- [ ] Progresso calculado automaticamente
- [ ] Lista de metas ativas

---

### US-022: Alertas de Orçamento
**Como** usuário,  
**Quero** receber alertas quando estiver gastando demais,  
**Para que** eu não estoure o orçamento.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 3 |

**Critérios de Aceitação:**
- [ ] Notificação quando atingir 80% do orçamento
- [ ] Notificação quando estourar o orçamento
- [ ] Indicador visual nas categorias (verde/amarelo/vermelho)
- [ ] Resumo de categorias no limite

---

### US-023: Relatório de Orçamento
**Como** usuário,  
**Quero** ver um relatório de orçamento vs realizado,  
**Para que** eu analise minha disciplina financeira.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟢 Baixa |
| Story Points | 5 |
| Sprint | 4 |

**Critérios de Aceitação:**
- [ ] Tabela com: Categoria, Orçamento, Gasto Real, Diferença
- [ ] Destaque para categorias estouradas
- [ ] Filtro por mês
- [ ] Total geral

---

## 💳 Épico 5: Contas e Carteiras

### US-024: Cadastrar Conta/Carteira
**Como** usuário,  
**Quero** cadastrar minhas contas bancárias e carteiras,  
**Para que** eu organize minhas finanças por origem.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟡 Média |
| Story Points | 5 |
| Sprint | 2 |

**Critérios de Aceitação:**
- [ ] Formulário: nome, tipo (corrente, poupança, carteira, cartão), saldo inicial
- [ ] Lista de contas cadastradas
- [ ] Saldo atualizado automaticamente com transações
- [ ] Ícone/cor por tipo de conta

---

### US-025: Extrato por Conta
**Como** usuário,  
**Quero** ver o extrato de cada conta separadamente,  
**Para que** eu acompanhe as movimentações.

| Campo | Valor |
|-------|-------|
| Prioridade | 🟢 Baixa |
| Story Points | 3 |
| Sprint | 3 |

**Critérios de Aceitação:**
- [ ] Filtro por conta na listagem de transações
- [ ] Saldo da conta no topo
- [ ] Histórico de entradas e saídas

---

## 📅 Planejamento de Sprints

### Sprint 1 (5 dias) - MVP
- US-001: Cadastro com Google OAuth
- US-002: Cadastro Tradicional
- US-003: Login no Sistema
- US-005: Cadastrar Receita
- US-006: Cadastrar Despesa
- US-008: Editar Transação
- US-009: Excluir Transação
- US-010: Listar Transações
- US-012: Dashboard Principal
- US-013: Mensagem de Saúde Financeira
- US-014: Alerta de Contas Atrasadas
- US-015: Próxima Conta a Vencer
- US-016: Gráfico de Pizza

**Total Sprint 1:** 52 Story Points

### Sprint 2 - Dashboard Completo
- US-004: Recuperação de Senha
- US-007: Despesas Parceladas
- US-017: Gráfico de Barras
- US-018: Gráfico de Linha
- US-019: Indicador de Meta
- US-024: Cadastrar Conta

### Sprint 3 - Metas e Orçamentos
- US-011: Transferência entre Contas
- US-020: Orçamento por Categoria
- US-021: Metas de Economia
- US-022: Alertas de Orçamento
- US-025: Extrato por Conta

### Sprint 4 - Refinamentos
- US-023: Relatório de Orçamento
- Melhorias de UX
- Testes e correções

---

## 📝 Legenda

| Prioridade | Significado |
|------------|-------------|
| 🔴 Alta | Essencial para o MVP |
| 🟡 Média | Importante, mas pode esperar |
| 🟢 Baixa | Nice to have |

| Story Points | Complexidade |
|--------------|--------------|
| 1-2 | Muito simples |
| 3 | Simples |
| 5 | Médio |
| 8 | Complexo |
| 13+ | Muito complexo |

---

*Documento vivo - atualizado conforme evolução do projeto.*
