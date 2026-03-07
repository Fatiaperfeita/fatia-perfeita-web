import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { criarPedido } from '../services/api';
import NovoPedidoWizard from '../components/pedidos/NovoPedidoWizard';

const NovoPedidoPage = () => {
    const navigate = useNavigate();
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async (pedido) => {
        setIsSaving(true);
        try {
            await criarPedido(pedido);
            // Optionally could use a toast here
            // alert("Pedido salvo com sucesso!");
            navigate('/');
        } catch (error) {
            console.error('Erro ao salvar pedido:', error);
            alert("Erro ao salvar pedido. Tente novamente.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="pb-20">
            <NovoPedidoWizard onSave={handleSave} />
        </div>
    );
};

export default NovoPedidoPage;
