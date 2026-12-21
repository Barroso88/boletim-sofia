import { Plus, Pencil, Trash2 } from 'lucide-react';
import './pecas.css';

// Peças do novo desenho, iguais às da maquete aprovada.
export const Titulo = ({ titulo, sub }) => (
  <>
    <h1 className="m-h1">{titulo}</h1>
    {sub && <p className="m-sub">{sub}</p>}
  </>
);

export const Separadores = ({ lista, atual, onMudar }) => (
  <div className="m-pc m-tabs" role="tablist">
    {lista.map(([id, nome, Icone]) => (
      <button key={id} type="button" role="tab" aria-selected={id === atual} onClick={() => onMudar(id)}>
        <Icone size={20} />
        {nome}
      </button>
    ))}
  </div>
);

// Título de secção, com um botão pequeno à direita quando faz sentido
export const Seccao = ({ titulo, cor, children }) => (
  <div className="m-sec">
    <h3 className="m-t" style={cor ? { '--f': cor } : undefined}>{titulo}</h3>
    {children}
  </div>
);

export const Botao = ({ children, pequeno, icone: Icone = Plus, ...resto }) => (
  <button type="button" className={`m-cta${pequeno ? ' m-pequeno' : ''}`} {...resto}>
    <Icone size={18} />
    {children}
  </button>
);

export const Lista = ({ children, cor }) => <div className={`m-pc m-lista${cor ? ` m-cartoes ${cor}` : ""}`}>{children}</div>;

// Linha com autocolante; se tiver onClick, a parte do texto é um botão
export const Item = ({ a, b, selo, titulo, detalhe, fim, onClick }) => {
  const corpo = (
    <>
      <span className="m-st">{selo || <><b className={b === "" ? "m-hora" : undefined}>{a}</b><span>{b}</span></>}</span>
      <span className="m-texto">
        <strong>{titulo}</strong>
        {detalhe && <small>{detalhe}</small>}
      </span>
    </>
  );
  return (
    <div className="m-it">
      {onClick ? <button type="button" className="m-abrir" onClick={onClick}>{corpo}</button> : <div className="m-abrir">{corpo}</div>}
      {fim}
    </div>
  );
};

export const Curva = ({ pontos, cor }) => {
  if (pontos.length === 0) return <p className="m-sub">Sem registos ainda.</p>;
  const valores = pontos.map((p) => p.valor);
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const x = (i) => (pontos.length === 1 ? 170 : 14 + i * (312 / (pontos.length - 1)));
  const y = (v) => (max === min ? 66 : 112 - ((v - min) / (max - min)) * 92);
  const linha = pontos.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.valor)}`).join(' ');
  return (
    <svg className="m-curva" viewBox="0 0 340 150" role="img" aria-label={`Evolução: ${pontos.map((p) => `${p.legenda} ${p.valor}`).join(', ')}`}>
      <path d={`${linha} L${x(pontos.length - 1)} 124 L${x(0)} 124Z`} fill={cor} opacity=".14" />
      <path d={linha} fill="none" stroke={cor} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {pontos.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.valor)} r="6" fill="#fff" stroke={cor} strokeWidth="4" />
          <text x={x(i)} y="144" textAnchor="middle">{p.legenda}</text>
        </g>
      ))}
    </svg>
  );
};

// Cartão grande com o número principal do dia e um desenho ao lado
export const Resumo = ({ cor, titulo, valor, unidade, children }) => (
  <div className={`m-pc m-tint m-hero ${cor}`}>
    <div>
      <h3 className="m-t">{titulo}</h3>
      <div className="m-big">{valor}{unidade && <small>{unidade}</small>}</div>
    </div>
    {children}
  </div>
);

export const Trio = ({ dados }) => (
  <div className="m-trio">
    {dados.map(([valor, legenda]) => (
      <div className="m-pc" key={legenda}><b>{valor}</b><span>{legenda}</span></div>
    ))}
  </div>
);

// Botões redondos de editar e apagar para a ponta de uma linha
export const Acoes = ({ onEditar, onApagar }) => (
  <span className="m-acoes">
    <button type="button" className="m-redondo" onClick={onEditar} aria-label="Editar registo"><Pencil size={16} /></button>
    <button type="button" className="m-redondo m-perigo" onClick={onApagar} aria-label="Apagar registo"><Trash2 size={16} /></button>
  </span>
);
