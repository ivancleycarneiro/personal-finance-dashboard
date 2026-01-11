const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { OAuth2Client } = require('google-auth-library');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

// Logger Middleware
app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
});

// Configuração do Banco de Dados
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://admin:password123@db:5432/financas_db',
});

// Configuração do Nodemailer (Gmail)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

console.log('📬 Serviço de Email Configurado para Gmail');

// Migração Automática (Adiciona colunas de verificação se não existirem)
async function runMigrations() {
    try {
        const client = await pool.connect();
        await client.query(`
            ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;
            
            -- Tabela de usuários pendentes (Staging)
            CREATE TABLE IF NOT EXISTS pending_users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                password VARCHAR(255) NOT NULL,
                photo VARCHAR(500),
                verification_token VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            -- Atualiza Tabela de Contas
            ALTER TABLE accounts ADD COLUMN IF NOT EXISTS icon VARCHAR(50);
            ALTER TABLE accounts ADD COLUMN IF NOT EXISTS color VARCHAR(50);
        `);
        client.release();
        console.log('✅ Migrações executadas com sucesso');
    } catch (err) {
        console.error('Erro nas migrações:', err);
    }
}
runMigrations();

// Teste de Conexão DB
app.get('/api/health', async (req, res) => {
    try {
        const client = await pool.connect();
        const result = await client.query('SELECT NOW()');
        client.release();
        res.json({ status: 'online', database: 'connected', time: result.rows[0].now });
    } catch (err) {
        console.error('Erro ao conectar no DB:', err);
        res.status(500).json({ status: 'error', message: err.message });
    }
});

// ===========================================
// 🔐 AUTH ROUTES
// ===========================================

app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, photo } = req.body;
    try {
        // 1. Verifica se já existe um usuário OFICIAL com este email
        const userCheck = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) {
            return res.status(400).json({ error: 'Email já cadastrado' });
        }

        // 2. Limpa tentativas anteriores pendentes para este email
        await pool.query('DELETE FROM pending_users WHERE email = $1', [email]);

        const verificationToken = Math.random().toString(36).substring(2) + Date.now().toString(36);

        // 3. Insere na tabela TEMPORÁRIA (pending_users)
        // Note que NÃO criamos a conta na tabela 'users' nem 'accounts' ainda
        await pool.query(
            'INSERT INTO pending_users (name, email, password, photo, verification_token) VALUES ($1, $2, $3, $4, $5)',
            [name, email, password, photo, verificationToken]
        );

        // Envia Email
        if (transporter) {
            const verifyLink = `http://localhost:3000/api/auth/verify?token=${verificationToken}`;
            const info = await transporter.sendMail({
                from: '"Personal Finance" <no-reply@finance.com>',
                to: email,
                subject: "Confirme sua conta - Personal Finance",
                html: `
                    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb;">
                        <!-- Header -->
                        <div style="background-color: #1a1a1a; padding: 30px 40px; text-align: center;">
                            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">Personal Finance 💰</h1>
                        </div>
                        
                        <!-- Body -->
                        <div style="padding: 40px; background-color: #ffffff;">
                            <h2 style="color: #111827; margin-top: 0; font-size: 20px;">Olá, ${name}!</h2>
                            
                            <p style="color: #4b5563; line-height: 1.6; font-size: 16px;">
                                Seja bem-vindo ao <strong>Personal Finance</strong>. Ficamos felizes em ter você conosco!
                            </p>
                            
                            <p style="color: #4b5563; line-height: 1.6; font-size: 16px;">
                                Recebemos sua solicitação de cadastro. Para garantir a segurança da sua conta e começar a gerenciar suas finanças, por favor confirme seu endereço de e-mail clicando no botão abaixo.
                            </p>
                            
                            <!-- CTA Button -->
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="${verifyLink}" style="display: inline-block; padding: 14px 30px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);">
                                    Confirmar meu Cadastro
                                </a>
                            </div>
                            
                            <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
                                Se você não criou uma conta no Personal Finance, pode ignorar este e-mail com segurança.
                            </p>
                            
                            <p style="color: #6b7280; font-size: 12px; margin-top: 10px;">
                                Ou copie e cole este link no seu navegador: <br>
                                <a href="${verifyLink}" style="color: #2563eb; word-break: break-all;">${verifyLink}</a>
                            </p>
                        </div>
                        
                        <!-- Footer -->
                        <div style="background-color: #f3f4f6; padding: 20px; text-align: center;">
                            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                                © 2026 Personal Finance. Todos os direitos reservados.
                            </p>
                        </div>
                    </div>
                `,
            });
            console.log("📧 Email enviado para:", email);
        }

        // Retorna sucesso, mas sem usuário logado (pois ainda não existe de verdade)
        res.json({ success: true, message: 'Confirme seu email para ativar a conta.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao iniciar cadastro' });
    }
});

app.get('/api/auth/verify', async (req, res) => {
    const { token } = req.query;
    if (!token) return res.status(400).send('Token inválido');

    try {
        // 1. Busca os dados na tabela PENDENTE
        const pendingResult = await pool.query('SELECT * FROM pending_users WHERE verification_token = $1', [token]);

        if (pendingResult.rows.length === 0) {
            return res.status(400).send('<h1>Link inválido ou expirado.</h1>');
        }

        const pendingUser = pendingResult.rows[0];

        // 2. Promove para a tabela OFICIAL (users) - Agora sim o usuário é criado!
        const insertUser = await pool.query(
            'INSERT INTO users (name, email, password, photo, is_verified) VALUES ($1, $2, $3, $4, TRUE) RETURNING *',
            [pendingUser.name, pendingUser.email, pendingUser.password, pendingUser.photo]
        );
        const newUser = insertUser.rows[0];

        // 3. Cria a carteira padrão
        await pool.query(
            "INSERT INTO accounts (id, user_id, name, type, current_balance) VALUES ($1, $2, 'Carteira', 'wallet', 0)",
            [`acc_${Date.now()}`, newUser.id]
        );

        // 4. Remove da tabela pendente (limpeza)
        await pool.query('DELETE FROM pending_users WHERE id = $1', [pendingUser.id]);

        res.send(`
            <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
                <h1 style="color: #10b981;">Conta Ativada com Sucesso! 🎉</h1>
                <p>Sua conta foi criada. Você será redirecionado para o login em 3 segundos...</p>
                <script>setTimeout(() => window.location.href = "http://localhost:5500/login.html", 3000);</script>
            </div>
        `);
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro ao ativar conta');
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Usuário não encontrado' });
        }

        const user = result.rows[0];

        // Verificação simples de senha (em produção usar bcrypt)
        if (String(user.password) !== String(password)) {
            return res.status(401).json({ error: 'Senha incorreta' });
        }

        res.json({
            token: `token_${user.id}_${Date.now()}`,
            user
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro no servidor' });
    }
});

// Autenticação Google
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

app.post('/api/auth/google', async (req, res) => {
    const { token } = req.body;
    try {
        // Valida token com Google
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID // Opcional: validar se é para nosso app
        });
        const payload = ticket.getPayload();

        const { email, name, picture } = payload;

        // Verifica/Cria usuário
        let result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        let user;

        if (result.rows.length === 0) {
            // Cria usuário (senha aleatória pois é login social)
            const randomPassword = Math.random().toString(36).slice(-8);
            const insert = await pool.query(
                'INSERT INTO users (name, email, password, photo) VALUES ($1, $2, $3, $4) RETURNING *',
                [name, email, randomPassword, picture]
            );
            user = insert.rows[0];

            // Cria carteira padrão
            await pool.query(
                "INSERT INTO accounts (id, user_id, name, type, current_balance) VALUES ($1, $2, 'Carteira', 'wallet', 0)",
                [`acc_${Date.now()}`, user.id]
            );
        } else {
            user = result.rows[0];
            // Atualiza foto se mudou
            if (user.photo !== picture) {
                await pool.query('UPDATE users SET photo = $1 WHERE id = $2', [picture, user.id]);
                user.photo = picture;
            }
        }

        res.json({
            token: `token_${user.id}_${Date.now()}`,
            user
        });

    } catch (err) {
        console.error('Erro Google Auth:', err);
        res.status(401).json({ error: 'Token Google Inválido' });
    }
});

// ===========================================
// 💳 ACCOUNTS ROUTES
// ===========================================

app.get('/api/accounts', async (req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'UserId required' });

    try {
        const result = await pool.query('SELECT * FROM accounts WHERE user_id = $1 ORDER BY name', [userId]);
        // Mapeia snake_case do banco para camelCase do front se necessário, 
        // mas o front parece lidar bem ou o banco retorna colunas.
        // O front espera: id, userId, name, type, currentBalance
        // O banco tem: id, user_id, name, type, current_balance
        // Vamos adaptar a resposta para manter consistência
        const accounts = result.rows.map(acc => ({
            id: acc.id,
            userId: acc.user_id,
            name: acc.name,
            type: acc.type,
            currentBalance: parseFloat(acc.current_balance),
            icon: acc.icon,
            color: acc.color
        }));
        res.json(accounts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/accounts', async (req, res) => {
    const { userId, name, type, currentBalance, icon, color } = req.body;
    try {
        const id = `acc_${Date.now()}`;
        const result = await pool.query(
            'INSERT INTO accounts (id, user_id, name, type, current_balance, icon, color) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
            [id, userId, name, type, currentBalance, icon, color]
        );
        const acc = result.rows[0];
        res.json({
            id: acc.id,
            userId: acc.user_id,
            name: acc.name,
            type: acc.type,
            currentBalance: parseFloat(acc.current_balance),
            icon: acc.icon,
            color: acc.color
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ===========================================
// 💰 TRANSACTIONS ROUTES
// ===========================================

app.get('/api/transactions', async (req, res) => {
    const { userId } = req.query; // Deveria vir do token, mas simplificando
    if (!userId) return res.status(400).json({ error: 'UserId required' });

    try {
        const result = await pool.query(
            'SELECT * FROM transactions WHERE user_id = $1 ORDER BY date DESC',
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/transactions', async (req, res) => {
    const {
        userId, type, description, value, date, category,
        subcategory, status, accountId, sourceAccountId, destinationAccountId
    } = req.body;

    try {
        // Insere transação
        const result = await pool.query(
            `INSERT INTO transactions 
            (user_id, type, description, value, date, category, subcategory, status, account_id) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
            RETURNING *`,
            [userId, type, description, value, date, category, subcategory, status || 'paid', accountId]
        );

        // TODO: Atualizar saldo da conta (opcional no backend por enquanto, front já atualiza visualmente)

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/transactions/:id', async (req, res) => {
    const { id } = req.params;
    const { description, value, date, category, subcategory, status } = req.body;

    try {
        const result = await pool.query(
            `UPDATE transactions 
             SET description=$1, value=$2, date=$3, category=$4, subcategory=$5, status=$6 
             WHERE id=$7 RETURNING *`,
            [description, value, date, category, subcategory, status, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/transactions/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM transactions WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 API rodando na porta ${PORT}`);
});
