import { useState, useEffect } from 'react';
import { Save, UserCircle, Calendar, MapPin, Users, Hash, Droplet, FileText, Edit3, Map } from 'lucide-react';
import { api } from '../services/api';
import './Perfil.css';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNovo } from '../components/novo/useNovo';
import { Seccao, Botao } from '../components/novo/Pecas';

const PerfilDados = () => {
  const [perfil, setPerfil] = useState({
    nome_completo: '',
    data_nascimento: '',
    data_provavel_parto: '',
    morada: '',
    codigo_postal: '',
    cidade: '',
    nome_pai: '',
    nome_mae: '',
    local_nascimento: '',
    peso_nascimento: '',
    altura_nascimento: '',
    grupo_sanguineo: '',
    notas: ''
  });
  const novo = useNovo();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    api.getPerfil().then(data => {
      if (data) {
        setPerfil(data);
      }
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Postal code validation/formatting (1111-111)
    if (name === 'codigo_postal') {
      let val = value.replace(/\D/g, ''); // keep only numbers
      if (val.length > 4) {
        val = val.substring(0, 4) + '-' + val.substring(4, 7);
      }
      setPerfil(prev => ({ ...prev, [name]: val }));
    } else {
      setPerfil(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setSaveMessage('');
    try {
      await api.savePerfil(perfil);
      setSaveMessage('Perfil guardado com sucesso!');
      setIsEditing(false); // Switch to read-only after saving
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      setSaveMessage('Erro ao guardar o perfil.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleEdit = () => {
    setIsEditing(!isEditing);
  };

  const renderField = (icon, label, name, type = "text", placeholder, isFullWidth = false, isTextarea = false) => {
    const value = perfil[name];

    if (!isEditing) {
      return (
        <div className={`form-group read-only-group ${isFullWidth ? 'full-width' : ''}`}>
          <label>{icon} {label}</label>
          <div className="read-only-value">
            {value ? value : <span className="empty-val">Não preenchido</span>}
          </div>
        </div>
      );
    }

    return (
      <div className={`form-group ${isFullWidth ? 'full-width' : ''}`}>
        <label>{icon} {label}</label>
        {isTextarea ? (
          <textarea 
            name={name} 
            value={value} 
            onChange={handleChange} 
            placeholder={placeholder}
            rows="4"
          />
        ) : (
          <input 
            type={type} 
            name={name} 
            value={value} 
            onChange={handleChange} 
            placeholder={placeholder} 
            maxLength={name === 'codigo_postal' ? 8 : undefined}
          />
        )}
      </div>
    );
  };

  if (novo && !isEditing) {
    const data = (v) => (v ? format(parseISO(String(v).slice(0, 10)), "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : '');
    const campo = (Icone, rotulo, valor) => (
      <div className="m-campo" key={rotulo}>
        <span><Icone size={18} /></span>
        <div><small>{rotulo}</small><b>{valor || 'Não preenchido'}</b></div>
      </div>
    );
    const grupo = (titulo, campos) => (
      <>
        <Seccao titulo={titulo} />
        <div className="m-pc m-campos">{campos}</div>
      </>
    );
    return (
      <>
        {saveMessage && <div className={`save-message ${saveMessage.includes('Erro') ? 'error' : 'success'}`}>{saveMessage}</div>}
        {grupo('Nascimento', [
          campo(UserCircle, 'Nome completo', perfil.nome_completo),
          campo(Calendar, 'Data de nascimento', data(perfil.data_nascimento)),
          campo(Calendar, 'Data provável de parto', data(perfil.data_provavel_parto)),
          campo(MapPin, 'Local de nascimento', perfil.local_nascimento),
        ])}
        {grupo('Família e morada', [
          campo(Users, 'Mãe', perfil.nome_mae),
          campo(Users, 'Pai', perfil.nome_pai),
          campo(MapPin, 'Morada', perfil.morada),
          campo(Map, 'Código postal', perfil.codigo_postal),
          campo(MapPin, 'Cidade', perfil.cidade),
        ])}
        {grupo('À nascença e notas', [
          campo(Hash, 'Peso à nascença', perfil.peso_nascimento),
          campo(Hash, 'Altura à nascença', perfil.altura_nascimento),
          campo(Droplet, 'Grupo sanguíneo', perfil.grupo_sanguineo),
          campo(FileText, 'Notas', perfil.notas),
        ])}
        <div className="m-espaco"><Botao icone={Edit3} onClick={toggleEdit}>Editar perfil</Botao></div>
      </>
    );
  }

  return (
    <div className="page-container perfil-page">
      <div className="flex-between mb-4 flex-wrap gap-3">
        <div>
          <h2 className="h2 text-gradient">Perfil da Sofia</h2>
          <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginTop: '2px' }}>
            {isEditing ? 'A editar informações...' : 'Informações pessoais e de nascimento'}
          </p>
        </div>
        
        {isEditing ? (
          <button className="btn-primary doc-add-btn" onClick={handleSave} disabled={isSaving}>
            <Save size={18} />
            <span>{isSaving ? 'A Guardar...' : 'Guardar Perfil'}</span>
          </button>
        ) : (
          <button className="btn-primary doc-add-btn" onClick={toggleEdit}>
            <Edit3 size={18} />
            <span>Editar Perfil</span>
          </button>
        )}
      </div>

      {saveMessage && (
        <div className={`save-message ${saveMessage.includes('Erro') ? 'error' : 'success'}`}>
          {saveMessage}
        </div>
      )}

      <form className="perfil-form glass-card" onSubmit={handleSave}>
        <div className="form-grid">
          
          <h3 className="so-novo grupo-titulo">Nascimento</h3>
          {renderField(<UserCircle size={16} />, "Nome Completo", "nome_completo", "text", "Ex: Sofia Morais Barroso", true)}
          {renderField(<Calendar size={16} />, "Data de Nascimento", "data_nascimento", "date", "")}
          {renderField(<Calendar size={16} />, "Data Provável de Parto (DPP)", "data_provavel_parto", "date", "")}
          {renderField(<MapPin size={16} />, "Local de Nascimento", "local_nascimento", "text", "Ex: Maternidade Alfredo da Costa")}
          
          <h3 className="so-novo grupo-titulo">Família e morada</h3>
          {renderField(<Users size={16} />, "Nome da Mãe", "nome_mae", "text", "Nome da mãe")}
          {renderField(<Users size={16} />, "Nome do Pai", "nome_pai", "text", "Nome do pai")}
          
          {renderField(<MapPin size={16} />, "Morada", "morada", "text", "Morada completa", true)}
          {renderField(<Map size={16} />, "Código Postal", "codigo_postal", "text", "1111-111")}
          {renderField(<MapPin size={16} />, "Cidade", "cidade", "text", "Ex: Lisboa")}
          
          <h3 className="so-novo grupo-titulo">À nascença e notas</h3>
          {renderField(<Hash size={16} />, "Peso à Nascença", "peso_nascimento", "text", "Ex: 3.250 kg")}
          {renderField(<Hash size={16} />, "Altura à Nascença", "altura_nascimento", "text", "Ex: 50 cm")}
          {renderField(<Droplet size={16} />, "Grupo Sanguíneo", "grupo_sanguineo", "text", "Ex: O+")}
          
          {renderField(<FileText size={16} />, "Notas Adicionais", "notas", "text", "Outras informações relevantes...", true, true)}

        </div>
      </form>
    </div>
  );
};

export default PerfilDados;
