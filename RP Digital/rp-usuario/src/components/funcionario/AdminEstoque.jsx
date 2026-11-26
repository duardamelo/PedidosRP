import React, { useEffect, useState } from "react";
import { db, auth } from "../../firebaseConfig"; 
import { collection, getDocs } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./AdminCardapio.css"; // 🌟 Garante o uso do CSS unificado

export default function AdminEstoque() {
  const [estoque, setEstoque] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  const carregarEstoque = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "cardapio"));
      const listaItens = [];
      querySnapshot.forEach((doc) => {
        listaItens.push({ id: doc.id, ...doc.data() });
      });

      const ordemDias = ["segunda", "terca", "quarta", "quinta", "sexta"];
      const listaOrdenada = listaItens.sort((a, b) => 
        ordemDias.indexOf(a.id) - ordemDias.indexOf(b.id)
      );

      setEstoque(listaOrdenada);
    } catch (error) {
      console.error("Erro ao buscar estoque:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarEstoque();
  }, []);

  const handleLogout = () => {
    signOut(auth).then(() => navigate('/'));
  };

  const formatarDia = (id) => {
    const nomes = { segunda: "Segunda-feira", terca: "Terça-feira", quarta: "Quarta-feira", quinta: "Quinta-feira", sexta: "Sexta-feira" };
    return nomes[id] || id;
  };

  if (carregando) {
    return <div style={{ padding: '20px', textAlign: 'center', color: '#2e7d32' }}>Carregando dados do estoque...</div>;
  }

  return (
    <div className="admin-estoque-body">
      <div className="container-admin-estoque">
        
        {/* Topo do container com título institucional e botão Sair */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 style={{ margin: 0, color: '#2e7d32' }}>Estoque de Pratos Disponíveis</h1>
          <button onClick={handleLogout} className="btn-logout-adm">Sair da Conta</button>
        </div>
        <p style={{ color: '#666', marginTop: 0 }}>Visualização das porções restantes configuradas para a semana.</p>

        {/* Tabela Administrativa */}
        <table className="tabela-estoque">
          <thead>
            <tr>
              <th>Dia da Semana</th>
              <th>Prato Principal</th>
              <th>Quantidade Restante</th>
              <th>Status do Prato</th>
            </tr>
          </thead>
          <tbody>
            {estoque.map((item) => {
              const qtd = item.quantidadeDisponivel || 0;
              const zerado = qtd <= 0;
              
              return (
                <tr key={item.id} className={zerado ? "estoque-zerado" : ""}>
                  <td style={{ fontWeight: 'bold' }}>{formatarDia(item.id)}</td>
                  <td>{item.nome || "Não configurado"}</td>
                  <td style={{ fontWeight: 'bold' }}>{qtd} porções</td>
                  <td>
                    <span style={{ fontWeight: 'bold', color: zerado ? "#d32f2f" : "#2e7d32" }}>
                      {zerado ? "Indisponível (Esgotado)" : "Disponível para Agendamento"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}