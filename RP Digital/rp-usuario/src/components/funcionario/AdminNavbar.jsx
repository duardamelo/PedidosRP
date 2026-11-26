import React from "react";

export default function AdminNavbar({ acaoMudarTela }) {
  // Estilo simples para a barra de navegação
  const navbarStyle = {
    display: "flex",
    gap: "15px",
    backgroundColor: "#333",
    padding: "10px 20px",
    marginBottom: "20px",
    borderRadius: "4px"
  };

  // Estilo para os botões do menu
  const buttonStyle = {
    backgroundColor: "transparent",
    color: "white",
    border: "none",
    padding: "8px 12px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold"
  };

  return (
    <nav style={navbarStyle}>
      <button style={buttonStyle} onClick={() => acaoMudarTela("cardapio")}>
        🍽️ Gerenciar Cardápio
      </button>
      <button style={buttonStyle} onClick={() => acaoMudarTela("pedidos")}>
        📋 Fila de Pedidos
      </button>
      <button style={buttonStyle} onClick={() => acaoMudarTela("estoque")}>
        📦 Estoque de Pratos
      </button>
    </nav>
  );
}