/**
 * 📦 ARQUIVO: front/js/app.js
 * Integrado com as rotas: /add, /edit/:item_id, /delete/:item_id
 */

const API_URL = '/products';
let listaProdutos = []; 

// --- 1. INICIALIZAÇÃO ---
document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos(); 
});

// --- 2. CONEXÃO COM O BACKEND ---

// BUSCAR (GET /products)
async function carregarProdutos() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Erro ao buscar produtos');
        listaProdutos = await res.json();
        render(); 
    } catch (error) {
        console.error("Erro:", error);
        showToast('Erro ao conectar com o servidor.', 'error');
    }
}

// CRIAR (POST /products/add)
async function criarProdutoBackend(produto) {
    try {
        const res = await fetch(`${API_URL}/add`, { // Ajustado para /add
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(produto)
        });
        
        const resposta = await res.json(); 

        if (res.ok && resposta.success) {
            showToast('Produto cadastrado com sucesso!', 'success');
            closeModal();
            carregarProdutos(); 
        } else {
            alert("Erro ao salvar: " + (resposta.error || "Erro desconhecido"));
        }
    } catch (error) {
        console.error("Erro de rede:", error);
        alert("Erro de conexão. O servidor está rodando?");
    }
}

// ATUALIZAR ESTOQUE (PUT /products/edit/:item_id)
async function atualizarEstoqueBackend(item_id, novaQtd) {
    try {
        const res = await fetch(`${API_URL}/edit/${item_id}`, { // Ajustado para /edit/:item_id
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estoque_atual: novaQtd })
        });

        const resposta = await res.json();

        if (!res.ok || !resposta.success) throw new Error('Erro ao atualizar');
        
        // Atualiza localmente para ser rápido
        const produto = listaProdutos.find(p => p.item_id === item_id);
        if (produto) {
            produto.estoque_atual = novaQtd;
            renderRow(produto.item_id); 
        }
    } catch (error) {
        showToast('Falha ao atualizar estoque.', 'error');
        carregarProdutos(); 
    }
}

// DELETAR (DELETE /products/delete/:item_id)
async function deletarProdutoBackend(item_id) {
    if(!confirm(`Tem certeza que deseja excluir o item ${item_id}?`)) return;

    try {
        const res = await fetch(`${API_URL}/delete/${item_id}`, { // Ajustado para /delete/:item_id
            method: 'DELETE' 
        });
        const resposta = await res.json();

        if (res.ok && resposta.success) {
            showToast('Produto excluído.', 'success');
            carregarProdutos();
        } else {
            alert("Erro ao excluir: " + (resposta.error || "Erro desconhecido"));
        }
    } catch (error) {
        console.error(error);
    }
}

// --- 3. BOTÃO SALVAR ---

function saveProduct() {
    const id = document.getElementById('editIndex').value;
    const nome = document.getElementById('inpName').value;
    const aliases = document.getElementById('inpAliases').value;
    const qtdStr = document.getElementById('inpQty').value;

    if (!nome) {
        alert("O nome do produto é obrigatório!");
        return;
    }

    const qtd = parseInt(qtdStr) || 0;

    if (id) {
        // Se tem ID, estamos editando. Usamos o item_id salvo na lista
        const prodOriginal = listaProdutos.find(p => p.id == id);
        atualizarEstoqueBackend(prodOriginal.item_id, qtd);
        closeModal();
    } else {
        // Novo Produto
        let skuGerado = nome.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (skuGerado.length > 15) skuGerado = skuGerado.substring(0, 15);
        if (skuGerado === "") skuGerado = "PROD" + Date.now();

        const dadosParaOBanco = {
            item_id: skuGerado,          
            nome_produto: nome,          
            estoque_atual: qtd,          
            localizacao: aliases,        
            model_id: 0,                 
            estoque_promocional: 0       
        };
        criarProdutoBackend(dadosParaOBanco);
    }
}

// --- 4. RENDERIZAÇÃO E UTILITÁRIOS ---

function render() {
    const tbody = document.getElementById('tbody');
    const termo = document.getElementById('search') ? document.getElementById('search').value.toLowerCase() : '';
    
    tbody.innerHTML = '';

    const filtrados = listaProdutos.filter(p => {
        const nome = p.nome_produto ? p.nome_produto.toLowerCase() : '';
        const sku = p.item_id ? p.item_id.toLowerCase() : ''; 
        const local = p.localizacao ? p.localizacao.toLowerCase() : ''; 
        return nome.includes(termo) || sku.includes(termo) || local.includes(termo);
    });

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Nenhum produto encontrado.</td></tr>';
        return;
    }

    filtrados.forEach((p) => {
        const tr = document.createElement('tr');
        let statusHtml = p.estoque_atual > 0 ? '<span class="tag-ok">OK</span>' : '<span class="tag-low">Baixo</span>';

        // IMPORTANTE: Passamos p.item_id (String) para as funções de deletar e alterarQtd
        tr.innerHTML = `
            <td>
                <strong>${p.nome_produto}</strong><br>
                <small style="color:#666">${p.item_id} | ${p.localizacao || ''}</small>
            </td>
            <td style="display:flex; align-items:center; gap:5px;">
                <button onclick="alterarQtd('${p.item_id}', -1)" class="btn-mini">-</button>
                <span id="qtd-${p.item_id}" style="font-weight:bold; min-width:30px; text-align:center;">${p.estoque_atual}</span>
                <button onclick="alterarQtd('${p.item_id}', +1)" class="btn-mini">+</button>
            </td>
            <td>${statusHtml}</td>
            <td style="text-align:center;">
                <button onclick="preencherModal(${p.id})" class="action-btn btn-edit">✏️</button>
                <button onclick="deletarProdutoBackend('${p.item_id}')" class="action-btn btn-del">🗑️</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderRow(item_id) {
    const p = listaProdutos.find(prod => prod.item_id === item_id);
    const span = document.getElementById(`qtd-${item_id}`);
    if(span && p) span.innerText = p.estoque_atual;
}

function alterarQtd(item_id, delta) {
    const p = listaProdutos.find(prod => prod.item_id === item_id);
    if (p) {
        const novaQtd = p.estoque_atual + delta;
        if(novaQtd < 0) return; 
        atualizarEstoqueBackend(item_id, novaQtd);
    }
}

// ... Restante das funções (openModal, closeModal, showToast, preencherModal) mantêm-se iguais
function openModal() {
    document.getElementById('modal').style.display = 'flex';
    document.getElementById('editIndex').value = '';
    document.getElementById('inpName').value = '';
    document.getElementById('inpAliases').value = '';
    document.getElementById('inpQty').value = '';
}

function preencherModal(id) {
    const p = listaProdutos.find(prod => prod.id == id);
    if(p) {
        openModal();
        document.getElementById('editIndex').value = p.id;
        document.getElementById('inpName').value = p.nome_produto;
        document.getElementById('inpAliases').value = p.localizacao;
        document.getElementById('inpQty').value = p.estoque_atual;
    }
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

function showToast(msg, type='info') {
    const container = document.getElementById('toast-container');
    if(!container) return;
    const div = document.createElement('div');
    div.className = 'toast';
    div.innerHTML = `<strong>${type.toUpperCase()}</strong> <span>${msg}</span>`;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}