const express = require('express');
const router = express.Router();
const Product = require('../models/Product');


// Listar todos produtos
router.get('/', async (req, res) => {
    const products = await Product.findAll();
    res.json(products);
});

// Adicionar produto
router.post('/add', async (req, res) => {
    const { item_id, model_id, nome_produto, estoque_atual, estoque_promocional, localizacao } = req.body;
    try {
        const product = await Product.create({ item_id, model_id, nome_produto, estoque_atual, estoque_promocional, localizacao });
        res.json({ success: true, product });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Editar produto
router.put('/edit/:item_id', async (req, res) => {
    const { item_id } = req.params;
    const updates = req.body;
    try {
        const product = await Product.findOne({ where: { item_id } });
        if (!product) return res.status(404).json({ success: false, error: 'Produto não encontrado' });
        await product.update(updates);
        res.json({ success: true, product });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Deletar produto
router.delete('/delete/:item_id', async (req, res) => {
    const { item_id } = req.params;
    try {
        const product = await Product.findOne({ where: { item_id } });
        if (!product) return res.status(404).json({ success: false, error: 'Produto não encontrado' });
        await product.destroy();
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
