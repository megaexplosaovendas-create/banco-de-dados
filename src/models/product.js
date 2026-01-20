const { DataTypes } = require('sequelize');
const  sequelize  = require('../config/db');

const Product = sequelize.define('Product', {
    item_id: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    model_id: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    nome_produto: {
        type: DataTypes.STRING
    },
    estoque_atual: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    estoque_promocional: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    localizacao: {
        type: DataTypes.STRING
    }
});

module.exports = Product;
