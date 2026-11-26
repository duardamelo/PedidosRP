import React, { useState } from 'react';
import { auth, db } from '../../firebaseConfig'; // Puxa o auth e o db do Firestore
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Elementos para buscar o perfil do usuário
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !senha) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    setCarregando(true);

    try {
      // 1. Autentica o usuário com e-mail e senha no Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, senha);
      const uid = userCredential.user.uid;

      // 2. Busca o documento do usuário na coleção "usuarios" usando o UID dele
      const docRef = doc(db, "usuarios", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const dadosUsuario = docSnap.data();

        // 3. Verifica o papel (role/tipo) do usuário e redireciona para a tela correta
        // ATENÇÃO: Verifique se no seu banco o campo chama-se 'tipo', 'role' ou 'perfil'
        if (dadosUsuario.tipo === 'funcionario' || dadosUsuario.role === 'funcionario') {
          alert("Login efetuado como Funcionário!");
          navigate('/admin'); // Joga para o Painel do Administrador
        } else {
          alert("Login efetuado com sucesso!");
          navigate('/cardapio'); // Joga para a Tela do Aluno/Usuário
        }
      } else {
        // Caso a conta exista no Auth mas não tenha dados no Firestore, entra como padrão aluno
        console.warn("Perfil do usuário não encontrado no Firestore. Redirecionando para o cardápio padrão.");
        navigate('/cardapio');
      }

    } catch (error) {
      console.error("Erro ao fazer login:", error);
      // Tratamento de erros comuns do Firebase
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        alert("E-mail ou senha incorretos.");
      } else {
        alert("Erro ao tentar entrar no sistema. Tente novamente.");
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-body">
      <div className="container-login">
        <div className="titulo-login">RP DIGITAL</div>
        <form onSubmit={handleLogin}>
          <div className="campo-input">
            <input 
              type="email" 
              placeholder="Digite seu e-mail" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={carregando}
            />
          </div>
          <div className="campo-input">
            <input 
              type="password" 
              placeholder="Digite sua senha" 
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              disabled={carregando}
            />
          </div>
          <button type="submit" className="btn-entrar" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <div className="link-cadastro">
          Não tem uma conta? <Link to="/cadastro">Cadastre-se aqui</Link>
        </div>
      </div>
    </div>
  );
}