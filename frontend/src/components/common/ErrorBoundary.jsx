import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ErrorBoundary = ({ children }) => {
    const [hasError, setHasError] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const errorHandler = (event) => {
            console.error('ErrorBoundary capturou um erro:', event.error);
            setError(event.error);
            setHasError(true);
            // event.preventDefault(); // Opcional: silenciar o erro no console
        };

        window.addEventListener('error', errorHandler);
        window.addEventListener('unhandledrejection', errorHandler);

        return () => {
            window.removeEventListener('error', errorHandler);
            window.removeEventListener('unhandledrejection', errorHandler);
        };
    }, []);

    if (hasError) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center border border-slate-100">
                    <div className="text-red-500 text-5xl mb-6">⚠️</div>
                    <h2 className="text-2xl font-black text-slate-800 mb-3 uppercase tracking-tight">
                        Ops! Algo deu errado
                    </h2>
                    <p className="text-slate-500 mb-8 font-medium">
                        Ocorreu um erro inesperado. Tente recarregar a página ou voltar para a tela inicial.
                    </p>
                    <div className="space-y-3">
                        <button
                            onClick={() => window.location.reload()}
                            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
                        >
                            🔁 Recarregar Página
                        </button>
                        <button
                            onClick={() => {
                                setHasError(false);
                                navigate('/');
                            }}
                            className="w-full bg-slate-100 text-slate-600 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-[0.98]"
                        >
                            ← Voltar para Início
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return children;
};

export default ErrorBoundary;
