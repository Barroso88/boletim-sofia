import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, Utensils, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { ordenarPlano, semHoraValida, proximaRefeicao, agoraEmLisboa } from '../services/alimentacao';
import './Leite.css';
import './Alimentacao.css';

const VAZIA = { id: null, hora: '12:00', nome: '', oferecer: '', notas: '' };

const Alimentacao = () => {
  const [plano, setPlano] = useState([]);
  const [fase, setFase] = useState('');
  const [aEditarFase, setAEditarFase] = useState(false);
  const [faseTexto, setFaseTexto] = useState('');
  const [formulario, setFormulario] = useState(null); // refeição em edição/criação, ou null
  const [aConfirmar, setAConfirmar] = useState(null);

  useEffect(() => {
    api.getPlanoAlimentar().then((lista) => setPlano(lista || []));
    api.getConfiguracao('alimentacao_fase').then((valor) => setFase(valor || ''));
  }, []);

  const ordenado = useMemo(() => ordenarPlano(plano), [plano]);
  // Refeições com hora estragada ficam no fim, para se poderem corrigir ou apagar
  const invalidas = useMemo(() => semHoraValida(plano), [plano]);
  const lista = useMemo(() => [...ordenado, ...invalidas], [ordenado, invalidas]);
  const proxima = proximaRefeicao(plano, agoraEmLisboa());

  const guardarFase = (e) => {
    e.preventDefault();
    const texto = faseTexto.trim();
    setFase(texto);
    api.saveConfiguracao('alimentacao_fase', texto);
    setAEditarFase(false);
  };

  const guardar = (e) => {
    e.preventDefault();
    if (!formulario.nome.trim() || !formulario.hora) return;
    const refeicao = { ...formulario, id: formulario.id || Date.now(), nome: formulario.nome.trim() };
    setPlano((lista) => [refeicao, ...lista.filter((r) => r.id !== refeicao.id)]);
    api.savePlanoAlimentar(refeicao);
    setFormulario(null);
  };

  const apagar = (id) => {
    setPlano((lista) => lista.filter((r) => r.id !== id));
    api.deletePlanoAlimentar(id);
    setAConfirmar(null);
  };

  const mudar = (campo) => (e) => setFormulario((f) => ({ ...f, [campo]: e.target.value }));

  return (
    <div className="page-container leite-container">
      <header className="page-header mb-2">
        <h1 className="page-title">
          <span>Alimentação</span>
          <Sparkles size={24} style={{ color: 'var(--color-secondary)' }} />
        </h1>
        <p className="text-secondary" style={{ marginTop: '0.2rem' }}>Plano alimentar da Sofia</p>
      </header>

      <div className="alim-fase">
        {aEditarFase ? (
          <form onSubmit={guardarFase} className="alim-fase-form">
            <input
              className="input-field"
              value={faseTexto}
              onChange={(e) => setFaseTexto(e.target.value)}
              placeholder="Ex.: 1.º passo – sopa de legumes"
              autoFocus
            />
            <button type="button" className="btn btn-outline" onClick={() => setAEditarFase(false)}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </form>
        ) : (
          <>
            <span><strong>Fase atual:</strong> {fase || 'por definir'}</span>
            <button
              className="btn-action-edit"
              title="Mudar de fase"
              onClick={() => { setFaseTexto(fase); setAEditarFase(true); }}
            >
              <Pencil size={17} />
            </button>
          </>
        )}
      </div>

      {formulario ? (
        <form className="add-form-card" onSubmit={guardar}>
          <h3 className="h3" style={{ marginBottom: '1rem' }}>{formulario.id ? 'Editar refeição' : 'Nova refeição'}</h3>
          <div className="alim-form-grid">
            <div className="input-group">
              <label className="input-label">Hora</label>
              <input type="time" className="input-field" value={formulario.hora} onChange={mudar('hora')} required />
            </div>
            <div className="input-group">
              <label className="input-label">Refeição</label>
              <input className="input-field" value={formulario.nome} onChange={mudar('nome')} placeholder="Ex.: Almoço" required />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">O que oferecer</label>
            <input className="input-field" value={formulario.oferecer || ''} onChange={mudar('oferecer')} placeholder="Ex.: Sopa de legumes + fruta" />
          </div>
          <div className="input-group">
            <label className="input-label">Notas</label>
            <textarea className="input-field" rows={3} value={formulario.notas || ''} onChange={mudar('notas')} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-outline" style={{ flex: 1, borderRadius: '16px', padding: '0.85rem' }} onClick={() => setFormulario(null)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1.5, borderRadius: '16px', padding: '0.85rem' }}>
              Guardar
            </button>
          </div>
        </form>
      ) : (
        <button className="btn-quick-add" onClick={() => setFormulario({ ...VAZIA })}>
          <Plus size={22} />
          <span>Acrescentar refeição</span>
        </button>
      )}

      <div className="feedings-list">
        {lista.length === 0 ? (
          <div className="empty-state-card">
            <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--color-text)', fontWeight: 800 }}>Sem plano</h4>
            <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>
              Sem plano. Acrescenta a primeira refeição.
            </p>
          </div>
        ) : (
          lista.map((r) => {
            const eProxima = proxima && proxima.refeicao.id === r.id;
            return (
              <div key={r.id} className={`feeding-card alim-refeicao${eProxima ? ' alim-proxima' : ''}`}>
                <div className="feeding-left">
                  <div className="feeding-icon-box alim-icone">
                    <Utensils size={20} />
                  </div>
                  <div className="alim-texto">
                    <div className="feeding-time">
                      {r.hora || 'sem hora'} · {r.nome}
                      {eProxima && <span className="alim-etiqueta">{proxima.amanha ? 'próxima · amanhã' : 'próxima'}</span>}
                    </div>
                    {r.oferecer && <div className="alim-oferecer">{r.oferecer}</div>}
                    {r.notas && <div className="alim-notas">{r.notas}</div>}
                  </div>
                </div>
                {aConfirmar === r.id ? (
                  <div className="btn-action-group">
                    <button type="button" className="btn btn-outline" onClick={() => setAConfirmar(null)}>Manter</button>
                    <button type="button" className="btn btn-primary" onClick={() => apagar(r.id)}>Apagar</button>
                  </div>
                ) : (
                  <div className="btn-action-group">
                    <button className="btn-action-edit" onClick={() => setFormulario({ ...VAZIA, ...r, hora: r.hora || VAZIA.hora })} title="Editar refeição">
                      <Pencil size={17} />
                    </button>
                    <button className="btn-action-delete" onClick={() => setAConfirmar(r.id)} title="Apagar refeição">
                      <Trash2 size={17} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Alimentacao;
