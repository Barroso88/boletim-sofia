import { Link } from 'react-router-dom';
import { RefreshCw, Settings } from 'lucide-react';
import { NATAL_CABECALHO } from '../services/natal';
import { CORES_CABECALHO } from '../services/desenho';
import sofiaFoto from '../assets/inicio/sofia.png';
import './Capa.css';

// Cabeçalho do novo desenho, igual em todas as páginas (só em telemóvel e tablet).
const Capa = ({ natal, letra, cor, aAtualizar, onAtualizar }) => {
  const { fundo, borda } = CORES_CABECALHO.find((c) => c.id === cor) || CORES_CABECALHO[0];
  return (
    <header className="capa" style={{ '--capa-fundo': fundo, '--capa-borda': borda }}>
      <div className="placa" style={natal ? { backgroundImage: `url('${NATAL_CABECALHO}')` } : undefined} aria-hidden="true" />
      <Link to="/perfil" className={`nome${natal ? ' nome-natal' : ''}`} style={{ fontFamily: letra }}>
        Sofia
        <small>13 de julho de 2026</small>
      </Link>
      <Link to="/perfil" className="foto" aria-label="Perfil da Sofia">
        <img src={sofiaFoto} alt="A Sofia sentada a sorrir, com um laço vermelho" />
      </Link>
      <div className="ferramentas">
        <button type="button" aria-label="Atualizar" onClick={onAtualizar}>
          <RefreshCw size={19} className={aAtualizar ? 'spin-animation' : ''} />
        </button>
        <Link to="/definicoes" aria-label="Definições"><Settings size={19} /></Link>
      </div>
    </header>
  );
};

export default Capa;
