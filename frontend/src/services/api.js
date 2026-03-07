import { formatarDataISO, calcularTotalPedido } from '../utils/utils';

const API_URL = 'http://localhost:3001/api';

// Função de transformação flexível (aceita tanto o layout plano do SQLite quanto o aninhado)
const transformarPedidoApiParaFrontend = (pedidoApi) => {
    // Se o backend retorna plano (como nosso SQLite atual):
    if (!pedidoApi.bolos) {
        return {
            id: String(pedidoApi.id),
            cliente: typeof pedidoApi.cliente === 'string' ? pedidoApi.cliente : (pedidoApi.cliente?.nome || ''),
            whatsapp: typeof pedidoApi.whatsapp === 'string' ? pedidoApi.whatsapp : (pedidoApi.cliente?.whatsapp || ''),
            embalagem: Boolean(pedidoApi.embalagem),
            produto: 'Bolo',
            sabor: pedidoApi.sabor || '',
            tamanho: pedidoApi.tamanho || '',
            valor: pedidoApi.valor || 0,
            desenho: pedidoApi.desenho || '',
            imagemUrl: pedidoApi.imagem_url || null,
            dataRetirada: pedidoApi.dataRetirada || '',
            horaRetirada: pedidoApi.horaRetirada || '',
            status: pedidoApi.status || 'pendente',
            createdAt: pedidoApi.created_at || new Date().toISOString()
        };
    }

    // Estrutura aninhada (assumida pelo mockup anterior)
    const bolo = pedidoApi.bolos[0] || {};
    return {
        id: String(pedidoApi.id),
        cliente: pedidoApi.cliente?.nome || '',
        whatsapp: pedidoApi.cliente?.whatsapp || '',
        embalagem: pedidoApi.cliente?.embalagem || false,
        produto: 'Bolo',
        sabor: bolo.saborNome || bolo.sabor || '',
        tamanho: bolo.tamanhoNome || bolo.tamanho || '',
        valor: bolo.valorUnitario || bolo.valor || 0,
        desenho: bolo.desenho || '',
        imagemUrl: bolo.imagemPreview || null,
        dataRetirada: bolo.dataRetirada || '',
        horaRetirada: bolo.horaRetirada || '',
        status: pedidoApi.status || 'pendente',
        createdAt: pedidoApi.dataCriacao || new Date().toISOString()
    };
};

export const getPedidos = async (dataFiltro) => {
    try {
        let url = `${API_URL}/pedidos`;
        if (dataFiltro) {
            url += `?data=${dataFiltro}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('API Frontend error');

        const pedidosApi = await response.json();
        return pedidosApi.map(transformarPedidoApiParaFrontend);
    } catch (error) {
        console.error('Erro ao buscar pedidos da API:', error);
        throw error;
    }
};

export const criarPedido = async (pedidoData) => {
    try {
        // Flatten payload for SQLite backend expected schema
        const bolo = (pedidoData.bolos && pedidoData.bolos[0]) || {};
        const flatPayload = {
            cliente: pedidoData.cliente?.nome || '',
            whatsapp: pedidoData.cliente?.whatsapp || '',
            embalagem: pedidoData.cliente?.embalagem || false,
            sabor: bolo.saborNome || bolo.sabor || '',
            tamanho: bolo.tamanhoNome || bolo.tamanho || '',
            valor: calcularTotalPedido(pedidoData).total,
            dataRetirada: bolo.dataRetirada || '',
            horaRetirada: bolo.horaRetirada || '',
            status: pedidoData.status || 'pendente',
            desenho: bolo.desenho || '',
            imagem_url: bolo.imagemPreview || null
        };

        const response = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(flatPayload)
        });
        if (!response.ok) throw new Error('Falha ao criar pedido');
        return await response.json();
    } catch (error) {
        console.error('Erro ao criar pedido na API:', error);
        throw error;
    }
};

export const atualizarPedido = async (id, atualizacoes) => {
    try {
        const response = await fetch(`${API_URL}/pedidos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(atualizacoes)
        });
        if (!response.ok) throw new Error('Falha ao atualizar pedido');
        return await response.json();
    } catch (error) {
        console.error('Erro ao atualizar pedido na API:', error);
        throw error;
    }
};

export const atualizarStatusPedido = async (id, novoStatus) => {
    try {
        const response = await fetch(`${API_URL}/pedidos/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: novoStatus })
        });
        if (!response.ok) throw new Error('Falha ao atualizar status do pedido');
        return await response.json();
    } catch (error) {
        console.error('Erro ao atualizar status na API:', error);
        throw error;
    }
};

export const deletarPedido = async (id) => {
    try {
        const response = await fetch(`${API_URL}/pedidos/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Falha ao excluir pedido');
        return await response.json();
    } catch (error) {
        console.error('Erro ao excluir pedido na API:', error);
        throw error;
    }
};
