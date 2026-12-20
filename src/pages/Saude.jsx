import { useState, useEffect } from 'react';
import { Scale, Ruler, Syringe } from 'lucide-react';
import Peso from './Peso';
import Vacinas from './Vacinas';
import './Peso.css';
import { useNovo } from '../components/novo/useNovo';
import { Titulo, Separadores } from '../components/novo/Pecas';

const TITULOS = {
  peso: ['Peso', 'Como a Sofia tem crescido'],
  altura: ['Altura', 'Centímetro a centímetro'],
  vacinas: ['Vacinas', 'Programa Nacional de Vacinação'],
};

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

  const novo = useNovo();
  const pagina = subTab === 'vacinas' ? <Vacinas /> : <Peso subTab={subTab} />;

  if (novo) {
    return (
      <>
        <div className="m-topo">
          <Titulo titulo={TITULOS[subTab][0]} sub={TITULOS[subTab][1]} />
          <Separadores lista={[['peso', 'Peso', Scale], ['altura', 'Altura', Ruler], ['vacinas', 'Vacinas', Syringe]]} atual={subTab} onMudar={setSubTab} />
        </div>
        {pagina}
      </>
    );
  }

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
      {pagina}
    </>
  );
};

export default Saude;
