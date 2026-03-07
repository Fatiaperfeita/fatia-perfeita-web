import React, { useState, useEffect, useMemo } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { getPedidos } from '../services/api';
import { formatarMoedaInteiro } from '../utils/utils';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const Relatorios = () => {
    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtroPeriodo, setFiltroPeriodo] = useState('30'); // '7', '30', '90', 'mes_atual'

    useEffect(() => {
        const fetchDados = async () => {
            setLoading(true);
            const data = await getPedidos();
            const hojeStr = new Date().toISOString().split('T')[0];
            setPedidos(data.filter(p => p.dataRetirada <= hojeStr));
            setLoading(false);
        };
        fetchDados();
    }, []);

    const pedidosFiltrados = useMemo(() => {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        return pedidos.filter(p => {
            const dataPed = new Date(p.dataRetirada);
            const diffTime = Math.abs(hoje - dataPed);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (filtroPeriodo === '7') return diffDays <= 7 && dataPed <= hoje;
            if (filtroPeriodo === '30') return diffDays <= 30 && dataPed <= hoje;
            if (filtroPeriodo === '90') return diffDays <= 90 && dataPed <= hoje;
            if (filtroPeriodo === 'mes_atual') {
                return dataPed.getMonth() === hoje.getMonth() && dataPed.getFullYear() === hoje.getFullYear();
            }
            return true;
        });
    }, [pedidos, filtroPeriodo]);

    const metrics = useMemo(() => {
        const concluidos = pedidosFiltrados.filter(p => p.status === 'concluido' || p.status === 'pago');
        const cancelados = pedidosFiltrados.filter(p => p.status === 'cancelado');

        const faturamento = concluidos.reduce((acc, p) => acc + (p.valor || 0), 0);
        const ticketMedio = concluidos.length > 0 ? faturamento / concluidos.length : 0;

        const saboresContagem = concluidos.reduce((acc, p) => {
            acc[p.sabor] = (acc[p.sabor] || 0) + 1;
            return acc;
        }, {});
        const topSabor = Object.entries(saboresContagem).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

        return {
            faturamento,
            ticketMedio,
            totalConcluidos: concluidos.length,
            totalCancelados: cancelados.length,
            taxaConversao: pedidosFiltrados.length > 0 ? (concluidos.length / pedidosFiltrados.length) * 100 : 0,
            topSabor
        };
    }, [pedidosFiltrados]);

    const chartData = useMemo(() => {
        // Line Chart: Daily Sales
        const ultimos30Labels = [];
        const ultimos30Values = [];
        for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dStr = d.toISOString().split('T')[0];
            const displayDate = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            ultimos30Labels.push(displayDate);

            const totalDia = pedidosFiltrados
                .filter(p => p.dataRetirada === dStr && (p.status === 'concluido' || p.status === 'pago'))
                .reduce((acc, p) => acc + (p.valor || 0), 0);
            ultimos30Values.push(totalDia);
        }

        const lineData = {
            labels: ultimos30Labels,
            datasets: [{
                label: 'Faturamento Diário',
                data: ultimos30Values,
                fill: true,
                borderColor: '#F59E0B',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointBackgroundColor: '#F59E0B',
            }]
        };

        // Pie Chart: Flavors
        const flavorsMap = pedidosFiltrados.reduce((acc, p) => {
            if (p.status === 'concluido' || p.status === 'pago') {
                acc[p.sabor] = (acc[p.sabor] || 0) + 1;
            }
            return acc;
        }, {});

        const pieData = {
            labels: Object.keys(flavorsMap),
            datasets: [{
                data: Object.values(flavorsMap),
                backgroundColor: COLORS,
                borderWidth: 2,
                borderColor: '#fff',
            }]
        };

        // Bar Chart: Monthly
        const monthlyLabels = [];
        const monthlyValues = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleDateString('pt-BR', { month: 'short' });
            monthlyLabels.push(label);

            const totalMes = pedidos
                .filter(p => p.dataRetirada.startsWith(mKey) && (p.status === 'concluido' || p.status === 'pago'))
                .reduce((acc, p) => acc + (p.valor || 0), 0);
            monthlyValues.push(totalMes);
        }

        const barData = {
            labels: monthlyLabels,
            datasets: [{
                label: 'Faturamento Mensal',
                data: monthlyValues,
                backgroundColor: '#3B82F6',
                borderRadius: 8,
                barThickness: 40,
            }]
        };

        return { lineData, pieData, barData };
    }, [pedidos, pedidosFiltrados]);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: '#1E293B',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                borderRadius: 8,
                displayColors: false,
                callbacks: {
                    label: function (context) {
                        return formatarMoedaInteiro(context.parsed.y);
                    }
                }
            }
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
            y: {
                grid: { color: '#f1f5f9' },
                ticks: {
                    color: '#94a3b8',
                    callback: function (value) {
                        return formatarMoedaInteiro(value);
                    }
                }
            }
        }
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: { usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 12 } }
            },
            tooltip: { backgroundColor: '#1E293B', padding: 12, borderRadius: 8 }
        }
    };

    const exportCSV = () => {
        const headers = ['Data', 'Cliente', 'Produto', 'Sabor', 'Tamanho', 'Valor', 'Status'];
        const rows = pedidosFiltrados.map(p => [
            p.dataRetirada,
            p.cliente,
            p.produto,
            p.sabor,
            p.tamanho,
            p.valor,
            p.status
        ]);

        let csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `relatorio_vendas_${filtroPeriodo}dias.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 space-y-8 bg-slate-50 min-h-screen pb-24 md:pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Relatórios e Métricas</h1>
                    <p className="text-slate-500">Acompanhe o desempenho do seu negócio</p>
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={filtroPeriodo}
                        onChange={(e) => setFiltroPeriodo(e.target.value)}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                        <option value="7">Últimos 7 dias</option>
                        <option value="30">Últimos 30 dias</option>
                        <option value="90">Últimos 90 dias</option>
                        <option value="mes_atual">Este Mês</option>
                    </select>
                    <button
                        onClick={exportCSV}
                        className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        CSV
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard title="Vendas Brutas" value={formatarMoedaInteiro(metrics.faturamento)} trend="+12%" color="text-orange-600" />
                <MetricCard title="Ticket Médio" value={formatarMoedaInteiro(metrics.ticketMedio)} color="text-blue-600" />
                <MetricCard title="Pedidos Concluídos" value={metrics.totalConcluidos} color="text-green-600" />
                <MetricCard title="Taxa de Sucesso" value={`${metrics.taxaConversao.toFixed(1)}%`} color="text-purple-600" />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6">Evolução de Faturamento Diário</h3>
                    <div className="h-72">
                        <Line data={chartData.lineData} options={chartOptions} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6">Volume por Sabor</h3>
                    <div className="h-72">
                        <Pie data={chartData.pieData} options={pieOptions} />
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-50 text-center">
                        <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Top Sabor</p>
                        <p className="text-xl font-bold text-slate-800">{metrics.topSabor}</p>
                    </div>
                </div>

                <div className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6">Comparativo Mensal (Faturamento)</h3>
                    <div className="h-64">
                        <Bar data={chartData.barData} options={chartOptions} />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Histórico de Vendas</h3>
                    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-full uppercase">
                        {pedidosFiltrados.length} Registros
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Data</th>
                                <th className="px-6 py-4">Cliente</th>
                                <th className="px-6 py-4">Sabor</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Valor</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {pedidosFiltrados.slice(0, 50).map(p => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 text-sm text-slate-600">{p.dataRetirada.split('-').reverse().join('/')}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-slate-800">{p.cliente}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{p.sabor}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${p.status === 'concluido' ? 'bg-green-100 text-green-700' :
                                            p.status === 'cancelado' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-slate-800 text-right">{formatarMoedaInteiro(p.valor)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, trend, color }) => (
    <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100">
        <p className="text-xs md:text-sm text-slate-500 font-medium mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
            <h4 className={`text-xl md:text-2xl font-bold ${color}`}>{value}</h4>
            {trend && <span className="text-[10px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded-full font-bold">{trend}</span>}
        </div>
    </div>
);

export default Relatorios;
