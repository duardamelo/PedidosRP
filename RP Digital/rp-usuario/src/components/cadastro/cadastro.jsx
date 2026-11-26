import React, { useState } from 'react';
import { auth, db } from '../../firebaseConfig'; 
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore'; 
import { useNavigate, Link } from 'react-router-dom';
import './Cadastro.css';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [ehFuncionario, setEhFuncionario] = useState(false);
  const [codigoAcesso, setCodigoAcesso] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const CHAVE_SECRETA_ADMIN = "RU_COZINHA_2026";

  const handleCadastro = async (e) => {
    e.preventDefault();

    if (!nome || !email || !senha || !confirmarSenha) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (senha !== confirmarSenha) {
      alert("As senhas não coincidem!");
      return;
    }

    if (ehFuncionario && codigoAcesso !== CHAVE_SECRETA_ADMIN) {
      alert("Código de acesso de funcionário inválido! Verifique com a gerência.");
      return;
    }

    setCarregando(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
      const uid = userCredential.user.uid;
      const papelUsuario = ehFuncionario ? "funcionario" : "aluno";

      await setDoc(doc(db, "usuarios", uid), {
        nome: nome.trim(),
        email: email,
        tipo: papelUsuario,
        dataCriacao: new Date().toLocaleDateString("pt-BR")
      });

      alert(`Conta de ${papelUsuario} criada com sucesso! Faça login para acessar.`);
      navigate('/'); 

    } catch (error) {
      console.error("Erro ao realizar cadastro:", error);
      if (error.code === 'auth/email-already-in-use') {
        alert("Este e-mail já está cadastrado.");
      } else if (error.code === 'auth/weak-password') {
        alert("A senha deve ter no mínimo 6 caracteres.");
      } else {
        alert("Erro no cadastro. Tente novamente.");
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="cadastro-body">
      <div className="container-cadastro">
        <div className="titulo-cadastro">RP DIGITAL</div>
        
        <form onSubmit={handleCadastro}>
          
          <div className="campo-input">
            <input 
              type="text" 
              placeholder="Nome Completo" 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              disabled={carregando}
            />
          </div>

          <div className="campo-input">
            <input 
              type="email" 
              placeholder="E-mail Acadêmico" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={carregando}
            />
          </div>

          <div className="campo-input">
            <input 
              type="password" 
              placeholder="Senha (mínimo 6 dígitos)" 
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              disabled={carregando}
            />
          </div>

          <div className="campo-input">
            <input 
              type="password" 
              placeholder="Confirme a Senha" 
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              disabled={carregando}
            />
          </div>

          {/* Seção do Checkbox reformulada com a nova classe CSS */}
          <div className="checkbox-container">
            <input 
              type="checkbox" 
              id="checkFunc"
              checked={ehFuncionario}
              onChange={(e) => {
                setEhFuncionario(e.target.checked);
                if(!e.target.checked) setCodigoAcesso('');
              }}
            />
            <label htmlFor="checkFunc">
              Sou funcionário do refeitório
            </label>
          </div>

          {/* Campo de Código Corporativo dinâmico */}
          {ehFuncionario && (
            <div className="campo-input">
              <input 
                type="text" 
                placeholder="Código de Acesso Corporativo" 
                value={codigoAcesso}
                onChange={(e) => setCodigoAcesso(e.target.value)}
                disabled={carregando}
                style={{ border: '1px solid #2e7d32' }} 
              />
            </div>
          )}

          <button type="submit" className="btn-cadastrar" disabled={carregando}>
            {carregando ? "Processando..." : "Cadastrar"}
          </button>
        </form>

        <div className="link-login">
          Já tem uma conta? <Link to="/">Faça login aqui</Link>
        </div>
      </div>
    </div>
  );
}