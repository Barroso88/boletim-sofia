import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, Check, X, Hourglass } from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../services/api';
import { agruparAlimentos, mudarEstado, ESTADOS, ROTULOS_ESTADO, ICONES_ALIMENTOS, GRUPOS_LEGUMES, GRUPOS_FRUTA } from '../services/alimentos';
import { agoraEmLisboa } from '../services/alimentacao';
import AlimentoIcone from './AlimentoIcone';
import '../pages/Leite.css';
import '../pages/Alimentacao.css';
import { useNovo } from './novo/useNovo';
import { Seccao, Botao, Lista, Item } from './novo/Pecas';
import { trazerParaVista } from './novo/vista';

const ICONES = { a_experimentar: Hourglass, tolerante: Check, intolerante: X };
const TEXTOS = {
  legume: {
    singular: 'legume', acrescentar: 'Acrescentar legume', vazio: 'Ainda não há legumes.', grupos: GRUPOS_LEGUMES, exemplo: 'Base',
    dica: 'Para a sopa: 3 a 4 legumes de grupos diferentes (1 de cada grupo), cozidos sem sal, triturados e com 1 colher de chá de azeite cru no prato.',
  },
  fruta: {
    singular: 'fruta', acrescentar: 'Acrescentar fruta', vazio: 'Ainda não há fruta.', grupos: GRUPOS_FRUTA, exemplo: 'Primeiras escolhas habituais',
    dica: 'Uma fruta de cada vez (sem misturar várias na mesma toma), como sobremesa ou complemento — não em substituição de uma refeição principal.',
  },
};

// Separador "Legumes" ou "Fruta": o que a Sofia pode comer e se tolera ou não.
const AlimentosTab = ({ tipo }) => {
  const novo = useNovo();
  const [alimentos, setAlimentos] = useState([]);
  const [formulario, setFormulario] = useState(null);
  const [aConfirmar, setAConfirmar] = useState(null);
  const t = TEXTOS[tipo];

  useEffect(() => {
    api.getAlimentos().then((lista) => setAlimentos(lista || []));
  }, []);

  const doTipo = useMemo(() => alimentos.filter((a) => a.tipo === tipo), [alimentos, tipo]);
  const grupos = useMemo(() => agruparAlimentos(doTipo), [doTipo]);

  const guardarAlimento = (alimento) => {
    setAlimentos((lista) => [alimento, ...lista.filter((a) => a.id !== alimento.id)]);
    api.saveAlimento(alimento);
  };

  const escolherEstado = (alimento, estado) => {
    const hoje = format(agoraEmLisboa(), 'yyyy-MM-dd');
    guardarAlimento(mudarEstado(alimento, estado, hoje));
  };

  const guardarFormulario = (e) => {
    e.preventDefault();
    const nome = formulario.nome.trim();
    if (!nome) return;
    const base = formulario.id ? alimentos.find((a) => a.id === formulario.id) : null;
    guardarAlimento({
      estado: 'a_experimentar',
      data_estado: null,
      ...base,
      id: formulario.id || Date.now(),
      tipo,
      nome,
      grupo: formulario.grupo.trim() || null,
      notas: formulario.notas.trim() || null,
      icone: formulario.icone || null,
    });
    setFormulario(null);
  };

  const apagar = (id) => {
    setAlimentos((lista) => lista.filter((a) => a.id !== id));
    api.deleteAlimento(id);
    setAConfirmar(null);
  };

  const abrir = (a) =>
    setFormulario({ id: a ? a.id : null, nome: a ? a.nome : '', grupo: a ? a.grupo || '' : '', notas: a ? a.notas || '' : '', icone: a ? a.icone || '' : '' });
  const mudar = (campo) => (e) => setFormulario((f) => ({ ...f, [campo]: e.target.value }));

  const formAdicionar = formulario && (
    <form className="add-form-card" onSubmit={guardarFormulario}>
          <h3 className="h3" style={{ marginBottom: '1rem' }}>
            {formulario.id ? `Editar ${t.singular}` : `Novo ${t.singular}`}
          </h3>
          <div className="alim-form-grid">
            <div className="input-group">
              <label className="input-label">Nome</label>
              <input className="input-field" value={formulario.nome} onChange={mudar('nome')} required autoFocus />
            </div>
            <div className="input-group">
              <label className="input-label">Grupo (opcional)</label>
              <input
                className="input-field"
                list={`grupos-${tipo}`}
                value={formulario.grupo}
                onChange={mudar('grupo')}
                placeholder={`Ex.: ${t.exemplo}`}
              />
              <datalist id={`grupos-${tipo}`}>
                {t.grupos.map((g) => <option key={g} value={g} />)}
              </datalist>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Ícone</label>
            <div className="alimento-escolha" role="radiogroup" aria-label="Ícone">
              <button type="button" role="radio" aria-checked={!formulario.icone} className={!formulario.icone ? 'ativo' : ''} onClick={() => setFormulario((f) => ({ ...f, icone: '' }))}>
                <span className="alimento-escolha-auto"><AlimentoIcone nome={formulario.nome} tipo={tipo} tamanho={30} /></span>
                <small>Automático</small>
              </button>
              {ICONES_ALIMENTOS.map((chave) => (
                <button key={chave} type="button" role="radio" aria-checked={formulario.icone === chave} aria-label={chave} className={formulario.icone === chave ? 'ativo' : ''} onClick={() => setFormulario((f) => ({ ...f, icone: chave }))}>
                  <AlimentoIcone chave={chave} tipo={tipo} tamanho={30} />
                </button>
              ))}
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Notas (reação, quando provou…)</label>
            <textarea className="input-field" rows={3} value={formulario.notas} onChange={mudar('notas')} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-outline" style={{ flex: 1, borderRadius: '16px', padding: '0.85rem' }} onClick={() => setFormulario(null)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1.5, borderRadius: '16px', padding: '0.85rem' }}>
              Guardar
            </button>
          </div>
          {novo && formulario?.id && (
                  <button type="button" className="m-mole" onClick={() => { apagar(formulario.id); setFormulario(null); }}>
                    <Trash2 size={17} /> Apagar ${formulario.nome}
                  </button>
                )}
              </form>
  );

  if (novo) {
    const marcas = { a_experimentar: ' m-espera', tolerante: '', intolerante: ' m-nao' };
    const seguinte = (estado) => ESTADOS[(ESTADOS.indexOf(estado) + 1) % ESTADOS.length];
    return (
      <>
        <div className="m-espaco">
          {formulario ? <div ref={trazerParaVista}>{formAdicionar}</div> : <Botao onClick={() => abrir(null)}>{t.acrescentar === 'Acrescentar legume' ? 'Adicionar legume' : 'Adicionar fruta'}</Botao>}
        </div>
        <p className="m-dica">{t.dica} Toca na etiqueta para mudar o estado.</p>
        {grupos.length === 0 && <Lista><Item selo="–" titulo={t.vazio} /></Lista>}
        {grupos.map(({ grupo, itens }) => (
          <section key={grupo || 'sem-grupo'}>
            {grupo && <Seccao titulo={grupo} />}
            <div className="m-comidas">
              {itens.map((a) => (
                <div key={a.id} className="m-pc m-comida">
                  <button type="button" className="m-comida-abrir" onClick={() => abrir(a)} aria-label={`Editar ${a.nome}`}>
                    <span className="m-medalhao"><AlimentoIcone nome={a.nome} tipo={tipo} chave={a.icone} /></span>
                    <b>{a.nome}</b>
                    {a.notas && <small>{a.notas}</small>}
                  </button>
                  <button type="button" className={`m-tag${marcas[a.estado]}`} onClick={() => escolherEstado(a, seguinte(a.estado))}
                    aria-label={`${a.nome}: ${ROTULOS_ESTADO[a.estado]}. Mudar estado`}>
                    {ROTULOS_ESTADO[a.estado]}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </>
    );
  }

  return (
    <>
      {formulario ? (
        formAdicionar
      ) : (
        <button className="btn-quick-add" onClick={() => abrir(null)}>
          <Plus size={22} />
          <span>{t.acrescentar}</span>
        </button>
      )}

      <p className="alimento-dica">{t.dica}</p>

      {grupos.length === 0 ? (
        <div className="empty-state-card">
          <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--color-text)', fontWeight: 800 }}>{t.vazio}</h4>
          <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>Toca no botão acima para acrescentar.</p>
        </div>
      ) : (
        grupos.map(({ grupo, itens }) => (
          <section key={grupo || 'sem-grupo'} className="alimento-grupo">
            {grupo && <h3 className="alimento-grupo-titulo">{grupo}</h3>}
            <div className="alimentos-grelha">
              {itens.map((a) => {
                const Selo = ICONES[a.estado];
                return (
                  <div key={a.id} className={`alimento-card estado-${a.estado}`}>
                    <div className="alimento-linha">
                      <div className="alimento-icone">
                        <AlimentoIcone nome={a.nome} tipo={tipo} />
                        <span className={`alimento-selo estado-${a.estado}`}><Selo size={11} strokeWidth={3} /></span>
                      </div>
                      <div className="alimento-info">
                        <strong className="alimento-nome">{a.nome}</strong>
                        <span className={`alimento-estado-texto estado-${a.estado}`}>
                          {a.data_estado && a.estado !== 'a_experimentar'
                            ? `${ROTULOS_ESTADO[a.estado]} desde ${a.data_estado.split('-').reverse().join('/')}`
                            : ROTULOS_ESTADO[a.estado]}
                        </span>
                      </div>
                      <div className="btn-action-group">
                        <button className="btn-action-edit" onClick={() => abrir(a)} title="Editar"><Pencil size={15} /></button>
                        <button className="btn-action-delete" onClick={() => setAConfirmar(a.id)} title="Apagar"><Trash2 size={15} /></button>
                      </div>
                    </div>
                    {aConfirmar === a.id && (
                      <div className="alimento-confirmar">
                        <span>Apagar {a.nome}?</span>
                        <button type="button" className="btn btn-outline" onClick={() => setAConfirmar(null)}>Manter</button>
                        <button type="button" className="btn btn-primary" onClick={() => apagar(a.id)}>Apagar</button>
                      </div>
                    )}
                    <div className="alimento-estados" role="group" aria-label={`Estado de ${a.nome}`}>
                      {ESTADOS.map((estado) => {
                        const Icone = ICONES[estado];
                        return (
                          <button
                            key={estado}
                            type="button"
                            className={`estado-btn estado-${estado}${a.estado === estado ? ' ativo' : ''}`}
                            aria-pressed={a.estado === estado}
                            onClick={() => a.estado !== estado && escolherEstado(a, estado)}
                            title={ROTULOS_ESTADO[estado]}
                          >
                            <Icone size={14} />
                            <span>{ROTULOS_ESTADO[estado]}</span>
                          </button>
                        );
                      })}
                    </div>
                    {a.notas && <div className="alim-notas">{a.notas}</div>}
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </>
  );
};

export default AlimentosTab;
