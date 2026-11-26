import { useEffect, useState } from "react";
import { db, auth } from "../../firebaseConfig"; 
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./AdminCardapio.css"; 

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  const carregarPedidos = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "pedidos"));
      const listaPedidos = [];
      querySnapshot.forEach((doc) => {
        listaPedidos.push({ id: doc.id, ...doc.data() });
      });

      // 🌟 ORDENAÇÃO: Mais recentes no topo (Mais novos em cima, antigos embaixo)
      const listaOrdenada = listaPedidos.sort((a, b) => {
        const [diaA, mesA, anoA] = (a.dataAgendamento || "").split("/");
        const [diaB, mesB, anoB] = (b.dataAgendamento || "").split("/");
        
        const dataA = new Date(anoA, mesA - 1, diaA);
        const dataB = new Date(anoB, mesB - 1, diaB);

        // Retorna a ordem decrescente (B - A) para os mais recentes subirem
        return dataB - dataA;
      });

      setPedidos(listaOrdenada);
    } catch (error) {
      console.error("Erro ao buscar pedidos:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarPedidos();
  }, []);

  const marcarComoEntregue = async (idPedido) => {
    try {
      const pedidoRef = doc(db, "pedidos", idPedido);
      await updateDoc(pedidoRef, { status: "Entregue" });
      alert("Agendamento atualizado para Entregue.");
      carregarPedidos(); 
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
    }
  };

  const handleLogout = () => {
    signOut(auth).then(() => navigate('/'));
  };

  if (carregando) {
    return <div style={{ padding: '20px', textAlign: 'center', color: '#2e7d32', fontWeight: 'bold' }}>Carregando fila de entregas...</div>;
  }

  return (
    <div className="admin-pedidos-body">
      <div className="container-admin-pedidos">
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 style={{ margin: 0, color: '#2e7d32' }}>Fila de Pedidos Agendados</h1>
          <button onClick={handleLogout} className="btn-logout-adm">Sair da Conta</button>
        </div>
        <p style={{ color: '#666', marginTop: 0 }}>Fila de Entrega — Controle do Refeitório</p>

        <table className="tabela-admin-pedidos">
          <thead>
            <tr>
              <th>Data</th>
              <th>Aluno (Nome)</th>
              <th>Refeição / Acompanhamentos</th>
              <th>Qtd</th>
              <th>Observações</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>Nenhum agendamento cadastrado.</td>
              </tr>
            ) : (
              pedidos.map(p => {
                const ehEntregue = p.status === "Entregue";
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: '500' }}>{p.dataAgendamento}</td>
                    <td>{p.alunoNome || "Não informado"}</td>
                    <td>{p.pratoNome || "Não informado"}</td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{p.quantidade || 1}</td>
                    <td style={{ color: p.observacao ? "#d32f2f" : "#333" }}>{p.observacao || "-"}</td>
                    <td>
                      <span style={{ fontWeight: 'bold', color: ehEntregue ? "green" : "#f39c12" }}>
                        {p.status || "Pendente"}
                      </span>
                    </td>
                    <td>
                      {!ehEntregue ? (
                        <button className="btn-entregar" onClick={() => marcarComoEntregue(p.id)}>
                          Confirmar Entrega
                        </button>
                      ) : (
                        <span style={{ color: '#666', fontWeight: 'bold' }}>🏁 Concluído</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}