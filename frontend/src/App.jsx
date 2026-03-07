import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import DashboardMobile from './pages/DashboardMobile';
import NovoPedidoPage from './pages/NovoPedidoPage';
import Relatorios from './pages/Relatorios';
import ErrorBoundary from './components/common/ErrorBoundary';

if (import.meta.env.DEV) {
  const react = await import('react');
  window.React = react;
  console.log('React version:', react.version);
}

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardMobile />} />
            <Route path="/novo" element={<NovoPedidoPage />} />
            <Route path="/relatorios" element={<Relatorios />} />
            <Route path="/perfil" element={<div className="p-4 text-center text-slate-400">Perfil (Em Breve)</div>} />
          </Routes>
        </Layout>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
