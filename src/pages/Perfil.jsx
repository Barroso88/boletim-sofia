import { useState, useEffect } from 'react';
import { UserCircle, FileText, History } from 'lucide-react';
import PerfilDados from './PerfilDados';
import Documentos from './Documentos';
import HistoricoRegistos from './HistoricoRegistos';
import './Peso.css';
import { useNovo } from '../components/novo/useNovo';
import { Titulo, Separadores } from '../components/novo/Pecas';

const SEPARADORES = ['dados', 'documentos', 'historico'];
const CHAVE = 'perfil_active_tab';

// Perfil da Sofia: dados pessoais, documentos e histórico de registos. Lembra o último separador aberto.
const Perfil = () => {
  const [subTab, setSubTab] = useState(() => {
    const guardado = sessionStorage.getItem(CHAVE);
    return SEPARADORES.includes(guardado) ? guardado : 'dados';
  });

  const novo = useNovo();

  useEffect(() => {
    sessionStorage.setItem(CHAVE, subTab);
  }, [subTab]);

  const pagina = subTab === 'documentos' ? <Documentos /> : subTab === 'historico' ? <HistoricoRegistos /> : <PerfilDados />;

  if (novo) {
    return (
      <div className="m-pagina">
        <Titulo titulo="Perfil da Sofia" sub="Dados, documentos e histórico" />
        <Separadores atual={subTab} onMudar={setSubTab}
          lista={[['dados', 'Perfil', UserCircle], ['documentos', 'Documentos', FileText], ['historico', 'Histórico', History]]} />
        {pagina}
      </div>
    );
  }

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
          <button className={`subtab-btn ${subTab === 'historico' ? 'active' : ''}`} onClick={() => setSubTab('historico')}>
            <History size={18} />
            <span>Histórico</span>
          </button>
        </div>
      </div>
      {pagina}
    </>
  );
};

export default Perfil;
