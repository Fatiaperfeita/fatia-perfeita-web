import React, { useState, useEffect } from 'react';
import { SABORES, TAMANHOS, HORARIOS_DISPONIVEIS, ADICIONAIS } from '../../constants/constants';
import { atualizarPedido } from '../../services/api';

const EditarPedidoModal = ({ isOpen, onClose, pedido, onSaved }) => {
    const [formData, setFormData] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen && pedido) {
            setFormData({ ...pedido });
        }
    }, [isOpen, pedido]);

    // Automatically calculate price when size or packaging changes
    useEffect(() => {
        if (!formData) return;

        const tamanhoSelecionado = TAMANHOS.find(t => t.nome === formData.tamanho);
        let valorBase = tamanhoSelecionado ? tamanhoSelecionado.valor : 0;

        if (formData.embalagem) {
            valorBase += ADICIONAIS.EMBALAGEM.valor;
        }

        if (formData.valor !== valorBase) {
            setFormData(prev => ({ ...prev, valor: valorBase }));
        }
    }, [formData?.tamanho, formData?.embalagem]);

    if (!isOpen || !formData) return null;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            // Convert valor to number just in case
            const updates = { ...formData, valor: Number(formData.valor) };
            await atualizarPedido(pedido.id, updates);
            if (onSaved) onSaved();
            onClose();
        } catch (error) {
            console.error('Erro ao atualizar:', error);
            alert('Falha ao atualizar pedido. Verifique sua conexão e tente novamente.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-modal-slide-up">

                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-orange-500 text-white rounded-t-2xl">
                    <h3 className="text-xl font-bold">Editar Pedido</h3>
                    <button onClick={onClose} className="text-white/80 hover:text-white bg-white/20 rounded-full w-8 h-8 flex items-center justify-center">
                        ✕
                    </button>
                </div>

                {/* Body - Scrollable */}
                <div className="overflow-y-auto p-6 space-y-4 text-slate-700 custom-scrollbar">
                    <form id="editarPedidoForm" onSubmit={handleSubmit} className="space-y-4">

                        {/* Cliente */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">Nome do Cliente</label>
                            <input
                                required
                                name="cliente"
                                type="text"
                                value={formData.cliente}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium text-slate-800"
                            />
                        </div>

                        {/* WhatsApp */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">WhatsApp</label>
                            <input
                                required
                                name="whatsapp"
                                type="tel"
                                value={formData.whatsapp}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium text-slate-800"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Data */}
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-1">Data de Retirada</label>
                                <input
                                    required
                                    name="dataRetirada"
                                    type="date"
                                    value={formData.dataRetirada}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 transition-all font-medium text-slate-800"
                                />
                            </div>

                            {/* Hora */}
                            <div>
                                <label className="block text-sm font-bold text-slate-600 mb-1">Hora</label>
                                <select
                                    required
                                    name="horaRetirada"
                                    value={formData.horaRetirada}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 transition-all font-medium text-slate-800"
                                >
                                    {HORARIOS_DISPONIVEIS.map(hora => (
                                        <option key={hora} value={hora}>{hora}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Sabor */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">Sabor</label>
                            <select
                                required
                                name="sabor"
                                value={formData.sabor}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 transition-all font-medium text-slate-800"
                            >
                                {SABORES.map(s => (
                                    <option key={s.nome} value={s.nome}>{s.nome}</option>
                                ))}
                            </select>
                        </div>

                        {/* Tamanho */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">Tamanho</label>
                            <select
                                required
                                name="tamanho"
                                value={formData.tamanho}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 transition-all font-medium text-slate-800"
                            >
                                {TAMANHOS.map(t => (
                                    <option key={t.nome} value={t.nome}>{t.nome} - R$ {t.valor}</option>
                                ))}
                            </select>
                        </div>

                        {/* Observações */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">Observações / Desenho</label>
                            <textarea
                                name="desenho"
                                value={formData.desenho || ''}
                                onChange={handleChange}
                                rows={3}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500 transition-all font-medium text-slate-800 custom-scrollbar"
                            ></textarea>
                        </div>

                        {/* Embalagem e Valor */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-2 gap-4 items-center">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="embalagem"
                                    checked={formData.embalagem}
                                    onChange={handleChange}
                                    className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500 border-slate-300"
                                />
                                <span className="font-bold text-slate-700">Com Embalagem</span>
                            </label>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Valor Final (R$)</label>
                                <input
                                    readOnly
                                    name="valor"
                                    type="number"
                                    value={formData.valor}
                                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2 outline-none font-bold text-orange-600 text-lg cursor-not-allowed"
                                />
                            </div>
                        </div>

                    </form>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 border-t border-slate-100 flex gap-3 bg-white rounded-b-2xl shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="editarPedidoForm"
                        disabled={isSaving}
                        className="flex-1 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-opacity flex justify-center items-center disabled:opacity-70"
                    >
                        {isSaving ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : 'Salvar Alteraçoes'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default EditarPedidoModal;
