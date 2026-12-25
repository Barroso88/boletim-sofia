import { PESSOAS } from '../services/quem';

// Escolha de quem fez o registo, nos formulários de edição.
const EscolherQuem = ({ valor, onMudar }) => (
  <div className="input-group">
    <span className="input-label">Quem foi</span>
    <div className="quem-escolha" role="radiogroup" aria-label="Quem foi">
      {PESSOAS.map((pessoa) => (
        <button key={pessoa} type="button" role="radio" aria-checked={valor === pessoa} data-quem={pessoa} onClick={() => onMudar(pessoa)}>
          {pessoa}
        </button>
      ))}
    </div>
  </div>
);

export default EscolherQuem;
