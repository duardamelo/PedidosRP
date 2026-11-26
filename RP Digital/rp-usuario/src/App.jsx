import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/login/Login';
import Cadastro from './components/cadastro/Cadastro';
import Cardapio from './components/usuario/cardapio/Cardapio'; 
import Pedidos from './components/usuario/pedidos/Pedidos';
import PainelAdmin from "./components/funcionario/PainelAdmin";
import Checkout from './components/usuario/checkout/Checkout';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        
        {/* Telas de Autenticação */}
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} /> 
        
        {/* Telas do Usuário */}
        <Route path="/cardapio" element={<Cardapio />} /> 
        <Route path="/checkout" element={<Checkout />} />
		<Route path="/pedidos" element={<Pedidos />} />
        
        {/* Tela do Funcionário */}
        <Route path="/admin" element={<PainelAdmin />} />
      </Routes>
    </Router>
  );
}

export default App;