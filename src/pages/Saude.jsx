import { useState, useEffect } from 'react';
import { Scale, Ruler, Syringe } from 'lucide-react';
import Peso from './Peso';
import Vacinas from './Vacinas';
import './Peso.css';

const SEPARADORES = ['peso', 'altura', 'vacinas'];
const CHAVE = 'saude_active_tab';

// Saúde: Peso, Altura e Vacinas lado a lado. Lembra o último aberto, como Registos.
const Saude = () => {
  const [subTab, setSubTab] = useState(() => {
    const guardado = sessionStorage.getItem(CHAVE);
    return SEPARADORES.includes(guardado) ? guardado : 'peso';
  });

  useEffect(() => {
    sessionStorage.setItem(CHAVE, subTab);
  }, [subTab]);

  return (
    <>
      <div className="page-container" style={{ paddingBottom: 0 }}>
        <div className="subtabs-container">
          <button className={`subtab-btn ${subTab === 'peso' ? 'active' : ''}`} onClick={() => setSubTab('peso')}>
            <Scale size={18} />
            <span>Peso</span>
          </button>
          <button className={`subtab-btn ${subTab === 'altura' ? 'active' : ''}`} onClick={() => setSubTab('altura')}>
            <Ruler size={18} />
            <span>Altura</span>
          </button>
          <button className={`subtab-btn ${subTab === 'vacinas' ? 'active' : ''}`} onClick={() => setSubTab('vacinas')}>
            <Syringe size={18} />
            <span>Vacinas</span>
          </button>
        </div>
      </div>
      {subTab === 'vacinas' ? <Vacinas /> : <Peso subTab={subTab} />}
    </>
  );
};

export default Saude;
