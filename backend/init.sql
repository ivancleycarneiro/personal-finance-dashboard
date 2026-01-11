-- Tabela de Usuários
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255), -- Pode ser null para login social
    photo VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Categorias (Opcional, se quisermos padronizar no banco)
-- Por enquanto, vamos manter categorias hardcoded no front ou salvar como string

-- Tabela de Transações
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    type VARCHAR(50) NOT NULL, -- income, expense, transfer
    description VARCHAR(255) NOT NULL,
    value DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    status VARCHAR(50) DEFAULT 'paid', -- paid, pending
    attachment_data TEXT, -- Base64 (ideal seria URL de storage, mas para MVP ok)
    account_id VARCHAR(100), -- ID da conta (string por enquanto para compatibilidade)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Contas
CREATE TABLE IF NOT EXISTS accounts (
    id VARCHAR(100) PRIMARY KEY, -- Usando string para manter compatibilidade com IDs gerados no front por enquanto
    user_id INTEGER REFERENCES users(id),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    initial_balance DECIMAL(10, 2) DEFAULT 0,
    current_balance DECIMAL(10, 2) DEFAULT 0
);
