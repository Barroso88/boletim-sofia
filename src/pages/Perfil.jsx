import { useState, useEffect } from 'react';
import { UserCircle, FileText } from 'lucide-react';
import PerfilDados from './PerfilDados';
import Documentos from './Documentos';
import './Peso.css';

const SEPARADORES = ['dados', 'documentos'];
const CHAVE = 'perfil_active_tab';

// Perfil da Sofia: dados pessoais e documentos. Lembra o último separador aberto.
const Perfil = () => {
  const [subTab, setSubTab] = useState(() => {
    const guardado = sessionStorage.getItem(CHAVE);
    return SEPARADORES.includes(guardado) ? guardado : 'dados';
  });

  useEffect(() => {
    sessionStorage.setItem(CHAVE, subTab);
  }, [subTab]);

  return (
    <>
      <div className="page-container" style={{ paddingBottom: 0 }}>
        <div className="subtabs-container">
          <button className={`subtab-btn ${subTab === 'dados' ? 'active' : ''}`} onClick={() => setSubTab('dados')}>
            <UserCircle size={18} />
            <span>Perfil</span>
          </button>
          <button className={`subtab-btn ${subTab === 'documentos' ? 'active' : ''}`} onClick={() => setSubTab('documentos')}>
            <FileText size={18} />
            <span>Documentos</span>
          </button>
        </div>
      </div>
      {subTab === 'documentos' ? <Documentos /> : <PerfilDados />}
    </>
  );
};

export default Perfil;
