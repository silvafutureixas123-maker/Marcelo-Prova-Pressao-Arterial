import { useEffect, useState } from "react";

interface RegistroPressao {
  id: number;
  nomePaciente: string;
  pressaoMaxima: number;
  pressaoMinima: number;
  classificacao: string;
  dataRegistro: string;
}

function App() {
  const [pagina, setPagina] = useState<"listar" | "cadastrar" | "filtrar" | "alterar">("listar");
  const [registros, setRegistros] = useState<RegistroPressao[]>([]);

  const [nomePaciente, setNomePaciente] = useState("");
  const [pressaoMaxima, setPressaoMaxima] = useState<number>(120);
  const [pressaoMinima, setPressaoMinima] = useState<number>(80);
  const [filtroClassificacao, setFiltroClassificacao] = useState("Normal");
  const [idEditando, setIdEditando] = useState<number | null>(null);

  const API_URL = "http://localhost:5169/api/pressao";

  useEffect(() => {
    if (pagina === "listar") {
      fetch(`${API_URL}/listar`)
        .then(res => res.json())
        .then(data => setRegistros(data));
    }
  }, [pagina]);

  const handleCadastrar = (e: React.FormEvent) => {
    e.preventDefault();
    fetch(`${API_URL}/cadastrar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nomePaciente, pressaoMaxima, pressaoMinima })
    }).then(res => {
      if (!res.ok) alert("Erro: Paciente já cadastrado!");
      else {
        setNomePaciente("");
        setPagina("listar");
      }
    });
  };

  const handleFiltrar = () => {
    fetch(`${API_URL}/listarporclassificacao/${filtroClassificacao}`)
      .then(res => res.json())
      .then(data => setRegistros(data));
  };

  const prepararEdicao = (reg: RegistroPressao) => {
    setIdEditando(reg.id);
    setPressaoMaxima(reg.pressaoMaxima);
    setPressaoMinima(reg.pressaoMinima);
    setPagina("alterar");
  };

  const handleSalvarEdicao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idEditando) return;

    fetch(`${API_URL}/alterar/${idEditando}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pressaoMaxima, pressaoMinima })
    }).then(() => {
      setIdEditando(null);
      setPagina("listar");
    });
  };

  return (
    <div style={{ padding: "30px", fontFamily: "sans-serif", maxWidth: "800px", margin: "0 auto" }}>
      <h1>🩺 Controle de Pressão Arterial</h1>

      <nav style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button onClick={() => setPagina("listar")}>Listar Todos</button>
        <button onClick={() => setPagina("cadastrar")}>Cadastrar</button>
        <button onClick={() => setPagina("filtrar")}>Filtrar</button>
      </nav>
      <hr />

      {pagina === "listar" && (
        <div>
          <h2>Todos os Registros</h2>
          <table border={1} cellPadding={8} style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr><th>ID</th><th>Paciente</th><th>Máx</th><th>Mín</th><th>Classificação</th><th>Ação</th></tr>
            </thead>
            <tbody>
              {registros.map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td><td>{r.nomePaciente}</td><td>{r.pressaoMaxima}</td><td>{r.pressaoMinima}</td><td>{r.classificacao}</td>
                  <td><button onClick={() => prepararEdicao(r)}>Editar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagina === "cadastrar" && (
        <form onSubmit={handleCadastrar} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "300px" }}>
          <h2>Cadastrar Pressão</h2>
          <input placeholder="Paciente" value={nomePaciente} onChange={e => setNomePaciente(e.target.value)} required />
          <input type="number" placeholder="Pressão Máxima" value={pressaoMaxima} onChange={e => setPressaoMaxima(Number(e.target.value))} required />
          <input type="number" placeholder="Pressão Mínima" value={pressaoMinima} onChange={e => setPressaoMinima(Number(e.target.value))} required />
          <button type="submit">Salvar</button>
        </form>
      )}

      {pagina === "filtrar" && (
        <div>
          <h2>Filtrar por Classificação</h2>
          <select value={filtroClassificacao} onChange={e => setFiltroClassificacao(e.target.value)}>
            <option value="Normal">Normal</option>
            <option value="Elevada">Elevada</option>
            <option value="Hipertensão Estágio 1">Hipertensão Estágio 1</option>
            <option value="Hipertensão Estágio 2">Hipertensão Estágio 2</option>
          </select>
          <button onClick={handleFiltrar} style={{ marginLeft: "10px" }}>Buscar</button>
          <ul style={{ marginTop: "20px" }}>
            {registros.map(r => (
              <li key={r.id}>{r.nomePaciente} - {r.pressaoMaxima}/{r.pressaoMinima} ({r.classificacao})</li>
            ))}
          </ul>
        </div>
      )}

      {pagina === "alterar" && (
        <form onSubmit={handleSalvarEdicao} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "300px" }}>
          <h2>Alterar Registro ID #{idEditando}</h2>
          <label>Pressão Máxima:</label>
          <input type="number" value={pressaoMaxima} onChange={e => setPressaoMaxima(Number(e.target.value))} required />
          <label>Pressão Mínima:</label>
          <input type="number" value={pressaoMinima} onChange={e => setPressaoMinima(Number(e.target.value))} required />
          <button type="submit">Atualizar</button>
        </form>
      )}
    </div>
  );
}

export default App;