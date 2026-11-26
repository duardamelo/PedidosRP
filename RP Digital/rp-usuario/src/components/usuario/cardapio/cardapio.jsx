import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../../firebaseConfig'; 
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; 
import './Cardapio.css';

export default function Cardapio() {
  const navigate = useNavigate();
  const [pratoDoDia, setPratoDoDia] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [diaNomeAmigavel, setDiaNomeAmigavel] = useState("");

  // 1. Função que detecta o dia da semana atual e busca no Firebase
  const carregarPratoDoDiaAtual = async () => {
    try {
      const diasSemana = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
      const nomesAmigaveis = {
        segunda: "Segunda-feira",
        terca: "Terça-feira",
        quarta: "Quarta-feira",
        quinta: "Quinta-feira",
        sexta: "Sexta-feira",
        sabado: "Sábado",
        domingo: "Domingo"
      };

      // Pega o número do dia hoje (0 = Domingo, 1 = Segunda, 2 = Terça...)
      const hojeNumero = new Date().getDay(); 
      let diaChave = diasSemana[hojeNumero];

      // Ajuste de segurança: Se for sábado ou domingo, mostra o cardápio de segunda por padrão
      if (diaChave === "sabado" || diaChave === "domingo") {
        diaChave = "segunda";
      }

      setDiaNomeAmigavel(nomesAmigaveis[diaChave]);

      // Busca o documento correspondente ao dia de hoje na coleção 'cardapio'
      const docRef = doc(db, "cardapio", diaChave);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setPratoDoDia({ id: docSnap.id, ...docSnap.data() });
      } else {
        setPratoDoDia(null); // Nenhum prato configurado para hoje
      }
    } catch (error) {
      console.error("Erro ao carregar o prato do dia:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarPratoDoDiaAtual();
  }, []);

  // 2. Nova Função de clique: Apenas valida estoque local e joga para a tela de revisão
  const adicionarItem = (item) => {
    if (item.quantidadeDisponivel <= 0) {
      alert("Desculpe, as porções para este prato já esgotaram hoje!");
      return;
    }
    // Encaminha para o checkout/revisão (Pedidos.jsx) para escolher os opcionais
    navigate('/checkout');
  };

  const handleLogout = () => {
    signOut(auth).then(() => {
      navigate('/'); 
    });
  };

  if (carregando) {
    return <div style={{ color: '#333', textAlign: 'center', marginTop: '50px' }}>Carregando cardápio do dia...</div>;
  }

  return (
    <div className="cardapio-body">
      {/* CABEÇALHO DO SISTEMA */}
      <header className="rp-header">
        <div className="logo">RP DIGITAL</div>
        <nav>
          <Link to="/cardapio">Cardápio</Link>
          <Link to="/pedidos">Meus Pedidos</Link>
          <a onClick={handleLogout} style={{ cursor: 'pointer' }}>Sair</a>
        </nav>
      </header>

      <div className="container-cardapio">
        {/* Mostra dinamicamente o dia de hoje */}
        <div className="titulo-cardapio">Cardápio de Hoje — {diaNomeAmigavel}</div>

        <div className="grid-cardapio" style={{ display: 'flex', justifyContent: 'center' }}>
          
          {/* SEÇÃO ÚNICA: PRATO PRINCIPAL DO DIA */}
          {!pratoDoDia || !pratoDoDia.nome ? (
            <p style={{ color: '#666', textAlign: 'center', marginTop: '20px' }}>
              Nenhum prato principal configurado para hoje pela administração.
            </p>
          ) : (
            (() => {
              const temEstoque = pratoDoDia.quantidadeDisponivel > 0;
              return (
                <div className="card-rp" style={{ opacity: temEstoque ? 1 : 0.6, borderLeft: '5px solid #2e7d32', width: '100%', maxWidth: '500px' }}>
                  <div className="info-rp">
                    <span style={{ fontSize: '11px', background: '#2e7d32', color: 'white', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                      PRATO PRINCIPAL
                    </span>
                    <div className="nome-item" style={{ marginTop: '5px' }}>{pratoDoDia.nome}</div>
                    <div className="desc-item">{pratoDoDia.descricao}</div>
                    <div className="preco-item">R$ {parseFloat(pratoDoDia.preco || 0).toFixed(2)}</div>
                    
                    <div className="qtd-estoque" style={{ color: temEstoque ? '#2e7d32' : '#d32f2f', marginTop: '10px', fontWeight: '500' }}>
                      {temEstoque ? `Disponíveis: ${pratoDoDia.quantidadeDisponivel} porções` : "❌ Esgotado hoje"}
                    </div>
                  </div>

                  <button 
                    className="btn-add" 
                    onClick={() => adicionarItem(pratoDoDia)}
                    disabled={!temEstoque}
                    style={{ marginTop: '15px' }}
                  >
                    {temEstoque ? "Agendar Refeição" : "Esgotado"}
                  </button>
                </div>
              );
            })()
          )}

        </div>
      </div>
    </div>
  );
}