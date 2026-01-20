const express = require('express');
const cors = require('cors');
const path = require('path');
const  sequelize  = require('./config/db');
const ProductRoutes = require('./routes/productRoutes');

// 1. Cria a aplicação (SÓ UMA VEZ)
const app = express();

// 2. Middlewares (Configurações)
app.use(cors()); // Libera o acesso do Front-end
app.use(express.json()); // Permite ler JSON

// 3. Arquivos Estáticos (Front-end)
// Aponta para a pasta 'front'
app.use(express.static(path.join(__dirname, '../front')));

// 4. Rotas da API
app.use('/products', ProductRoutes);

// Rota de teste para ver se o servidor está vivo
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// 5. Iniciar Servidor
sequelize.sync().then(() => {
    console.log('Banco de dados sincronizado');
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`✅ Servidor rodando na porta ${PORT}`);
    });
}).catch(err => {
    console.error('Erro ao conectar no banco:', err);
});