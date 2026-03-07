const { getDbConnection } = require('../database/database');
const { v4: uuidv4 } = require('uuid'); // We'll need to install uuid or use crypto, but let's use a simple generator or let SQLite handle it? The user asked for an ID TEXT PRIMARY KEY. Let's use crypto.randomUUID() supported in modern Node.js

const crypto = require('crypto');

const pedidosController = {
    // Listar todos os pedidos
    async getAll(req, res) {
        try {
            const { data } = req.query;
            const db = await getDbConnection();

            let query = 'SELECT * FROM pedidos ORDER BY dataRetirada, horaRetirada';
            let params = [];

            if (data) {
                query = 'SELECT * FROM pedidos WHERE dataRetirada = ? ORDER BY horaRetirada';
                params = [data];
            }

            const pedidos = await db.all(query, params);

            // Format boolean fields if needed (SQLite uses 0/1 for booleans)
            const formattedPedidos = pedidos.map(p => ({
                ...p,
                embalagem: Boolean(p.embalagem)
            }));

            res.json(formattedPedidos);
        } catch (error) {
            console.error('Erro ao buscar pedidos:', error);
            res.status(500).json({ error: 'Erro interno do servidor' });
        }
    },

    // Criar novo pedido
    async create(req, res) {
        try {
            const db = await getDbConnection();
            const {
                cliente, whatsapp, sabor, tamanho,
                valor, dataRetirada, horaRetirada,
                status = 'pendente', embalagem = false, desenho = null, imagem_url = null
            } = req.body;

            const id = crypto.randomUUID();

            const result = await db.run(
                `INSERT INTO pedidos 
                (id, cliente, whatsapp, sabor, tamanho, valor, dataRetirada, horaRetirada, status, embalagem, desenho, imagem_url) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [id, cliente, whatsapp, sabor, tamanho, valor, dataRetirada, horaRetirada, status, embalagem ? 1 : 0, desenho, imagem_url]
            );

            res.status(201).json({
                message: 'Pedido criado com sucesso',
                id
            });
        } catch (error) {
            console.error('Erro ao criar pedido:', error);
            res.status(500).json({ error: 'Erro ao criar pedido' });
        }
    },

    // Atualizar pedido (status, valor, etc)
    async update(req, res) {
        try {
            const { id } = req.params;
            const updates = req.body;
            const db = await getDbConnection();

            // Check if exists
            const existing = await db.get('SELECT * FROM pedidos WHERE id = ?', [id]);
            if (!existing) {
                return res.status(404).json({ error: 'Pedido não encontrado' });
            }

            // Build dynamic update query
            const keys = Object.keys(updates).filter(k => k !== 'id' && k !== 'created_at');
            if (keys.length === 0) {
                return res.json({ message: 'Nenhum dado para atualizar' });
            }

            const setClause = keys.map(k => `${k} = ?`).join(', ');
            const values = keys.map(k => {
                // handle boolean
                if (k === 'embalagem') return updates[k] ? 1 : 0;
                return updates[k];
            });

            values.push(id);

            await db.run(
                `UPDATE pedidos SET ${setClause} WHERE id = ?`,
                values
            );

            res.json({ message: 'Pedido atualizado com sucesso' });
        } catch (error) {
            console.error('Erro ao atualizar pedido:', error);
            res.status(500).json({ error: 'Erro interno do servidor ao atualizar' });
        }
    },

    // Atualizar apenas o status do pedido
    async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const db = await getDbConnection();

            if (!status) {
                return res.status(400).json({ error: 'Status é obrigatório' });
            }

            const existing = await db.get('SELECT * FROM pedidos WHERE id = ?', [id]);
            if (!existing) {
                return res.status(404).json({ error: 'Pedido não encontrado' });
            }

            await db.run(
                'UPDATE pedidos SET status = ? WHERE id = ?',
                [status, id]
            );

            // Fetch the updated order to return
            const updated = await db.get('SELECT * FROM pedidos WHERE id = ?', [id]);

            res.json({ message: 'Status atualizado com sucesso', pedido: updated });
        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            res.status(500).json({ error: 'Erro ao atualizar status do pedido' });
        }
    },

    // Excluir pedido
    async delete(req, res) {
        try {
            const { id } = req.params;
            const db = await getDbConnection();

            const result = await db.run('DELETE FROM pedidos WHERE id = ?', [id]);

            if (result.changes === 0) {
                return res.status(404).json({ error: 'Pedido não encontrado' });
            }

            res.json({ message: 'Pedido excluído com sucesso' });
        } catch (error) {
            console.error('Erro ao excluir pedido:', error);
            res.status(500).json({ error: 'Erro ao excluir pedido' });
        }
    }
};

module.exports = pedidosController;
