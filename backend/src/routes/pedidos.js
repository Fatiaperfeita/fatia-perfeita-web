const express = require('express');
const router = express.Router();
const pedidosController = require('../controllers/pedidosController');

// GET /api/pedidos - Listar todos os pedidos (com filtro opcional ?data=YYYY-MM-DD)
router.get('/', pedidosController.getAll);

// POST /api/pedidos - Criar novo pedido
router.post('/', pedidosController.create);

// PUT /api/pedidos/:id - Atualizar pedido existente (status, valor, etc)
router.put('/:id', pedidosController.update);

// PUT /api/pedidos/:id/status - Quick-action para atualizar só o status
router.put('/:id/status', pedidosController.updateStatus);

// DELETE /api/pedidos/:id - Excluir pedido
router.delete('/:id', pedidosController.delete);

module.exports = router;
