import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { RefreshCw, Settings } from 'lucide-react';
import { NATAL_CABECALHO } from '../services/natal';
import { CORES_CABECALHO } from '../services/desenho';
import sofiaFoto from '../assets/inicio/sofia.png';
import './Capa.css';

// Cabeçalho do novo desenho, igual em todas as páginas (só em telemóvel e tablet).
const Capa = ({ natal, letra, cor, aAtualizar, onAtualizar }) => {
  // a data de hoje; muda sozinha à meia-noite e ao voltar à app
  const [hoje, setHoje] = useState(() => new Date());
  useEffect(() => {
    const atualizar = () => setHoje(new Date());
    const relogio = window.setInterval(atualizar, 60000);
    document.addEventListener('visibilitychange', atualizar);
    return () => { window.clearInterval(relogio); document.removeEventListener('visibilitychange', atualizar); };
  }, []);
  const { fundo, borda } = CORES_CABECALHO.find((c) => c.id === cor) || CORES_CABECALHO[0];
  return (
    <header className="capa" style={{ '--capa-fundo': fundo, '--capa-borda': borda }}>
      <div className="placa" style={natal ? { backgroundImage: `url('${NATAL_CABECALHO}')` } : undefined} aria-hidden="true" />
      <Link to="/perfil" className={`nome${natal ? ' nome-natal' : ''}`} style={{ fontFamily: letra }}>
        Sofia
        <small>{format(hoje, "d 'de' MMMM 'de' yyyy", { locale: pt })}</small>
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
