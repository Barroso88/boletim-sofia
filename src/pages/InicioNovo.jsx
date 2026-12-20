import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { differenceInWeeks, format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { RefreshCw, Settings } from 'lucide-react';
import { api } from '../services/api';
import { comAutor } from '../services/quem';
import { proximaRefeicao, agoraEmLisboa } from '../services/alimentacao';
import { isNatalAtivo, NATAL_CABECALHO } from '../services/natal';
import { carregarFonteCabecalho } from '../services/fontes';
import { defaultVacinas } from '../data/defaultVacinas';
import { SALTOS_DESENVOLVIMENTO } from '../data/saltos';
import { idadeDaSofia, momentoDe, tempoPartes, diaDoBanho, fraldaDesenho, semanasVizinhas, pontoDoArco } from '../services/inicio';
import { Biberao, MiniBiberao, Ceu } from '../components/inicio/Desenhos';
import sofiaFoto from '../assets/inicio/sofia.png';
import bebeAcordada from '../assets/inicio/bebe-acordada.png';
import bebeDorme from '../assets/inicio/bebe-dorme.png';
import bebeBanho from '../assets/inicio/bebe-banho.png';
import fraldaXixi from '../assets/inicio/fralda-xixi.png';
import fraldaCoco from '../assets/inicio/fralda-coco.png';
import fraldaIcon from '../assets/icons/diapers.png';
import persianaIcon from '../assets/icons/blinds.png';
import './InicioNovo.css';

const NASCIMENTO = new Date(2026, 6, 13);

const maisRecente = (lista) => [...lista].sort((a, b) => `${b.data}T${b.hora}`.localeCompare(`${a.data}T${a.hora}`))[0];

const semAcentos = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const Tempo = ({ quando, agora }) => (
  <div className="desde">
    <small className="antes">há</small>
    {tempoPartes(quando, agora).map((p, i) => (
      <span key={p.u}>{i > 0 && ' '}{p.v}<small>{p.u}</small></span>
    ))}
  </div>
);

const eventoDaAgenda = (e) => {
  const d = new Date(e.data);
  return { id: `agenda-${e.id}`, grande: format(d, 'd'), pequeno: format(d, 'MMM', { locale: pt }), titulo: e.titulo, sub: `às ${format(d, 'HH:mm')}` };
};

const eventoDoPnv = (v, sub) => {
  const m = /^(\d+)\s*(\S+)/.exec(v.grupo || '');
  return { id: `pnv-${v.id}`, grande: m ? m[1] : '★', pequeno: m ? m[2].toLowerCase() : '', titulo: v.nome, sub };
};

const Lista = ({ titulo, itens, vazio }) => (
  <section className="pecas pagina">
    <h4>{titulo}</h4>
    {itens.length === 0 ? <p className="vazio">{vazio}</p> : itens.map((i) => (
      <div className="evento" key={i.id}>
        <div className="autocolante"><b>{i.grande}</b><span>{i.pequeno}</span></div>
        <div><strong>{i.titulo}</strong><small>{i.sub}</small></div>
      </div>
    ))}
  </section>
);

const InicioNovo = () => {
  const navigate = useNavigate();
  const [agora, setAgora] = useState(() => new Date());
  const [eventos, setEventos] = useState([]);
  const [vacinas, setVacinas] = useState([]);
  const [leite, setLeite] = useState([]);
  const [fraldas, setFraldas] = useState([]);
  const [banhos, setBanhos] = useState([]);
  const [sonos, setSonos] = useState([]);
  const [plano, setPlano] = useState([]);
  const [dpp, setDpp] = useState(null);
  const [cheio, setCheio] = useState(false);
  const [botao, setBotao] = useState(null);
  const [erroCasa, setErroCasa] = useState(false);
  const natal = isNatalAtivo();

  const carregar = useCallback(() => {
    api.getAgenda().then((d) => setEventos(d || []));
    api.getVacinas(defaultVacinas).then((d) => setVacinas(d || []));
    api.getLeite().then((d) => setLeite(d || []));
    api.getFraldas().then((d) => setFraldas(d || []));
    api.getBanhos().then((d) => setBanhos(d || []));
    api.getSonos().then((d) => setSonos(d || []));
    api.getPlanoAlimentar().then((d) => setPlano(d || []));
    api.getPerfil().then((d) => {
      const data = d?.data_provavel_parto || d?.data_nascimento;
      if (data) setDpp(new Date(data));
    });
  }, []);

  // Carrega ao abrir, ao voltar à app, e atualiza os "há X" de minuto a minuto
  useEffect(() => {
    carregar();
    const aoVoltar = () => {
      if (document.visibilityState !== 'visible') return;
      setAgora(new Date());
      carregar();
    };
    document.addEventListener('visibilitychange', aoVoltar);
    const relogio = window.setInterval(() => setAgora(new Date()), 60000);
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar);
      window.clearInterval(relogio);
    };
  }, [carregar]);

  // o biberão começa vazio e enche à vista
  useEffect(() => {
    const id = window.setTimeout(() => setCheio(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  const letraDoNome = localStorage.getItem('sofia_header_font') || "'Sweet Cucumber Mocktail', cursive";
  useEffect(() => carregarFonteCabecalho(letraDoNome), [letraDoNome]);

  // Sono
  const sonoEmCurso = sonos.find((s) => !s.hora_fim);
  const inicioDoSono = (s) => momentoDe(s.data, s.hora_inicio, agora)?.getTime() || 0;
  const ultimoSono = sonoEmCurso || [...sonos].sort((a, b) => inicioDoSono(b) - inicioDoSono(a))[0];
  const aDormir = Boolean(sonoEmCurso);
  const desdeSono = ultimoSono && (aDormir
    ? momentoDe(ultimoSono.data, ultimoSono.hora_inicio, agora)
    : momentoDe(ultimoSono.data, ultimoSono.hora_fim, agora, ultimoSono.hora_inicio));

  // A app "faz-se noite" enquanto a Sofia dorme (e no tema escuro)
  const noite = aDormir || document.documentElement.getAttribute('data-theme') === 'midnight';
  useEffect(() => {
    document.body.classList.add('com-inicio-novo');
    document.body.classList.toggle('inicio-de-noite', noite);
    return () => document.body.classList.remove('com-inicio-novo', 'inicio-de-noite');
  }, [noite]);

  const alternarSono = async (e) => {
    e.stopPropagation();
    const hora = format(new Date(), 'HH:mm');
    let registo;
    if (sonoEmCurso) {
      const [hI, mI] = sonoEmCurso.hora_inicio.split(':').map(Number);
      const [hF, mF] = hora.split(':').map(Number);
      let duracao = hF * 60 + mF - (hI * 60 + mI);
      if (duracao < 0) duracao += 24 * 60;
      registo = { ...sonoEmCurso, hora_fim: hora, duracao_minutos: duracao };
      setSonos((lista) => lista.map((r) => (r.id === registo.id ? registo : r)));
    } else {
      registo = comAutor({ id: Date.now(), data: format(new Date(), 'yyyy-MM-dd'), hora_inicio: hora, hora_fim: '', duracao_minutos: 0 });
      setSonos((lista) => [registo, ...lista]);
    }
    setAgora(new Date());
    await api.saveSono(registo);
  };

  const ligarCasa = async (id, webhook) => {
    setBotao(id);
    setErroCasa(false);
    window.setTimeout(() => setBotao((atual) => (atual === id ? null : atual)), 1500);
    let certo = false;
    try {
      certo = await api.triggerHA(webhook);
    } catch (e) {
      console.error('Erro ao comunicar com o Home Assistant:', e);
    }
    if (!certo) setErroCasa(true);
  };

  const irPara = (separador) => () => {
    sessionStorage.setItem('leite_active_tab', separador);
    navigate('/leite');
  };

  const idade = idadeDaSofia(NASCIMENTO, agora);
  const ponta = pontoDoArco(Math.max(0.01, idade.fracao));
  const arco = `M20 166A150 150 0 0 1 ${ponta.x} ${ponta.y}`;

  const semana = dpp ? differenceInWeeks(agora, dpp) : null;
  const salto = semana === null ? null : SALTOS_DESENVOLVIMENTO.find((s) => semana >= s.startWeek && semana <= s.endWeek);

  const mamada = maisRecente(leite);
  const hoje = format(agora, 'yyyy-MM-dd');
  const mlHoje = leite.filter((r) => r.data === hoje).reduce((t, r) => t + (Number(r.quantidade_ml) || 0), 0);
  const fralda = maisRecente(fraldas);
  const banho = maisRecente(banhos);
  const diaBanho = banho ? diaDoBanho(banho.data, banho.hora, agora) : null;
  const refeicao = proximaRefeicao(plano, agoraEmLisboa());

  // Consultas e vacinas
  const eConsulta = (t) => ['consulta', 'exame', 'analise'].some((p) => semAcentos(t).includes(p));
  const porData = (sentido) => (a, b) => sentido * (new Date(a.data) - new Date(b.data));
  const consultas = (futuras) => eventos
    .filter((e) => (eConsulta(e.tipo) || (futuras && e.tipo === 'Vacina')) && (new Date(e.data) >= agora) === futuras)
    .sort(porData(futuras ? 1 : -1))
    .slice(0, 5)
    .map(eventoDaAgenda);
  const listaPnv = vacinas.length > 0 ? vacinas : defaultVacinas;
  const vacinasProximas = listaPnv.filter((v) => !v.tomada).slice(0, 5).map((v) => eventoDoPnv(v, v.dataRecomendada));
  const vacinasUltimas = [
    ...listaPnv.filter((v) => v.tomada || v.dataAdministrada).map((v) => eventoDoPnv(v, v.dataAdministrada ? `dada a ${v.dataAdministrada}` : 'administrada')),
    ...eventos.filter((e) => e.tipo === 'Vacina' && new Date(e.data) < agora).map(eventoDaAgenda),
  ].slice(0, 5);

  const casa = [
    { id: 'mamadeira', nome: 'Mamadeira', webhook: 'boletim_sofia_quartosofia', icone: <MiniBiberao /> },
    { id: 'fralda', nome: 'Fralda', webhook: 'boletim_sofia_fralda', icone: <img src={fraldaIcon} alt="" /> },
    { id: 'persiana', nome: 'Persiana', webhook: 'boletim_sofia_persiana', icone: <img src={persianaIcon} alt="" /> },
  ];

  const desenhoFralda = fralda ? fraldaDesenho(fralda.tipo) : null;

  return (
    <div className={`inicio${noite ? ' noite' : ''}`}>
      <header className="capa">
        <div className="placa" style={natal ? { backgroundImage: `url('${NATAL_CABECALHO}')` } : undefined} aria-hidden="true" />
        <Link to="/perfil" className={`nome${natal ? ' nome-natal' : ''}`} style={{ fontFamily: letraDoNome }}>
          Sofia
          <small>13 de julho de 2026</small>
        </Link>
        <Link to="/perfil" className="foto" aria-label="Perfil da Sofia">
          <img src={sofiaFoto} alt="A Sofia sentada a sorrir, com um laço vermelho" />
        </Link>
        <div className="ferramentas">
          <button type="button" aria-label="Atualizar" onClick={() => { setAgora(new Date()); carregar(); }}><RefreshCw size={19} /></button>
          <Link to="/definicoes" aria-label="Definições"><Settings size={19} /></Link>
        </div>
      </header>

      <section className="pecas idade" aria-label={`Idade: ${idade.grande} ${idade.unidade}. ${idade.dias} dias, ${idade.semanas} semanas, faltam ${idade.faltam} dias ${idade.marco}.`}>
        <svg viewBox="0 0 340 184" aria-hidden="true">
          <defs>
            <radialGradient id="esfera" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#f7a9c2" /><stop offset="1" stopColor="#c04c7c" /></radialGradient>
            <linearGradient id="cova" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6cdd9" /><stop offset="1" stopColor="#ffeef3" /></linearGradient>
            <linearGradient id="ouro" gradientUnits="userSpaceOnUse" x1="20" y1="166" x2="170" y2="16"><stop offset="0" stopColor="#f9c3d2" /><stop offset=".55" stopColor="#ee93b2" /><stop offset="1" stopColor="#d9678f" /></linearGradient>
          </defs>
          <path className="cova" d="M42 170A128 128 0 0 1 298 170Z" />
          <path className="sulco" d="M20 166A150 150 0 0 1 320 166" />
          <path className="trilho" d="M20 166A150 150 0 0 1 320 166" />
          <path className="feito" d={arco} />
          <path className="brilho" d={arco} />
          <circle className="bola" cx={ponta.x} cy={ponta.y} r="11" />
          <text className="num" x="170" y="128">{idade.grande}</text>
          <text className="unidade" x="170" y="160">{idade.unidade}</text>
        </svg>
        <dl>
          <div><dt>{idade.dias}</dt><dd>dias</dd></div>
          <div><dt>{idade.semanas}</dt><dd>semanas</dd></div>
          <div><dt>{idade.faltam}</dt><dd>dias até {idade.marco}</dd></div>
        </dl>
      </section>

      {semana !== null && (
        <section
          className="pecas fase toca"
          role="button"
          tabIndex={0}
          onClick={() => {
            sessionStorage.setItem('marcos_active_tab', 'saltos');
            irPara('marcos')();
          }}
        >
          <div className="fase-topo">
            <Ceu tempestade={Boolean(salto)} />
            <div>
              <h3>{salto ? 'Dias de tempestade' : 'Dias de sol'}</h3>
              <span>{semana}.ª semana desde a DPP</span>
            </div>
          </div>
          <p>{salto
            ? `${salto.title}. É normal que o sono e o apetite estejam alterados.`
            : 'Semana calma para brincar e praticar o que aprendeu.'}</p>
          <ol aria-label={`A Sofia está na semana ${semana}`}>
            {semanasVizinhas(semana).map((s) => (
              <li key={s} className={s < semana ? 'passada' : s === semana ? 'agora' : ''}><i /><b>{s}</b></li>
            ))}
          </ol>
        </section>
      )}

      <div className="casa">
        {casa.map((b) => (
          <button key={b.id} type="button" className={`c-${b.id}`} aria-pressed={botao === b.id} onClick={() => ligarCasa(b.id, b.webhook)}>
            <span className="medalha">{b.icone}</span>
            {b.nome}
          </button>
        ))}
      </div>
      {erroCasa && <p className="erro-casa" role="alert">Não foi possível falar com a casa. Tenta outra vez.</p>}

      <div className="registos">
        <article className="pecas cartao leite toca" onClick={irPara('leite')}>
          <div className="info">
            <h3>Última mamada</h3>
            {mamada ? (
              <div>
                <Tempo quando={momentoDe(mamada.data, mamada.hora, agora)} agora={agora} />
                <div className="ml">{mamada.quantidade_ml}<small>ml</small></div>
              </div>
            ) : <p className="vazio">Sem registos de leite</p>}
          </div>
          <Biberao ml={mlHoje} cheio={cheio} />
        </article>

        <article className="pecas cartao muda toca" onClick={irPara('fraldas')}>
          <div>
            <h3>Última fralda</h3>
            {fralda ? <Tempo quando={momentoDe(fralda.data, fralda.hora, agora)} agora={agora} /> : <p className="vazio">Sem registos de fralda</p>}
          </div>
          {desenhoFralda && (
            <figure>
              <img src={desenhoFralda.desenho === 'coco' ? fraldaCoco : fraldaXixi} alt="" />
              <figcaption>{desenhoFralda.legenda}</figcaption>
            </figure>
          )}
        </article>

        <article className="pecas cartao sono toca" onClick={irPara('sonos')}>
          <h3>Último sono</h3>
          <img className={aDormir ? 'bebe-dorme' : 'bebe'} src={aDormir ? bebeDorme : bebeAcordada} alt="" />
          {ultimoSono && desdeSono ? (
            <>
              <div className="estado">{aDormir ? 'A dormir' : 'Acordada'}</div>
              <Tempo quando={desdeSono} agora={agora} />
            </>
          ) : <p className="vazio">Sem registos de sono</p>}
          <button type="button" className="botao-sono" onClick={alternarSono}>{aDormir ? 'Acordou' : 'Adormeceu'}</button>
        </article>

        <article className="pecas cartao banho toca" onClick={irPara('banhos')}>
          <h3>Último banho</h3>
          {diaBanho ? <div className="desde">{diaBanho}</div> : <p className="vazio">Sem registos de banho</p>}
          <img src={bebeBanho} alt="" />
        </article>

        <article className="pecas cartao refeicao toca" onClick={() => navigate('/alimentacao')}>
          {refeicao ? (
            <>
              <div className="prato"><b>{refeicao.refeicao.hora}</b></div>
              <div>
                <h3>Próxima refeição{refeicao.amanha ? ', amanhã' : ''}: {refeicao.refeicao.nome}</h3>
                <p>{refeicao.refeicao.oferecer || refeicao.refeicao.notas}</p>
              </div>
            </>
          ) : <p className="vazio">Sem plano alimentar</p>}
        </article>
      </div>

      <div className="saude">
        <div>
          <h2>Consultas</h2>
          <Lista titulo="Próximas" itens={consultas(true)} vazio="Sem consultas agendadas." />
          <Lista titulo="Últimas" itens={consultas(false)} vazio="Sem histórico registado." />
        </div>
        <div>
          <h2>Vacinas</h2>
          <Lista titulo="Próximas" itens={vacinasProximas} vazio="Sem vacinas pendentes." />
          <Lista titulo="Últimas" itens={vacinasUltimas} vazio="Sem histórico de vacinas." />
        </div>
      </div>
    </div>
  );
};

export default InicioNovo;
