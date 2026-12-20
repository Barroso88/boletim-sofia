import { useState, useEffect } from 'react';
import { RefreshCw, Mic, Smartphone, Home } from 'lucide-react';
import { api } from '../services/api';
import Quem from '../components/Quem';
import './HistoricoRegistos.css';
import { useNovo } from '../components/novo/useNovo';
import { Seccao, Botao, Lista, Item } from '../components/novo/Pecas';

const DIA = new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', weekday: 'long', day: 'numeric', month: 'long' });
const DIA_CHAVE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' });
const HORA = new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

const ACOES = {
  registar: 'Registou',
  corrigir: 'Corrigiu',
  apagar: 'Apagou',
  dormir: 'Adormeceu',
  acordou: 'Acordou',
};

const iconeDaOrigem = (origem) => {
  if (origem === 'Home Assistant') return <Home size={14} />;
  if (/voz/i.test(origem || '')) return <Mic size={14} />;
  return <Smartphone size={14} />;
};

// Separador "Histórico" do Perfil: o que foi registado, corrigido ou apagado, quem e donde veio,
// e (quando veio por voz) a frase que o assistente percebeu.
const HistoricoRegistos = () => {
  const novo = useNovo();
  const [linhas, setLinhas] = useState(null);
  const [erro, setErro] = useState(false);
  const [aCarregar, setACarregar] = useState(false);

  const aplicar = (lista) => {
    if (lista === null) setErro(true);
    else {
      setErro(false);
      setLinhas(lista);
    }
  };

  // carregamento inicial
  useEffect(() => {
    let ativo = true;
    api.getHistoricoRegistos().then((lista) => {
      if (ativo) aplicar(lista);
    });
    return () => {
      ativo = false;
    };
  }, []);

  const atualizar = async () => {
    setACarregar(true);
    aplicar(await api.getHistoricoRegistos());
    setACarregar(false);
  };

  // agrupa por dia (já vêm ordenadas da mais recente para a mais antiga)
  const dias = [];
  (linhas || []).forEach((linha) => {
    const quando = new Date(linha.criado_em);
    const chave = DIA_CHAVE.format(quando);
    let grupo = dias[dias.length - 1];
    if (!grupo || grupo.chave !== chave) {
      grupo = { chave, titulo: DIA.format(quando), itens: [] };
      dias.push(grupo);
    }
    grupo.itens.push({ ...linha, hora: HORA.format(quando) });
  });

  if (novo) {
    return (
      <>
        <div className="m-espaco"><Botao icone={RefreshCw} onClick={atualizar} disabled={aCarregar}>{aCarregar ? 'A atualizar…' : 'Atualizar'}</Botao></div>
        {erro && <Lista><Item selo="!" titulo="Não foi possível carregar o histórico" detalhe="Verifica a ligação e toca em Atualizar" /></Lista>}
        {!erro && linhas && linhas.length === 0 && <Lista><Item selo="–" titulo="Ainda não há histórico" detalhe="Os próximos registos aparecem aqui" /></Lista>}
        {dias.map((dia) => (
          <section key={dia.chave}>
            <Seccao titulo={dia.titulo} />
            <Lista>
              {dia.itens.map((item) => (
                <Item key={item.id} a={item.hora.slice(0, 2)} b={`h${item.hora.slice(3, 5)}`}
                  titulo={`${ACOES[item.acao] || item.acao} ${item.tipo ? item.tipo.toLowerCase() : ''}`}
                  detalhe={(
                    <>
                      {item.detalhe ? `${item.detalhe} · ` : ''}{item.origem || 'App'}
                      <Quem nome={item.quem} />
                      {item.frase && <em className="m-frase">Ouvi: «{item.frase}»</em>}
                    </>
                  )} />
              ))}
            </Lista>
          </section>
        ))}
      </>
    );
  }

  return (
    <div className="page-container hist-pagina">
      <div className="hist-cabecalho">
        <div>
          <h2 className="h3" style={{ margin: 0 }}>Histórico de registos</h2>
          <p className="text-secondary" style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
            O que foi registado, corrigido ou apagado, e a frase ouvida quando foi por voz.
          </p>
        </div>
        <button type="button" className="btn btn-outline hist-atualizar" onClick={atualizar} disabled={aCarregar} title="Atualizar">
          <RefreshCw size={16} className={aCarregar ? 'hist-a-rodar' : ''} />
          <span>Atualizar</span>
        </button>
      </div>

      {erro && (
        <div className="empty-state-card">
          <h4 style={{ margin: '0 0 0.25rem 0', fontWeight: 800 }}>Não foi possível carregar o histórico</h4>
          <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>Verifica a ligação e toca em Atualizar.</p>
        </div>
      )}

      {!erro && linhas && linhas.length === 0 && (
        <div className="empty-state-card">
          <h4 style={{ margin: '0 0 0.25rem 0', fontWeight: 800 }}>Ainda não há histórico</h4>
          <p className="text-secondary" style={{ fontSize: '0.85rem', margin: 0 }}>
            As próximas mamadas, fraldas, sonos e banhos aparecem aqui.
          </p>
        </div>
      )}

      {dias.map((dia) => (
        <section key={dia.chave} className="hist-dia">
          <h3 className="hist-dia-titulo">{dia.titulo}</h3>
          <div className="hist-lista">
            {dia.itens.map((item) => (
              <div key={item.id} className={`hist-item hist-${item.acao}`}>
                <div className="hist-linha-topo">
                  <span className="hist-hora">{item.hora}</span>
                  <span className="hist-etiqueta">
                    {ACOES[item.acao] || item.acao} {item.tipo ? item.tipo.toLowerCase() : ''}
                  </span>
                  <Quem nome={item.quem} />
                  <span className="hist-origem" title={`Origem: ${item.origem || 'App'}`}>
                    {iconeDaOrigem(item.origem)}
                    <span>{item.origem || 'App'}</span>
                  </span>
                </div>
                {item.detalhe && <div className="hist-detalhe">{item.detalhe}</div>}
                {item.frase && <div className="hist-frase">Ouvi: «{item.frase}»</div>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default HistoricoRegistos;
