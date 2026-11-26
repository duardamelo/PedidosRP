import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../../firebaseConfig';
import { signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc, addDoc, collection } from 'firebase/firestore';

export default function Checkout() {
  const navigate = useNavigate();
  const [pratoSelecionado, setPratoSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  
  // Parâmetros do agendamento
  const [quantidade, setQuantidade] = useState(1);
  const [incluirSuco, setIncluirSuco] = useState(false);
  const [incluirFruta, setIncluirFruta] = useState(false);
  const [observacao, setObservacao] = useState('');

  const PRECO_REFEICAO = 1.00;

  const carregarResumoRefeicao = async () => {
    try {
      const diasSemana = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
      const hojeNumero = new Date().getDay();
      let diaChave = diasSemana[hojeNumero];

      if (diaChave === "sabado" || diaChave === "domingo") {
        diaChave = "segunda";
      }

      const docRef = doc(db, "cardapio", diaChave);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setPratoSelecionado({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error("Erro ao buscar dados do prato:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarResumoRefeicao();
  }, []);

  const calcularTotal = () => {
    return quantidade * PRECO_REFEICAO;
  };

  const handleConfirmarPedidoExecutivo = async () => {
    if (!pratoSelecionado) return;

    if (pratoSelecionado.quantidadeDisponivel < quantidade) {
      alert(`Estoque insuficiente. Disponível: ${pratoSelecionado.quantidadeDisponivel} porções.`);
      return;
    }

    try {
      // 1. Recupera os dados do Auth e do Firestore
      const uidUsuario = auth.currentUser?.uid;
      const emailUsuario = auth.currentUser?.email || "";
      let nomeAlunoExibicao = "Usuário Logado";

      if (uidUsuario) {
        const userDocRef = doc(db, "usuarios", uidUsuario);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists() && userDocSnap.data().nome) {
          nomeAlunoExibicao = userDocSnap.data().nome;
        }
      }

      // 2. Atualiza o estoque do prato principal do dia
      const pratoRef = doc(db, "cardapio", pratoSelecionado.id);
      const novaQuantidade = pratoSelecionado.quantidadeDisponivel - quantidade;

      await updateDoc(pratoRef, {
        quantidadeDisponivel: novaQuantidade,
        disponivel: novaQuantidade > 0
      });

      // 3. Estrutura os acompanhamentos opcionais
      let acompanhamentos = [];
      if (incluirSuco) acompanhamentos.push("Suco");
      if (incluirFruta) acompanhamentos.push("Fruta");
      
      const textoAcompanhamentos = acompanhamentos.length > 0 
        ? ` (Acompanhamento: ${acompanhamentos.join(" e ")})` 
        : "";

      // 4. Grava o agendamento vinculando Nome e E-mail de forma independente
      await addDoc(collection(db, "pedidos"), {
        pratoId: pratoSelecionado.id,
        pratoNome: `${pratoSelecionado.nome}${textoAcompanhamentos}`,
        quantidade: quantidade,
        preco: calcularTotal(),
        observacao: observacao.trim(),
        alunoNome: nomeAlunoExibicao,  // Exibido para o funcionário
        alunoEmail: emailUsuario,      // Usado para o histórico do aluno
        status: "Pendente",
        dataAgendamento: new Date().toLocaleDateString("pt-BR")
      });

      alert("Agendamento realizado com sucesso.");
      navigate('/pedidos'); 

    } catch (error) {
      console.error("Erro ao confirmar agendamento:", error);
      alert("Erro ao processar o agendamento.");
    }
  };

  if (carregando) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>Carregando dados...</div>;
  }

  return (
    <div className="pedidos-body">
      <header className="rp-header">
        <div className="logo">RP DIGITAL</div>
        <nav>
          <Link to="/cardapio">Cardápio</Link>
          <Link to="/pedidos">Histórico</Link>
        </nav>
      </header>

      <div className="container-pedido">
        <div className="titulo-pedido">Confirmação do Agendamento</div>
        
        <table className="tabela-pedidos">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantidade</th>
              <th>Preço Unitário</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{pratoSelecionado?.nome || "Prato Principal"}</td>
              <td>
                <input 
                  type="number" 
                  min="1" 
                  max={pratoSelecionado?.quantidadeDisponivel || 1}
                  value={quantidade} 
                  onChange={(e) => setQuantidade(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{ width: '60px', padding: '4px', textAlign: 'center' }}
                />
              </td>
              <td>R$ {PRECO_REFEICAO.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <div className="secao-pedido" style={{ marginTop: '20px', padding: '15px', background: '#f9f9f9', borderRadius: '6px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '10px', color: '#333' }}>Acompanhamentos</h3>
          <label style={{ display: 'flex', gap: '10px', marginBottom: '10px', cursor: 'pointer' }}>
            <input type="checkbox" checked={incluirSuco} onChange={(e) => setIncluirSuco(e.target.checked)} style={{ width: 'auto' }} />
            <span>Suco</span>
          </label>
          <label style={{ display: 'flex', gap: '10px', cursor: 'pointer' }}>
            <input type="checkbox" checked={incluirFruta} onChange={(e) => setIncluirFruta(e.target.checked)} style={{ width: 'auto' }} />
            <span>Fruta</span>
          </label>
        </div>

        <div className="secao-pedido" style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '5px', color: '#333' }}>Observações</h3>
          <textarea 
            placeholder="Exemplo: sem feijão, restrições alimentares, etc."
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            rows="3"
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', resize: 'vertical', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ fontSize: '20px', fontWeight: 'bold', margin: '20px 0', textAlign: 'right', color: '#1e293b' }}>
          Valor Total: R$ {calcularTotal().toFixed(2)}
        </div>

        <button className="btn-confirmar" onClick={handleConfirmarPedidoExecutivo}>
          Confirmar Agendamento
        </button>
      </div>
    </div>
  );
}