const { getDbConnection, initDB } = require('./database');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const generateUUID = () => {
    if (crypto.randomUUID) return crypto.randomUUID();
    return uuidv4();
}

/**
 * Script para popular banco de dados com dados iniciais (mock)
 * Útil para desenvolvimento local e ambiente de testes
 */
const seedDatabase = async () => {
    console.log('🌱 Iniciando Seed do Banco de Dados...');

    // First setup schema if missing
    await initDB();

    const db = await getDbConnection();

    try {
        // Verifica se a tabela "pedidos" já tem dados
        const check = await db.get('SELECT count(*) as count FROM pedidos');
        if (check.count > 0) {
            console.log(`⚠️ Banco já contém ${check.count} pedidos. Seed ignorado.`);
            process.exit(0);
        }

        console.log('📊 Inserindo dados mockados...');
        const bolos = ['Bolo de Chocolate', 'Bolo de Cenoura', 'Red Velvet', 'Bolo de Morango'];
        const tamanhos = ['P', 'M', 'G'];
        const statuses = ['pendente', 'confirmado', 'concluido', 'cancelado'];

        const stmt = await db.prepare(
            `INSERT INTO pedidos (id, cliente, whatsapp, sabor, tamanho, valor, dataRetirada, horaRetirada, status, embalagem) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );

        let count = 0;
        const hoje = new Date();

        // Vamos gerar alguns pedidos pros próximos 14 dias
        for (let i = 0; i < 14; i++) {
            const dataPed = new Date();
            dataPed.setDate(hoje.getDate() + i);
            const dataStr = dataPed.toISOString().split('T')[0];

            for (let j = 0; j < 3; j++) {
                const sabor = bolos[Math.floor(Math.random() * bolos.length)];
                const tamanho = tamanhos[Math.floor(Math.random() * tamanhos.length)];
                const valor = 40 + (Math.random() * 50);
                const hora = ['14:00', '15:00', '16:00', '17:00'][Math.floor(Math.random() * 4)];

                await stmt.run(
                    generateUUID(),
                    `Cliente ${count + 1}`,
                    `1199999${count.toString().padStart(4, '0')}`,
                    sabor,
                    tamanho,
                    valor,
                    dataStr,
                    hora,
                    statuses[Math.floor(Math.random() * statuses.length)],
                    Math.random() > 0.5 ? 1 : 0
                );
                count++;
            }
        }

        await stmt.finalize();

        console.log(`✅ Seed finalizado com sucesso. Foram inseridos ${count} pedidos mockados.`);
    } catch (error) {
        console.error('❌ Erro durante o seed:', error);
    } finally {
        await db.close();
        process.exit(0);
    }
};

seedDatabase();
