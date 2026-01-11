# 📊 Diagramas do Sistema - Personal Finance Dashboard

> **Projeto:** Personal Finance Dashboard  
> **Data:** 09/01/2026  
> **Versão:** 1.0

---

## Índice

1. [Diagrama de Contexto](#1-diagrama-de-contexto)
2. [Diagrama de Casos de Uso](#2-diagrama-de-casos-de-uso)
3. [Diagrama de Arquitetura](#3-diagrama-de-arquitetura-do-sistema)
4. [Diagrama de Entidades (ER)](#4-diagrama-de-entidades-er)
5. [Diagrama de Fluxo - Autenticação](#5-diagrama-de-fluxo---autenticação)
6. [Diagrama de Fluxo - Transações](#6-diagrama-de-fluxo---transações)
7. [Diagrama de Estados - Despesa](#7-diagrama-de-estados---despesa)

---

## 1. Diagrama de Contexto

> Visão de alto nível do sistema e suas interações externas.

```mermaid
graph TB
    subgraph "Sistema Personal Finance"
        PFD[("💰 Personal Finance<br/>Dashboard")]
    end
    
    U1[("👤 Usuário")]
    U2[("👨‍👩‍👧‍👦 Família")]
    
    G[("🔐 Google OAuth<br/>API")]
    LS[("💾 Local Storage<br/>Browser")]
    DB[("🗄️ Banco de Dados<br/>Futuro")]
    
    U1 -->|"Cadastro/Login<br/>Transações<br/>Visualizações"| PFD
    U2 -->|"Acesso Individual"| PFD
    
    PFD -->|"Autenticação"| G
    PFD -->|"Persistência MVP"| LS
    PFD -.->|"Persistência Futura"| DB
    
    style PFD fill:#3B82F6,stroke:#1E40AF,color:#fff
    style U1 fill:#10B981,stroke:#047857,color:#fff
    style U2 fill:#10B981,stroke:#047857,color:#fff
    style G fill:#EF4444,stroke:#B91C1C,color:#fff
    style LS fill:#F59E0B,stroke:#B45309,color:#fff
    style DB fill:#6B7280,stroke:#374151,color:#fff
```

### Descrição:
- **Usuários:** Pessoas físicas que utilizam o sistema para controle financeiro
- **Google OAuth:** Serviço externo para autenticação
- **Local Storage:** Persistência de dados no navegador (MVP)
- **Banco de Dados:** Persistência futura em servidor

---

## 2. Diagrama de Casos de Uso

> Funcionalidades do sistema na perspectiva do usuário.

```mermaid
graph LR
    subgraph "Atores"
        U(("👤 Usuário<br/>Autenticado"))
        V(("👥 Visitante"))
    end
    
    subgraph "Sistema Personal Finance Dashboard"
        subgraph "📱 Autenticação"
            UC1[/"UC-01: Cadastrar-se<br/>com Google"/]
            UC2[/"UC-02: Cadastrar-se<br/>Tradicional"/]
            UC3[/"UC-03: Fazer Login"/]
            UC4[/"UC-04: Recuperar<br/>Senha"/]
            UC5[/"UC-05: Fazer Logout"/]
        end
        
        subgraph "💰 Transações"
            UC6[/"UC-06: Cadastrar<br/>Receita"/]
            UC7[/"UC-07: Cadastrar<br/>Despesa"/]
            UC8[/"UC-08: Cadastrar Despesa<br/>Parcelada"/]
            UC9[/"UC-09: Editar<br/>Transação"/]
            UC10[/"UC-10: Excluir<br/>Transação"/]
            UC11[/"UC-11: Listar<br/>Transações"/]
            UC12[/"UC-12: Filtrar<br/>Transações"/]
        end
        
        subgraph "📊 Dashboard"
            UC13[/"UC-13: Visualizar<br/>Dashboard"/]
            UC14[/"UC-14: Ver Saúde<br/>Financeira"/]
            UC15[/"UC-15: Ver Contas<br/>Atrasadas"/]
            UC16[/"UC-16: Ver Gráfico<br/>Pizza"/]
            UC17[/"UC-17: Ver Gráfico<br/>Barras"/]
            UC18[/"UC-18: Ver Gráfico<br/>Linha"/]
        end
        
        subgraph "🎯 Metas"
            UC19[/"UC-19: Definir<br/>Orçamento"/]
            UC20[/"UC-20: Criar Meta<br/>Economia"/]
            UC21[/"UC-21: Ver Progresso<br/>Meta"/]
        end
    end
    
    V --> UC1
    V --> UC2
    V --> UC3
    V --> UC4
    
    U --> UC5
    U --> UC6
    U --> UC7
    U --> UC8
    U --> UC9
    U --> UC10
    U --> UC11
    U --> UC12
    U --> UC13
    U --> UC14
    U --> UC15
    U --> UC16
    U --> UC17
    U --> UC18
    U --> UC19
    U --> UC20
    U --> UC21
```

---

## 2.1 Detalhamento dos Casos de Uso Principais

### UC-01: Cadastrar-se com Google

| Campo | Descrição |
|-------|-----------|
| **Ator Principal** | Visitante |
| **Pré-condições** | Usuário possui conta Google |
| **Fluxo Principal** | 1. Visitante clica em "Entrar com Google"<br/>2. Sistema redireciona para tela do Google<br/>3. Usuário autoriza acesso<br/>4. Sistema recebe dados do Google<br/>5. Sistema cria conta e autentica usuário<br/>6. Sistema redireciona para Dashboard |
| **Fluxo Alternativo** | 3a. Usuário cancela autorização → Sistema exibe mensagem |
| **Pós-condições** | Usuário autenticado no sistema |

### UC-06: Cadastrar Receita

| Campo | Descrição |
|-------|-----------|
| **Ator Principal** | Usuário Autenticado |
| **Pré-condições** | Usuário logado no sistema |
| **Fluxo Principal** | 1. Usuário acessa tela de transações<br/>2. Usuário clica em "Nova Receita"<br/>3. Sistema exibe formulário<br/>4. Usuário preenche: descrição, valor, data, categoria<br/>5. Usuário confirma<br/>6. Sistema valida e salva<br/>7. Sistema atualiza listagem e dashboard |
| **Fluxo Alternativo** | 6a. Dados inválidos → Sistema exibe erros |
| **Pós-condições** | Receita cadastrada e refletida nos totais |

### UC-07: Cadastrar Despesa

| Campo | Descrição |
|-------|-----------|
| **Ator Principal** | Usuário Autenticado |
| **Pré-condições** | Usuário logado no sistema |
| **Fluxo Principal** | 1. Usuário acessa tela de transações<br/>2. Usuário clica em "Nova Despesa"<br/>3. Sistema exibe formulário<br/>4. Usuário preenche: descrição, valor, data, categoria, subcategoria<br/>5. Usuário marca tipo (fixa/variável) e status (pago/pendente)<br/>6. Usuário confirma<br/>7. Sistema valida e salva<br/>8. Sistema atualiza listagem e dashboard |
| **Extensão** | Se parcelada → UC-08 |
| **Pós-condições** | Despesa cadastrada |

### UC-13: Visualizar Dashboard

| Campo | Descrição |
|-------|-----------|
| **Ator Principal** | Usuário Autenticado |
| **Pré-condições** | Usuário logado no sistema |
| **Fluxo Principal** | 1. Usuário acessa Dashboard<br/>2. Sistema calcula totais do mês<br/>3. Sistema exibe cards de resumo<br/>4. Sistema exibe mensagem de saúde financeira<br/>5. Sistema exibe alertas de contas atrasadas<br/>6. Sistema exibe próxima conta a vencer<br/>7. Sistema renderiza gráficos |
| **Includes** | UC-14, UC-15, UC-16 |
| **Pós-condições** | Dashboard exibido com dados atualizados |

---

## 3. Diagrama de Arquitetura do Sistema

> Componentes técnicos e suas interações.

```mermaid
graph TB
    subgraph "🌐 Frontend - Aplicação Web"
        subgraph "📄 Páginas HTML"
            P1[index.html<br/>Dashboard]
            P2[login.html]
            P3[cadastro.html]
            P4[transacoes.html]
        end
        
        subgraph "🎨 Estilos CSS"
            C1[variables.css]
            C2[main.css]
            C3[components.css]
        end
        
        subgraph "⚙️ JavaScript Modules"
            J1[app.js<br/>Principal]
            J2[auth.js<br/>Autenticação]
            J3[transactions.js<br/>CRUD]
            J4[dashboard.js<br/>Visualização]
            J5[charts.js<br/>Gráficos]
            J6[storage.js<br/>Persistência]
        end
    end
    
    subgraph "📚 Bibliotecas"
        LIB1[Chart.js<br/>Gráficos]
        LIB2[Google OAuth<br/>Autenticação]
    end
    
    subgraph "💾 Persistência"
        LS[(Local Storage)]
        DB[(PostgreSQL<br/>Futuro)]
    end
    
    P1 --> J1
    P2 --> J2
    P3 --> J2
    P4 --> J3
    
    J1 --> J4
    J1 --> J6
    J3 --> J6
    J4 --> J5
    
    J5 --> LIB1
    J2 --> LIB2
    
    J6 --> LS
    J6 -.-> DB
    
    style P1 fill:#3B82F6,color:#fff
    style P2 fill:#3B82F6,color:#fff
    style P3 fill:#3B82F6,color:#fff
    style P4 fill:#3B82F6,color:#fff
    style LS fill:#10B981,color:#fff
    style DB fill:#6B7280,color:#fff
```

### Componentes:

| Camada | Componente | Responsabilidade |
|--------|------------|------------------|
| **Páginas** | index.html | Dashboard principal |
| **Páginas** | login.html | Tela de login |
| **Páginas** | cadastro.html | Registro de usuário |
| **Páginas** | transacoes.html | CRUD de transações |
| **Estilos** | variables.css | Tokens de design (cores, fontes) |
| **Estilos** | main.css | Estilos globais |
| **Estilos** | components.css | Componentes reutilizáveis |
| **JavaScript** | app.js | Inicialização e roteamento |
| **JavaScript** | auth.js | Login, cadastro, sessão |
| **JavaScript** | transactions.js | CRUD de receitas/despesas |
| **JavaScript** | dashboard.js | Cálculos e exibição |
| **JavaScript** | charts.js | Configuração Chart.js |
| **JavaScript** | storage.js | Abstração do Local Storage |

---

## 4. Diagrama de Entidades (ER)

> Modelo de dados do sistema.

```mermaid
erDiagram
    USUARIO {
        string id PK
        string nome
        string email UK
        string senha_hash
        string foto_url
        string provider "google|local"
        datetime criado_em
        datetime ultimo_acesso
    }
    
    CONTA {
        string id PK
        string usuario_id FK
        string nome
        string tipo "corrente|poupanca|carteira|cartao"
        decimal saldo_inicial
        string cor
        string icone
        boolean ativa
    }
    
    CATEGORIA {
        string id PK
        string nome
        string icone
        string cor
        string tipo "receita|despesa"
    }
    
    SUBCATEGORIA {
        string id PK
        string categoria_id FK
        string nome
    }
    
    TRANSACAO {
        string id PK
        string usuario_id FK
        string conta_id FK
        string categoria_id FK
        string subcategoria_id FK
        string tipo "receita|despesa|transferencia"
        string descricao
        decimal valor
        date data
        date data_vencimento
        string status "pago|pendente"
        boolean fixa
        string frequencia "unica|mensal|semanal"
    }
    
    PARCELA {
        string id PK
        string transacao_id FK
        int numero_parcela
        int total_parcelas
        decimal valor_parcela
        date data_vencimento
        string status "pago|pendente"
    }
    
    META {
        string id PK
        string usuario_id FK
        string nome
        decimal valor_alvo
        decimal valor_atual
        date data_limite
        string status "ativa|concluida|cancelada"
    }
    
    ORCAMENTO {
        string id PK
        string usuario_id FK
        string categoria_id FK
        decimal valor_limite
        int mes
        int ano
    }
    
    USUARIO ||--o{ CONTA : "possui"
    USUARIO ||--o{ TRANSACAO : "registra"
    USUARIO ||--o{ META : "define"
    USUARIO ||--o{ ORCAMENTO : "configura"
    
    CONTA ||--o{ TRANSACAO : "movimenta"
    
    CATEGORIA ||--o{ SUBCATEGORIA : "contém"
    CATEGORIA ||--o{ TRANSACAO : "classifica"
    CATEGORIA ||--o{ ORCAMENTO : "limita"
    
    SUBCATEGORIA ||--o{ TRANSACAO : "detalha"
    
    TRANSACAO ||--o{ PARCELA : "divide"
```

### Dicionário de Dados

#### USUARIO
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID | Identificador único |
| nome | String | Nome completo do usuário |
| email | String | Email (único) |
| senha_hash | String | Senha criptografada (null se Google) |
| foto_url | String | URL da foto de perfil |
| provider | Enum | Origem do cadastro (google/local) |
| criado_em | DateTime | Data de criação |
| ultimo_acesso | DateTime | Último login |

#### TRANSACAO
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID | Identificador único |
| usuario_id | UUID | FK para usuário |
| tipo | Enum | receita/despesa/transferencia |
| descricao | String | Descrição da transação |
| valor | Decimal | Valor monetário |
| data | Date | Data da transação |
| data_vencimento | Date | Data de vencimento (despesas) |
| status | Enum | pago/pendente |
| fixa | Boolean | Se é despesa fixa |
| frequencia | Enum | unica/mensal/semanal |

---

## 5. Diagrama de Fluxo - Autenticação

> Processo de login e cadastro.

```mermaid
flowchart TD
    A[🏠 Usuário acessa<br/>o sistema] --> B{Possui<br/>conta?}
    
    B -->|Não| C[📝 Tela de Cadastro]
    B -->|Sim| D[🔐 Tela de Login]
    
    C --> E{Método de<br/>cadastro?}
    E -->|Google| F[🔗 Redireciona para<br/>Google OAuth]
    E -->|Tradicional| G[📋 Formulário:<br/>Nome, Email, Senha]
    
    F --> H{Autorizado?}
    H -->|Sim| I[✅ Recebe dados<br/>do Google]
    H -->|Não| J[❌ Exibe erro]
    J --> C
    
    G --> K{Dados<br/>válidos?}
    K -->|Sim| L[🔒 Hash da senha]
    K -->|Não| M[⚠️ Exibe erros<br/>de validação]
    M --> G
    
    I --> N[💾 Salva usuário]
    L --> N
    
    N --> O[🎫 Cria sessão]
    
    D --> P{Método de<br/>login?}
    P -->|Google| Q[🔗 Google OAuth]
    P -->|Tradicional| R[📧 Email + Senha]
    
    Q --> S{Válido?}
    S -->|Sim| O
    S -->|Não| T[❌ Erro de login]
    T --> D
    
    R --> U{Credenciais<br/>corretas?}
    U -->|Sim| O
    U -->|Não| T
    
    O --> V[📊 Redireciona para<br/>Dashboard]
    
    style A fill:#3B82F6,color:#fff
    style V fill:#10B981,color:#fff
    style J fill:#EF4444,color:#fff
    style T fill:#EF4444,color:#fff
    style M fill:#F59E0B,color:#fff
```

---

## 6. Diagrama de Fluxo - Transações

> Processo de cadastro de transação.

```mermaid
flowchart TD
    A[👤 Usuário logado] --> B[📋 Acessa Transações]
    
    B --> C{Ação?}
    
    C -->|Nova| D[➕ Clica em<br/>'Nova Transação']
    C -->|Editar| E[✏️ Clica em<br/>'Editar']
    C -->|Excluir| F[🗑️ Clica em<br/>'Excluir']
    C -->|Filtrar| G[🔍 Aplica filtros]
    
    D --> H{Tipo?}
    H -->|Receita| I[💚 Formulário<br/>de Receita]
    H -->|Despesa| J[❤️ Formulário<br/>de Despesa]
    
    I --> K[Preenche:<br/>Descrição, Valor,<br/>Data, Categoria]
    J --> L[Preenche:<br/>Descrição, Valor,<br/>Data, Categoria,<br/>Subcategoria]
    
    L --> M{É parcelada?}
    M -->|Sim| N[Informa:<br/>Nº Parcelas,<br/>Parcela Atual]
    M -->|Não| O[Define:<br/>Status, Tipo]
    
    N --> P[🔄 Sistema gera<br/>parcelas futuras]
    P --> O
    
    K --> Q[💾 Salva transação]
    O --> Q
    
    Q --> R[📊 Atualiza Dashboard]
    R --> S[📋 Atualiza Lista]
    
    E --> T[📝 Carrega dados<br/>no formulário]
    T --> U[✏️ Usuário edita]
    U --> Q
    
    F --> V{Confirma<br/>exclusão?}
    V -->|Sim| W[🗑️ Remove transação]
    V -->|Não| B
    W --> R
    
    G --> X[🔍 Filtra por:<br/>Período, Tipo,<br/>Categoria, Status]
    X --> Y[📋 Exibe resultados<br/>filtrados]
    
    style A fill:#3B82F6,color:#fff
    style R fill:#10B981,color:#fff
    style W fill:#EF4444,color:#fff
```

---

## 7. Diagrama de Estados - Despesa

> Ciclo de vida de uma despesa.

```mermaid
stateDiagram-v2
    [*] --> Cadastrada: Usuário cria despesa
    
    Cadastrada --> Pendente: Data futura
    Cadastrada --> Paga: Marcada como paga
    
    Pendente --> Paga: Usuário marca<br/>como paga
    Pendente --> Atrasada: Data vencimento<br/>< hoje
    Pendente --> Editada: Usuário edita
    
    Atrasada --> Paga: Usuário quita
    Atrasada --> Editada: Usuário edita
    
    Paga --> Editada: Usuário edita
    
    Editada --> Pendente: Salva alterações
    Editada --> Paga: Salva como paga
    
    Paga --> [*]: Despesa finalizada
    
    note right of Atrasada
        Exibida em destaque
        no Dashboard
    end note
    
    note right of Pendente
        Próxima a vencer
        se data próxima
    end note
```

---

## 8. Diagrama de Componentes do Dashboard

> Estrutura visual do Dashboard.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         🏠 HEADER / NAVEGAÇÃO                           │
│  [Logo]              [Dashboard] [Transações] [Metas]       [👤 Perfil] │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  👋 Olá, [Nome]!                                                │   │
│  │  💚 Sua saúde financeira está ÓTIMA!                            │   │
│  │  📊 Você já economizou 45% da sua meta mensal                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │
│  │   💰 SALDO   │  │  📈 RECEITAS │  │  📉 DESPESAS │                  │
│  │              │  │              │  │              │                  │
│  │  R$ 3.450,00 │  │  R$ 5.000,00 │  │  R$ 1.550,00 │                  │
│  │    ▲ +12%    │  │    ▲ +5%     │  │    ▼ -8%     │                  │
│  └──────────────┘  └──────────────┘  └──────────────┘                  │
│                                                                         │
│  ┌────────────────────────────┐  ┌────────────────────────────┐        │
│  │  🔴 CONTAS ATRASADAS (2)   │  │  📅 PRÓXIMA A VENCER       │        │
│  │                            │  │                            │        │
│  │  • Internet - R$ 99,90    │  │  💳 Cartão de Crédito      │        │
│  │    Venceu há 3 dias       │  │  R$ 750,00                 │        │
│  │  • Luz - R$ 180,00        │  │  Vence em 2 dias           │        │
│  │    Venceu há 1 dia        │  │                            │        │
│  └────────────────────────────┘  └────────────────────────────┘        │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                   📊 GASTOS POR CATEGORIA                       │   │
│  │                                                                 │   │
│  │         [Gráfico de Pizza]         │  🍔 Alimentação   35%     │   │
│  │              🥧                     │  🏠 Moradia       28%     │   │
│  │                                     │  🚗 Transporte    15%     │   │
│  │                                     │  🎮 Lazer         12%     │   │
│  │                                     │  📦 Outros        10%     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                              FOOTER                                     │
│                   Personal Finance © 2026                               │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📋 Legenda dos Ícones

| Ícone | Significado |
|-------|-------------|
| 👤 | Usuário/Ator |
| 💰 | Dinheiro/Saldo |
| 📊 | Dashboard/Gráficos |
| 💾 | Persistência/Banco |
| 🔐 | Segurança/Autenticação |
| ✅ | Sucesso |
| ❌ | Erro |
| ⚠️ | Alerta/Aviso |

---

## 🛠️ Ferramentas para Visualização

Os diagramas Mermaid podem ser visualizados em:

1. **GitHub** - Renderiza automaticamente em arquivos .md
2. **VS Code** - Com extensão "Markdown Preview Mermaid Support"
3. **Mermaid Live Editor** - https://mermaid.live/
4. **Notion** - Suporte nativo a Mermaid

---

*Documento de diagramas - Versão 1.0*
*Última atualização: 09/01/2026*
