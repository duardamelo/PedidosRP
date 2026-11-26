import React, { useState } from "react";
import AdminNavbar from "./AdminNavbar";
import AdminCardapio from "./AdminCardapio";
import AdminPedidos from "./AdminPedidos";
import AdminEstoque from "./AdminEstoque";

export default function PainelAdmin() {
  // Estado que guarda qual tela está ativa no momento
  const [telaAtiva, setTelaAtiva] = useState("cardapio");

  // Função que renderiza a tela correta dependendo do estado
  const renderizarTela = () => {
    switch (telaAtiva) {
      case "cardapio":
        return <AdminCardapio />;
      case "pedidos":
        return <AdminPedidos />;
      case "estoque":
        return <AdminEstoque />;
      default:
        return <AdminCardapio />;
    }
  };

  return (
    <div style={{ padding: "10px" }}>
      {/* Insere o menu no topo e passa a função de mudar de tela */}
      <AdminNavbar acaoMudarTela={setTelaAtiva} />
      
      {/* Renderiza a tela selecionada logo abaixo do menu */}
      {renderizarTela()}
    </div>
  );
}