import { useState, useEffect } from 'react';
import { Sparkles, Utensils, Carrot, Apple, ListChecks } from 'lucide-react';
import PlanoAlimentar from '../components/PlanoAlimentar';
import Indicacoes from '../components/Indicacoes';
import AlimentosTab from '../components/AlimentosTab';
import './Leite.css';
import './Peso.css';
import './Alimentacao.css';

const SEPARADORES = ['plano', 'legumes', 'fruta', 'indicacoes'];
const CHAVE = 'alimentacao_active_tab';
const SUBTITULOS = { plano: 'Plano alimentar da Sofia', legumes: 'Legumes que a Sofia pode comer', fruta: 'Fruta que a Sofia pode comer', indicacoes: 'Mensagens a reter' };

// Alimentação: plano alimentar, legumes e fruta. Lembra o último separador aberto.
const Alimentacao = () => {
  const [subTab, setSubTab] = useState(() => {
    const guardado = sessionStorage.getItem(CHAVE);
    return SEPARADORES.includes(guardado) ? guardado : 'plano';
  });

  useEffect(() => {
    sessionStorage.setItem(CHAVE, subTab);
  }, [subTab]);

  return (
    <div className="page-container leite-container">
      <header className="page-header mb-2">
        <h1 className="page-title">
          <span>Alimentação</span>
          <Sparkles size={24} style={{ color: 'var(--color-secondary)' }} />
        </h1>
        <p className="text-secondary" style={{ marginTop: '0.2rem' }}>{SUBTITULOS[subTab]}</p>
      </header>

      <div className="subtabs-container subtabs-4 mb-4">
        <button className={`subtab-btn ${subTab === 'plano' ? 'active' : ''}`} onClick={() => setSubTab('plano')}>
          <Utensils size={18} />
          <span>Plano</span>
        </button>
        <button className={`subtab-btn ${subTab === 'legumes' ? 'active' : ''}`} onClick={() => setSubTab('legumes')}>
          <Carrot size={18} />
          <span>Legumes</span>
        </button>
        <button className={`subtab-btn ${subTab === 'fruta' ? 'active' : ''}`} onClick={() => setSubTab('fruta')}>
          <Apple size={18} />
          <span>Fruta</span>
        </button>
        <button className={`subtab-btn ${subTab === 'indicacoes' ? 'active' : ''}`} onClick={() => setSubTab('indicacoes')}>
          <ListChecks size={18} />
          <span>Indicações</span>
        </button>
      </div>

      {subTab === 'plano' && <PlanoAlimentar />}
      {subTab === 'legumes' && <AlimentosTab tipo="legume" />}
      {subTab === 'fruta' && <AlimentosTab tipo="fruta" />}
      {subTab === 'indicacoes' && <Indicacoes />}
    </div>
  );
};

export default Alimentacao;
