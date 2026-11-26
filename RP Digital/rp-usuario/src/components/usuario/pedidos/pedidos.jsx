import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../../firebaseConfig';
import { signOut, onAuthStateChanged } from 'firebase/auth'; 
import { collection, query, where, getDocs } from 'firebase/firestore';
import './Pedidos.css';

export default function Pedidos() {
  const navigate = useNavigate();
  const [historico, setHistorico] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarHistoricoAluno = async (emailUsuario) => {
    try {
      const q = query(
        collection(db, "pedidos"),
        where("alunoEmail", "==", emailUsuario)
      );

      const querySnapshot = await getDocs(q);
      const lista = [];
      querySnapshot.forEach((doc) => {
        lista.push({ id: doc.id, ...doc.data() });
      });

      // 🌟 ORDENAÇÃO: Mais recentes no topo
      const listaOrdenada = lista.sort((a, b) => {
        const [diaA, mesA, anoA] = (a.dataAgendamento || "").split("/");
        const [diaB, mesB, anoB] = (b.dataAgendamento || "").split("/");
        
        const dataA = new Date(anoA, mesA - 1, diaA);
        const dataB = new Date(anoB, mesB - 1, diaB);

        return dataB - dataA;
      });

      setHistorico(listaOrdenada);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email) {
        carregarHistoricoAluno(user.email);
      } else {
        setCarregando(false);
        navigate('/');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = () => {
    signOut(auth).then(() => navigate('/'));
  };

  if (carregando) {
    return <div style={{ textAlign: 'center', marginTop: '50px', color: '#2e7d32', fontWeight: 'bold' }}>Carregando histórico de agendamentos...</div>;
  }

  return (
    <div className="pedidos-body">
      <header className="rp-header">
        <div className="logo">RP DIGITAL</div>
        <nav>
          <Link to="/cardapio">Cardápio</Link>
          <Link to="/pedidos">Histórico</Link>
          <a onClick={handleLogout} style={{ cursor: 'pointer' }}>Sair</a>
        </nav>
      </header>

      <div className="container-pedido">
        <div className="titulo-pedido">Seus Agendamentos</div>

        <table className="tabela-pedidos" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr>
              <th>Data</th>
              <th>Refeição / Acompanhamentos</th>
              <th>Qtd</th>
              <th>Observação</th>
              <th>Preço Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {historico.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  Você ainda não realizou nenhum agendamento.
                </td>
              </tr>
            ) : (
              historico.map((h) => (
                <tr key={h.id}>
                  <td>{h.dataAgendamento}</td>
                  <td>{h.pratoNome}</td>
                  <td style={{ textAlign: 'center' }}>{h.quantidade || 1}</td>
                  <td>{h.observacao || "-"}</td>
                  <td>R$ {parseFloat(h.preco || 0).toFixed(2)}</td>
                  <td style={{ 
                    fontWeight: 'bold', 
                    color: h.status === 'Entregue' ? 'green' : '#f39c12' 
                  }}>
                    {h.status || "Pendente"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}