import { PESSOAS, getQuem } from '../services/quem';

// Escolha de quem fez o registo. Num registo novo vem marcado o nome deste telemóvel (Definições).
const EscolherQuem = ({ valor, novoRegisto = false, onMudar }) => {
  const marcado = valor || (novoRegisto ? getQuem() : null);
  return (
    <div className="input-group">
      <span className="input-label">Quem foi</span>
      <div className="quem-escolha" role="radiogroup" aria-label="Quem foi">
        {PESSOAS.map((pessoa) => (
          <button key={pessoa} type="button" role="radio" aria-checked={marcado === pessoa} data-quem={pessoa} onClick={() => onMudar(pessoa)}>
            {pessoa}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EscolherQuem;
