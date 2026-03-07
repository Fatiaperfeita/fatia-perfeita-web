require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDB } = require('./database/database');
const pedidosRoutes = require('./routes/pedidos');
// const clientesRoutes = require('./routes/clientes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        process.env.FRONTEND_URL
    ],
    credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/pedidos', pedidosRoutes);
// app.use('/api/clientes', clientesRoutes);

// Database Initialization & Start Server
const startServer = async () => {
    try {
        await initDB();

        // Optional: auto-seed logic can go here or be a separate script npm run seed

        app.listen(PORT, () => {
            console.log(`🚀 Servidor rodando na porta ${PORT}`);
        });
    } catch (error) {
        console.error('❌ Falha ao iniciar servidor:', error);
        process.exit(1);
    }
};

startServer();
