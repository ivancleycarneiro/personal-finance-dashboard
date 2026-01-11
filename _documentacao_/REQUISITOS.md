# 📋 Documento de Requisitos - Personal Finance Dashboard

> Levantamento realizado em: 09/01/2026  
> Product Owner: Usuário  
> Analista: Antigravity AI

---

## 1. Visão Geral do Sistema

### 1.1 Objetivo Principal
Sistema de controle financeiro pessoal e familiar, com flexibilidade para adaptação a novos cenários de uso.

### 1.2 Público-Alvo
Qualquer pessoa que baixar o sistema. Acesso mediante cadastro obrigatório.

### 1.3 Modelo de Dados
Individual - cada usuário visualiza apenas seus próprios dados financeiros.

---

## 2. Requisitos Funcionais

### 2.1 Autenticação e Usuários

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF-01 | O sistema deve permitir cadastro via Google OAuth | Alta |
| RF-02 | O sistema deve permitir cadastro tradicional (email + senha) | Alta |
| RF-03 | O sistema deve permitir recuperação de senha via email Google | Média |
| RF-04 | Cada usuário deve ter acesso apenas aos seus dados | Alta |

### 2.2 Gestão de Transações

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF-05 | O sistema deve permitir cadastro de receitas | Alta |
| RF-06 | O sistema deve permitir cadastro de despesas fixas | Alta |
| RF-07 | O sistema deve permitir cadastro de despesas variáveis | Alta |
| RF-08 | O sistema deve permitir cadastro de transferências entre contas | Média |
| RF-09 | O sistema deve controlar despesas parceladas/financiamentos | Alta |
| RF-10 | O sistema deve ajustar gráficos para parcelas automaticamente | Alta |

### 2.3 Categorização

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF-11 | O sistema deve ter categorias pré-definidas | Alta |
| RF-12 | O sistema deve suportar subcategorias | Alta |

#### Categorias Definidas:

| Categoria | Subcategorias |
|-----------|---------------|
| 🍔 Alimentação | Restaurante, Supermercado, Delivery |
| 🚗 Transporte | Impostos, Combustível, Uber, Manutenção |
| 🏠 Moradia | Parcela, Condomínio, Contas Fixas, Taxas e Impostos |
| 💊 Saúde | Farmácia, Plano de Saúde, Consultas |
| 🎮 Lazer | Streaming, Jogos, Viagens |
| 📚 Educação | Cursos, Livros, Material |
| 👕 Vestuário | - |
| 💳 Financeiro | Taxas, Juros, Investimentos |
| 📦 Outros | - |

### 2.4 Dashboard e Visualização

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF-13 | O sistema deve exibir resumo de contas atrasadas | Alta |
| RF-14 | O sistema deve exibir próxima conta a vencer | Alta |
| RF-15 | O sistema deve exibir mensagem de "Saúde Financeira" baseada no saldo | Alta |
| RF-16 | O sistema deve exibir % faltando para meta de economia | Alta |
| RF-17 | O sistema deve exibir gráfico de pizza (gastos por categoria) | Alta |
| RF-18 | O sistema deve exibir gráfico de barras (comparativo mensal) | Alta |
| RF-19 | O sistema deve exibir gráfico de linha (evolução temporal) | Média |
| RF-20 | O sistema deve exibir saldo/balanço atual | Alta |
| RF-21 | O usuário deve poder escolher o tipo de visualização preferido | Média |

### 2.5 Metas e Orçamentos

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF-22 | O sistema deve permitir definir orçamento mensal por categoria | Média |
| RF-23 | O sistema deve permitir criar metas de economia | Média |
| RF-24 | O sistema deve enviar alertas quando orçamento estiver próximo do limite | Média |

### 2.6 Contas/Carteiras

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF-25 | O sistema deve permitir cadastro de contas (corrente, poupança, carteira, cartão) | Média |

---

## 3. Requisitos Não-Funcionais

### 3.1 Plataforma e Tecnologia

| ID | Requisito |
|----|-----------|
| RNF-01 | A aplicação inicial será Web (navegador) para Windows |
| RNF-02 | Planos futuros incluem versão Mobile (Android/iOS) |
| RNF-03 | O sistema requer conexão com internet |
| RNF-04 | Dados serão armazenados localmente para testes (MVP) |
| RNF-05 | Migração para servidor/nuvem em versão futura |

### 3.2 Usabilidade

| ID | Requisito |
|----|-----------|
| RNF-06 | Interface intuitiva e amigável |
| RNF-07 | Design responsivo (adaptável a diferentes telas) |
| RNF-08 | Mensagens claras de feedback ao usuário |

### 3.3 Segurança

| ID | Requisito |
|----|-----------|
| RNF-09 | Senhas devem ser armazenadas de forma segura (hash) |
| RNF-10 | Sessão do usuário deve expirar após inatividade |
| RNF-11 | Dados financeiros são privados por usuário |

---

## 4. MVP - Minimum Viable Product

As 3 funcionalidades essenciais para a primeira versão:

1. **Cadastro de Usuário** (Google OAuth + tradicional)
2. **Cadastro de Receitas e Despesas**
3. **Visualização Gráfica Básica**

---

## 5. Cronograma

| Marco | Data |
|-------|------|
| Início do Projeto | 09/01/2026 |
| Fim da Sprint 1 | 14/01/2026 |
| Prazo Sprint 1 | 5 dias |

---

## 6. Aprovações

| Papel | Nome | Data |
|-------|------|------|
| Product Owner | Usuário | 09/01/2026 |
| Analista | Antigravity AI | 09/01/2026 |

---

*Documento gerado automaticamente durante sessão de levantamento de requisitos.*
