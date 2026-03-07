import React, { useState, useEffect } from 'react';
import StatusBadge from './StatusBadge';
import { STATUS_PEDIDO } from '../../constants/constants';
import { atualizarStatusPedido } from '../../services/api';

const PedidoCardMobile = ({
    id,
    cliente,
    horaRetirada,
    produto,
    tamanho,
    sabor,
    status,
    valor,
    onClick // Added onClick prop
}) => {
    const [localStatus, setLocalStatus] = useState(status);
    const [isUpdating, setIsUpdating] = useState(false);

    // Sync external prop changes (e.g., when Dashboard refetches on focus)
    useEffect(() => {
        setLocalStatus(status);
    }, [status]);

    // Construct product summary
    const produtoResumo = `${produto} • ${tamanho} • ${sabor}`;

    const handleStatusChange = async (e) => {
        const novoStatus = e.target.value;
        if (novoStatus === localStatus) return;

        // Optimistic update
        const statusAnterior = localStatus;
        setLocalStatus(novoStatus);
        setIsUpdating(true);

        try {
            await atualizarStatusPedido(id, novoStatus);
        } catch (error) {
            console.error(error);
            // Revert on error
            setLocalStatus(statusAnterior);
            alert("Erro ao atualizar status. Tente novamente.");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div
            onClick={onClick}
            className="bg-white rounded-2xl shadow-sm p-4 mb-3 border border-slate-100 flex flex-col justify-between relative h-full min-h-[110px] 
                       active:scale-[0.98] transition-all touch-manipulation cursor-pointer hover:border-orange-200
                       md:p-6 md:mb-0 md:min-h-[180px] md:hover:shadow-md md:hover:-translate-y-1 lg:px-6"
        >

            {/* Row 1: Status Dot + Time + Value (Responsive Grid on Desktop) */}
            <div className="flex items-center justify-between mb-1 md:mb-2 lg:grid lg:grid-cols-[100px_1fr_110px] lg:items-center">
                <div className="flex items-center gap-2 md:gap-3 lg:min-w-[100px]">
                    <StatusBadge status={localStatus} mini={true} />
                    <span className="text-base md:text-xl font-bold text-slate-800 tracking-tight">{horaRetirada}</span>
                </div>

                {/* Space for Client Name on middle col if needed, but we keep it empty here to match Row 2 */}
                <div className="hidden lg:block"></div>

                <div className="text-right text-base md:text-xl font-bold text-slate-900 bg-slate-50 md:bg-transparent px-2 md:px-0 rounded-lg lg:min-w-[110px]">
                    {valor ? `R$ ${valor.toFixed(0)},00` : ''}
                </div>
            </div>

            {/* Row 2: Client Name */}
            <div className="mb-px md:mb-2 text-slate-900">
                <h3 className="font-bold text-[14px] md:text-lg leading-tight truncate">
                    {cliente}
                </h3>
            </div>

            {/* Row 3: Product Summary */}
            <div className="mb-2 md:mb-4">
                <p className="text-[13px] md:text-sm text-slate-500 truncate md:whitespace-normal md:line-clamp-2">
                    {produtoResumo}
                </p>
            </div>

            {/* Row 4: Status Badge (Small/Full) */}
            <div className="flex items-center justify-between">
                <div
                    className={`relative inline-flex items-center transition-opacity ${isUpdating ? 'opacity-50' : ''}`}
                    onClick={(e) => e.stopPropagation()}
                    title="Mudar status"
                >
                    <select
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        value={localStatus}
                        onChange={handleStatusChange}
                        disabled={isUpdating}
                    >
                        {Object.entries(STATUS_PEDIDO).map(([key, info]) => (
                            <option key={key} value={key}>{info.texto}</option>
                        ))}
                    </select>
                    <StatusBadge status={localStatus} />
                    <div className="ml-1 opacity-50 bg-slate-100 rounded-full w-5 h-5 flex items-center justify-center border border-slate-200 pointer-events-none">
                        ⚙️
                    </div>
                </div>
            </div>

        </div>
    );
};

export default PedidoCardMobile;
