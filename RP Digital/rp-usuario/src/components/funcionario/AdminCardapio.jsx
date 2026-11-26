import { useEffect, useState } from "react";
import { db, auth } from "../../firebaseConfig"; 
import { collection, getDocs, doc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./AdminCardapio.css";

export default function AdminCardapio() {
  const navigate = useNavigate();

  const [diaSemana, setDiaSemana] = useState("segunda");
  const [nomePrato, setNomePrato] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("1.00");
  const [quantidade, setQuantidade] = useState("30"); 

  const [cardapioSemanal, setCardapioSemanal] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarCardapioCompleto = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "cardapio"));
      const listaDias = [];
      querySnapshot.forEach((doc) => {
        listaDias.push({ id: doc.id, ...doc.data() });
      });
      
      const ordemDias = ["segunda", "terca", "quarta", "quinta", "sexta"];
      const listaOrdenada = listaDias.sort((a, b) => 
        ordemDias.indexOf(a.id) - ordemDias.indexOf(b.id)
      );

      setCardapioSemanal(listaOrdenada);
    } catch (error) {
      console.error("Erro ao buscar cardápio semanal:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarCardapioCompleto();
  }, []);

  const handleSalvarDia = async (e) => {
    e.preventDefault();

    if (!nomePrato || !descricao || !preco || !quantidade) {
      alert("Por favor, preencha todos os campos!");
      return;
    }

    const qtdNumero = parseInt(quantidade);

    try {
      await setDoc(doc(db, "cardapio", diaSemana), {
        nome: nomePrato,
        descricao: descricao,
        preco: parseFloat(preco),
        quantidadeDisponivel: qtdNumero,
        disponivel: qtdNumero > 0
      }, { merge: true });

      alert(`Cardápio de ${diaSemana.toUpperCase()} atualizado com sucesso!`);
      setNomePrato("");
      setDescricao("");
      setQuantidade("30"); 
      carregarCardapioCompleto();
    } catch (error) {
      console.error("Erro ao salvar o cardápio do dia:", error);
      alert("Erro ao atualizar o cardápio.");
    }
  };

  const handleLogout = () => {
    signOut(auth).then(() => navigate('/'));
  };

  const formatarDia = (id) => {
    const nomes = { segunda: "Segunda-feira", terca: "Terça-feira", quarta: "Quarta-feira", quinta: "Quinta-feira", sexta: "Sexta-feira" };
    return nomes[id] || id;
  };

  if (carregando) {
    return <div style={{ padding: '20px', textAlign: 'center', color: '#2e7d32', fontWeight: 'bold' }}>Carregando cronograma...</div>;
  }

  return (
    <div className="admin-cardapio-body">
      <div className="container-admin-cardapio">
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 style={{ margin: 0, color: '#2e7d32' }}>Definição do Cardápio Semanal (RU)</h1>
          <button onClick={handleLogout} className="btn-logout-adm">Sair da Conta</button>
        </div>
        <p style={{ color: '#666', marginTop: 0 }}>Configure aqui o prato fixo principal para cada dia da semana.</p>

        {/* Formulário de Configuração */}
        <div className="form-configurar-dia">
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#333' }}>Configurar Prato do Dia</h3>
          <form onSubmit={handleSalvarDia}>
            
            <div className="form-group">
              <label>Dia da Semana:</label>
              <select value={diaSemana} onChange={(e) => setDiaSemana(e.target.value)}>
                <option value="segunda">Segunda-feira</option>
                <option value="terca">Terça-feira</option>
                <option value="quarta">Quarta-feira</option>
                <option value="quinta">Quinta-feira</option>
                <option value="sexta">Sexta-feira</option>
              </select>
            </div>

            <div className="form-group">
              <label>Prato Principal:</label>
              <input type="text" placeholder="Ex: Frango Cozido com Legumes" value={nomePrato} onChange={(e) => setNomePrato(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Acompanhamentos / Descrição:</label>
              <textarea placeholder="Ex: Arroz, feijão, macarrão e salada" value={descricao} onChange={(e) => setDescricao(e.target.value)} rows="3" />
            </div>

            <div className="form-group">
              <label>Quantidade de Porções Disponíveis:</label>
              <input type="number" min="0" placeholder="Ex: 30" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Preço:</label>
              <input type="number" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} />
            </div>

            <button type="submit" className="btn-salvar-cronograma">
              Salvar no Cronograma Semanal
            </button>
          </form>
        </div>

        <h2>Cronograma Atual do Refeitório</h2>
        <table className="tabela-cronograma">
          <thead>
            <tr>
              <th>Dia da Semana</th>
              <th>Prato Principal</th>
              <th>Acompanhamentos</th>
              <th>Preço</th>
            </tr>
          </thead>
          <tbody>
            {cardapioSemanal.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 'bold' }}>{formatarDia(c.id)}</td>
                <td>{c.nome || "Não configurado"}</td>
                <td>{c.descricao || "-"}</td>
                <td>R$ {parseFloat(c.preco || 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}