import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { differenceInMonths, differenceInDays, differenceInYears, format, differenceInWeeks } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar, Syringe, Milk, Sparkles, Clock, Moon, Layers, CloudRain, Sun, Utensils } from 'lucide-react';
import { tempoDesdeBanho } from '../services/banhos';
import { proximaRefeicao, agoraEmLisboa } from '../services/alimentacao';
import banhoIcon from '../assets/icons/baby-bath.svg';
import { api } from '../services/api';
import { comAutor } from '../services/quem';
import Quem from '../components/Quem';
import { defaultVacinas } from '../data/defaultVacinas';
import { SALTOS_DESENVOLVIMENTO } from '../data/saltos';
import biberaoIcon from '../assets/icons/baby-bottle.png';
import fraldaIcon from '../assets/icons/diaper.png';
import dormirIcon from '../assets/icons/baby-sleep.png';
import salaIcon from '../assets/icons/interior-design.png';
import quartoIcon from '../assets/icons/bedroom.png';
import sofiaIcon from '../assets/icons/baby-girl.png';
import diapersIcon from '../assets/icons/diapers.png';
import blindsIcon from '../assets/icons/blinds.png';
import fanIcon from '../assets/icons/fan.png';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const birthDate = new Date(2026, 6, 13); // 13 de Julho de 2026
  const now = new Date();
  
  // Age Calculation
  const years = differenceInYears(now, birthDate);
  const dateAfterYears = new Date(birthDate);
  dateAfterYears.setFullYear(birthDate.getFullYear() + years);
  const months = differenceInMonths(now, dateAfterYears);
  const dateAfterMonths = new Date(dateAfterYears);
  dateAfterMonths.setMonth(dateAfterYears.getMonth() + months);
  const days = differenceInDays(now, dateAfterMonths);
  const age = { years, months, days };

  // Data State
  const [eventos, setEventos] = useState([]);
  const [vacinas, setVacinas] = useState([]);
  const [registosLeite, setRegistosLeite] = useState([]);
  const [registosFraldas, setRegistosFraldas] = useState([]);
  const [registosBanhos, setRegistosBanhos] = useState([]);
  const [planoAlimentar, setPlanoAlimentar] = useState([]);
  const [registosSonos, setRegistosSonos] = useState([]);
  const [dpp, setDpp] = useState(null);

  useEffect(() => {
    api.getAgenda().then(data => setEventos(data));
    api.getVacinas(defaultVacinas).then(data => setVacinas(data));
    api.getLeite().then(data => setRegistosLeite(data || []));
    api.getFraldas().then(data => setRegistosFraldas(data || []));
    api.getBanhos().then(data => setRegistosBanhos(data || []));
    api.getPlanoAlimentar().then(data => setPlanoAlimentar(data || []));
    api.getSonos().then(data => setRegistosSonos(data || []));
    api.getPerfil().then(data => {
      if (data && data.data_provavel_parto) {
        setDpp(new Date(data.data_provavel_parto));
      } else if (data && data.data_nascimento) {
        setDpp(new Date(data.data_nascimento));
      }
    });
  }, []);

  const isConsultaExameAnalise = (tipo) => {
    if (!tipo) return false;
    const t = tipo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    return t.includes('consulta') || t.includes('exame') || t.includes('analise');
  };

  // Filter 5 Consultas, Exames e Análises
  const getConsultas = (futuras) => {
    const hoje = new Date();
    const filtradas = eventos.filter(e => {
      if (!isConsultaExameAnalise(e.tipo)) return false;
      const d = new Date(e.data);
      return futuras ? d >= hoje : d < hoje;
    });

    filtradas.sort((a, b) => {
      const dA = new Date(a.data).getTime();
      const dB = new Date(b.data).getTime();
      return futuras ? dA - dB : dB - dA;
    });

    return filtradas.slice(0, 5).map(c => ({
      id: c.id,
      titulo: c.titulo,
      subtext: c.tipo || 'Consulta',
      dataFormatted: format(new Date(c.data), "d MMM, HH:mm", { locale: ptBR })
    }));
  };

  // Filter 5 Vacinas
  const getVacinas = (futuras) => {
    const listToUse = (vacinas && vacinas.length > 0) ? vacinas : defaultVacinas;

    if (futuras) {
      const pnvFuturas = listToUse.filter(v => !v.tomada).map(v => ({
        id: `pnv-${v.id}`,
        titulo: v.nome,
        dataFormatted: v.dataRecomendada,
        subtext: `Grupo: ${v.grupo}`
      }));

      // Marcadas na Agenda têm data concreta: vêm primeiro e por ordem de data, senão as do PNV (muitas) empurram-nas para fora das 5
      const agendaFuturas = eventos.filter(e => {
        if (e.tipo !== 'Vacina') return false;
        return new Date(e.data) >= new Date();
      }).sort((a, b) => new Date(a.data) - new Date(b.data)).map(e => ({
        id: `agenda-${e.id}`,
        titulo: e.titulo,
        dataFormatted: format(new Date(e.data), "d MMM, HH:mm", { locale: ptBR }),
        subtext: 'Agendada na Agenda'
      }));

      return [...agendaFuturas, ...pnvFuturas].slice(0, 5);
    } else {
      const pnvPassadas = listToUse.filter(v => v.tomada || Boolean(v.dataAdministrada)).map(v => ({
        id: `pnv-${v.id}`,
        titulo: v.nome,
        dataFormatted: v.dataAdministrada ? `✓ ${v.dataAdministrada}` : '✓ Administrada',
        subtext: `PNV (${v.grupo || 'Administrada'})`
      }));

      const agendaPassadas = eventos.filter(e => {
        if (e.tipo !== 'Vacina') return false;
        return new Date(e.data) < new Date();
      }).map(e => ({
        id: `agenda-${e.id}`,
        titulo: e.titulo,
        dataFormatted: format(new Date(e.data), "d MMM, HH:mm", { locale: ptBR }),
        subtext: 'Realizada'
      }));

      return [...pnvPassadas, ...agendaPassadas].slice(0, 5);
    }
  };

  const consultasPassadas = getConsultas(false);
  const consultasFuturas = getConsultas(true);
  const vacinasPassadas = getVacinas(false);
  const vacinasFuturas = getVacinas(true);

  // Quick Snapshot Calculations
  const sortedLeite = [...registosLeite].sort((a, b) => {
    const dtA = `${a.data}T${a.hora}`;
    const dtB = `${b.data}T${b.hora}`;
    return dtB.localeCompare(dtA);
  });
  const ultimaMamada = sortedLeite[0];

  // Total de leite que a Sofia já bebeu hoje (mesma conta do "Total diário" da página de Registos)
  const dataDeHoje = format(new Date(), 'yyyy-MM-dd');
  const mamadasDeHoje = registosLeite.filter((r) => r.data === dataDeHoje);
  const mlDeHoje = mamadasDeHoje.reduce((total, r) => total + (Number(r.quantidade_ml) || 0), 0);

  const sortedFraldas = [...registosFraldas].sort((a, b) => {
    const dtA = `${a.data}T${a.hora}`;
    const dtB = `${b.data}T${b.hora}`;
    return dtB.localeCompare(dtA);
  });
  const ultimaFralda = sortedFraldas[0];

  const ultimoBanho = [...registosBanhos].sort((a, b) => `${b.data}T${b.hora}`.localeCompare(`${a.data}T${a.hora}`))[0];
  const proxima = proximaRefeicao(planoAlimentar, agoraEmLisboa());
  const desdeBanho = ultimoBanho ? tempoDesdeBanho(ultimoBanho.data, ultimoBanho.hora) : null;

  const getSonoEffectiveTime = (s) => {
    let d = new Date(`${s.data}T${s.hora_inicio}:00`);
    if (d > new Date()) {
      d.setDate(d.getDate() - 1);
    }
    return d.getTime();
  };

  const sonoEmCurso = registosSonos.find(s => !s.hora_fim);
  const sortedSonos = [...registosSonos].sort((a, b) => {
    return getSonoEffectiveTime(b) - getSonoEffectiveTime(a);
  });
  const ultimoSono = sonoEmCurso || sortedSonos[0];

  const getTempoDecorredor = (dataStr, horaStr, isHoraFim = false, horaInicioStr = null) => {
    if (!dataStr || !horaStr) return null;
    try {
      let past = new Date(`${dataStr}T${horaStr}:00`);
      
      // Se for a hora de fim de um sono e for menor que a hora de início, 
      // significa que passou da meia-noite, logo a data real é o dia seguinte.
      if (isHoraFim && horaInicioStr && horaStr < horaInicioStr) {
        past.setDate(past.getDate() + 1);
      }

      const now = new Date();
      
      // Se a data/hora calculada for no futuro, é muito provável que o utilizador
      // tenha registado uma hora do dia anterior na data de hoje (ex: 23:00 registado hoje às 02:00)
      if (past > now) {
        past.setDate(past.getDate() - 1);
      }

      const diffMs = now - past;
      if (isNaN(diffMs) || diffMs < 0) return { text: '0 min', isUrgent: false };

      const totalMinutes = Math.floor(diffMs / (1000 * 60));
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      
      const isUrgent = totalMinutes > 180; // Mais de 3 horas

      if (hours === 0) return { text: `${minutes} min`, isUrgent };
      if (minutes === 0) return { text: `${hours}h`, isUrgent };
      return { text: `${hours}h ${minutes}min`, isUrgent };
    } catch (e) {
      return null;
    }
  };

  const formatDataLabel = (dataStr) => {
    if (!dataStr) return '';
    const hoje = format(new Date(), 'yyyy-MM-dd');
    if (dataStr === hoje) return 'Hoje';
    try {
      const [ano, mes, dia] = dataStr.split('-');
      return `${dia}/${mes}`;
    } catch (e) {
      return dataStr;
    }
  };

  const getFraldaInfo = (tipo) => {
    if (!tipo) return { cls: 'xixi', icon: '💧' };
    const t = tipo.toLowerCase();
    if (t.includes('cocó') && t.includes('xixi')) return { cls: 'ambos', icon: '🧻' };
    if (t.includes('cocó')) return { cls: 'coco', icon: '💩' };
    return { cls: 'xixi', icon: '💧' };
  };

  const renderList = (items, emptyMessage, isPast = false) => {
    if (!items || items.length === 0) {
      return <div className="no-events">{emptyMessage}</div>;
    }
    return (
      <div className="event-list">
        {items.map(item => (
          <div key={item.id} className="event-item">
            <div className="event-header">
              <span className="event-title">{item.titulo}</span>
              <span className={`event-date ${isPast ? 'past' : ''}`}>
                {item.dataFormatted}
              </span>
            </div>
            {item.subtext && (
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', marginTop: '2px' }}>
                {item.subtext}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const triggerHA = async (room) => {
    const webhooks = {
      'sala': 'boletim_sofia_sala',
      'quarto': 'boletim_sofia_quarto',
      'quarto-sofia': 'boletim_sofia_quartosofia',
      'fralda': 'boletim_sofia_fralda',
      'persiana': 'boletim_sofia_persiana',
      'ventilador': 'boletim_sofia_ventilador'
    };

    const webhookId = webhooks[room];

    try {
      const success = await api.triggerHA(webhookId);
      if (success) {
        console.log(`Sucesso: Ação ${room} ativada no Home Assistant!`);
      } else {
        console.error("Falha ao contactar o webhook do Home Assistant através do backend.");
      }
    } catch (error) {
      console.error("Erro ao comunicar com o Home Assistant:", error);
    }
  };

  return (
    <div className="dashboard">
      <div 
        className="hero-card glass-card"
        style={{
          border: '2px solid rgba(34, 197, 94, 1)',
          borderBottom: '3px solid rgba(22, 163, 74, 1)',
          boxShadow: '0 0 10px rgba(34, 197, 94, 0.8), 0 0 20px rgba(34, 197, 94, 0.6), inset 0 0 10px rgba(34, 197, 94, 0.8), 0 8px 32px -4px rgba(34, 197, 94, 0.25)'
        }}
      >
        <div className="age-stats">
          <div className="stat-box box-years">
            <span className="stat-value">{age.years}</span>
            <span className="stat-label">Anos</span>
          </div>
          <div className="stat-box box-months">
            <span className="stat-value">{age.months}</span>
            <span className="stat-label">Meses</span>
          </div>
          <div className="stat-box box-days">
            <span className="stat-value">{age.days}</span>
            <span className="stat-label">Dias</span>
          </div>
        </div>
      </div>

      {dpp && (() => {
        const currentWeeks = differenceInWeeks(new Date(), dpp);
        const currentLeap = SALTOS_DESENVOLVIMENTO.find(
          s => currentWeeks >= s.startWeek && currentWeeks <= s.endWeek
        );
        return (
          <div 
            className="glass-card animate-fade-in" 
            onClick={() => {
              sessionStorage.setItem('marcos_active_tab', 'saltos');
              sessionStorage.setItem('leite_active_tab', 'marcos');
              navigate('/leite');
            }}
            style={{ 
              marginTop: '1.25rem', 
              padding: '1.5rem',
              cursor: 'pointer',
              background: currentLeap ? 'linear-gradient(135deg, rgba(239, 246, 255, 0.95), rgba(219, 234, 254, 0.85))' : 'linear-gradient(135deg, rgba(254, 252, 232, 0.95), rgba(254, 240, 138, 0.85))',
              border: currentLeap ? '2px solid rgba(59, 130, 246, 1)' : '2px solid rgba(234, 179, 8, 1)',
              borderBottom: currentLeap ? '3px solid rgba(37, 99, 235, 1)' : '3px solid rgba(202, 138, 4, 1)',
              boxShadow: currentLeap 
                ? '0 0 10px rgba(59, 130, 246, 0.8), 0 0 20px rgba(59, 130, 246, 0.6), inset 0 0 10px rgba(59, 130, 246, 0.8), 0 8px 32px -4px rgba(59, 130, 246, 0.25)' 
                : '0 0 10px rgba(234, 179, 8, 0.8), 0 0 20px rgba(234, 179, 8, 0.6), inset 0 0 10px rgba(234, 179, 8, 0.8), 0 8px 32px -4px rgba(234, 179, 8, 0.25)',
              borderRadius: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ background: currentLeap ? '#3b82f6' : '#eab308', color: 'white', padding: '0.75rem', borderRadius: '50%', flexShrink: 0 }}>
                {currentLeap ? <CloudRain size={28} /> : <Sun size={28} />}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>
                  {currentLeap ? 'Fase de Tempestade (Salto)' : 'Fase de Sol (Tranquilidade)'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569' }}>
                  A Sofia está na {currentWeeks}ª semana (desde a DPP).
                </p>
              </div>
            </div>
            
            {currentLeap ? (
              <div>
                <p style={{ fontWeight: 600, color: '#1e40af', marginBottom: '0.5rem' }}>{currentLeap.title}</p>
                <p style={{ fontSize: '0.9rem', color: '#334155', margin: 0 }}>
                  É normal que o sono e o apetite da Sofia estejam alterados. Ela está a processar uma enorme quantidade de nova informação!
                </p>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: '0.9rem', color: '#334155', margin: 0 }}>
                  Semana calma para brincar e praticar as novas habilidades adquiridas. Aproveitem o sol!
                </p>
              </div>
            )}
          </div>
        );
      })()}

      <div className="ha-actions-grid" style={{ marginTop: '1.5rem' }}>
        <button className="ha-action-btn ha-neon" onClick={() => triggerHA('sala')}>
          <div className="ha-icon-wrapper">
            <img src={salaIcon} alt="Sala" className="custom-ha-icon" />
          </div>
          <span>Sala</span>
        </button>
        <button className="ha-action-btn ha-neon" onClick={() => triggerHA('quarto')}>
          <div className="ha-icon-wrapper">
            <img src={quartoIcon} alt="Quarto" className="custom-ha-icon" />
          </div>
          <span>Quarto</span>
        </button>
        <button className="ha-action-btn ha-neon" onClick={() => triggerHA('quarto-sofia')}>
          <div className="ha-icon-wrapper">
            <img src={sofiaIcon} alt="Quarto Sofia" className="custom-ha-icon" />
          </div>
          <span>Quarto Sofia</span>
        </button>
        <button className="ha-action-btn ha-neon" onClick={() => triggerHA('fralda')}>
          <div className="ha-icon-wrapper">
            <img src={diapersIcon} alt="Fralda" className="custom-ha-icon" />
          </div>
          <span>Fralda</span>
        </button>
        <button className="ha-action-btn ha-neon" onClick={() => triggerHA('persiana')}>
          <div className="ha-icon-wrapper">
            <img src={blindsIcon} alt="Persiana" className="custom-ha-icon" />
          </div>
          <span>Persiana</span>
        </button>
        <button className="ha-action-btn ha-neon" onClick={() => triggerHA('ventilador')}>
          <div className="ha-icon-wrapper">
            <img src={fanIcon} alt="Ventilador" className="custom-ha-icon" />
          </div>
          <span>Ventilador</span>
        </button>
      </div>


      {/* Quick View Snapshots: Última Mamada & Última Fralda */}
      <div className="quick-snapshots-grid">
        {/* Card 1: Última Mamada */}
        <div 
          className="quick-snapshot-card milk-card glass-card"
          onClick={() => {
            sessionStorage.setItem('leite_active_tab', 'leite');
            navigate('/leite');
          }}
          style={{ 
            cursor: 'pointer',
            background: 'linear-gradient(135deg, rgba(236, 254, 255, 0.95), rgba(207, 250, 254, 0.85))',
            border: '2px solid rgba(6, 182, 212, 1)',
            borderBottom: '3px solid rgba(8, 145, 178, 1)',
            boxShadow: '0 0 10px rgba(6, 182, 212, 0.8), 0 0 20px rgba(6, 182, 212, 0.6), inset 0 0 10px rgba(6, 182, 212, 0.8), 0 8px 32px -4px rgba(6, 182, 212, 0.25)',
            borderRadius: '16px'
          }}
        >
          <div className="snapshot-header">
            <div className="snapshot-title-group">
              <div className="snapshot-icon-badge">
                <img src={biberaoIcon} alt="Biberão" style={{ width: '38px', height: '38px', objectFit: 'contain' }} />
              </div>
              <div>
                <h3 className="snapshot-title">Última Mamada</h3>
                <p className="snapshot-subtitle">Alimentação</p>
              </div>
            </div>
          </div>

          {ultimaMamada && (() => {
            const tempo = getTempoDecorredor(ultimaMamada.data, ultimaMamada.hora);
            return (
              <div style={{ marginTop: '0.5rem', marginBottom: '0.25rem', display: 'flex', justifyContent: 'flex-start' }}>
                <div className={`snapshot-timer-pill ${tempo.isUrgent ? 'urgent' : 'ok'}`}>
                  <Clock size={16} />
                  <span>há {tempo.text}</span>
                </div>
              </div>
            );
          })()}

          {ultimaMamada ? (
            <div className="snapshot-body">
              <div className="snapshot-primary-val">
                {ultimaMamada.quantidade_ml} <span className="snapshot-unit">ml</span>
              </div>
              <div className="snapshot-meta">
                <span>às <strong>{ultimaMamada.hora}</strong> ({formatDataLabel(ultimaMamada.data)})<Quem nome={ultimaMamada.quem} /></span>
              </div>
            </div>
          ) : (
            <div className="snapshot-empty">Sem registos de leite</div>
          )}

          {ultimaMamada && (
            <div className="leite-total-hoje">
              <div className="leite-total-texto">
                <span className="leite-total-titulo">Hoje já bebeu</span>
                <span className="leite-total-mamadas">
                  {mamadasDeHoje.length} {mamadasDeHoje.length === 1 ? 'mamada' : 'mamadas'}
                </span>
              </div>
              <span className="leite-total-valor">
                {mlDeHoje} <span className="snapshot-unit">ml</span>
              </span>
            </div>
          )}
        </div>

        {/* Card 2: Última Fralda */}
        <div 
          className="quick-snapshot-card diaper-card glass-card"
          onClick={() => {
            sessionStorage.setItem('leite_active_tab', 'fraldas');
            navigate('/leite');
          }}
          style={{ 
            cursor: 'pointer',
            background: 'linear-gradient(135deg, rgba(236, 253, 245, 0.95), rgba(209, 250, 229, 0.85))',
            border: '2px solid rgba(16, 185, 129, 1)',
            borderBottom: '3px solid rgba(5, 150, 105, 1)',
            boxShadow: '0 0 10px rgba(16, 185, 129, 0.8), 0 0 20px rgba(16, 185, 129, 0.6), inset 0 0 10px rgba(16, 185, 129, 0.8), 0 8px 32px -4px rgba(16, 185, 129, 0.25)',
            borderRadius: '16px'
          }}
        >
          <div className="snapshot-header">
            <div className="snapshot-title-group">
              <div className="snapshot-icon-badge">
                <img src={fraldaIcon} alt="Fralda" style={{ width: '38px', height: '38px', objectFit: 'contain' }} />
              </div>
              <div>
                <h3 className="snapshot-title">Última Fralda</h3>
                <p className="snapshot-subtitle">Higiene</p>
              </div>
            </div>
          </div>

          {ultimaFralda && (() => {
            const tempo = getTempoDecorredor(ultimaFralda.data, ultimaFralda.hora);
            return (
              <div style={{ marginTop: '0.5rem', marginBottom: '0.25rem', display: 'flex', justifyContent: 'flex-start' }}>
                <div className={`snapshot-timer-pill ${tempo.isUrgent ? 'urgent' : 'ok'}`}>
                  <Clock size={16} />
                  <span>há {tempo.text}</span>
                </div>
              </div>
            );
          })()}

          {ultimaFralda ? (
            <div className="snapshot-body">
              <div className={`snapshot-type-tag type-${getFraldaInfo(ultimaFralda.tipo).cls}`}>
                <span style={{ marginRight: '6px' }}>{getFraldaInfo(ultimaFralda.tipo).icon}</span>
                {ultimaFralda.tipo}
              </div>
              <div className="snapshot-meta">
                <span>às <strong>{ultimaFralda.hora}</strong> ({formatDataLabel(ultimaFralda.data)})<Quem nome={ultimaFralda.quem} /></span>
              </div>
            </div>
          ) : (
            <div className="snapshot-empty">Sem registos de fralda</div>
          )}
        </div>

        {/* Card 3: Último Sono */}
        <div 
          className="quick-snapshot-card sleep-card glass-card" 
          onClick={() => {
            sessionStorage.setItem('leite_active_tab', 'sonos');
            navigate('/leite');
          }}
          style={{ 
            cursor: 'pointer', 
            background: 'linear-gradient(135deg, rgba(245, 243, 255, 0.95), rgba(2ede, 233, 254, 0.85))', 
            border: '2px solid rgba(139, 92, 246, 1)', 
            borderBottom: '3px solid rgba(124, 58, 237, 1)', 
            boxShadow: '0 0 10px rgba(139, 92, 246, 0.8), 0 0 20px rgba(139, 92, 246, 0.6), inset 0 0 10px rgba(139, 92, 246, 0.8), 0 8px 32px -4px rgba(139, 92, 246, 0.25)',
            borderRadius: '16px'
          }}
        >
          <div className="snapshot-header">
            <div className="snapshot-title-group">
              <div className="snapshot-icon-badge">
                <img src={dormirIcon} alt="Dormir" style={{ width: '38px', height: '38px', objectFit: 'contain' }} />
              </div>
              <div>
                <h3 className="snapshot-title">Último Sono</h3>
                <p className="snapshot-subtitle">Descanso</p>
              </div>
            </div>
          </div>

          {ultimoSono && (() => {
            if (ultimoSono.hora_fim) {
              const tempo = getTempoDecorredor(ultimoSono.data, ultimoSono.hora_fim, true, ultimoSono.hora_inicio);
              return (
                <div style={{ marginTop: '0.5rem', marginBottom: '0.25rem', display: 'flex', justifyContent: 'flex-start' }}>
                  <div className={`snapshot-timer-pill ${tempo.isUrgent ? 'urgent' : 'ok'}`}>
                    <Clock size={16} />
                    <span>acordou há {tempo.text}</span>
                  </div>
                </div>
              );
            } else {
              const tempo = getTempoDecorredor(ultimoSono.data, ultimoSono.hora_inicio);
              return (
                <div style={{ marginTop: '0.5rem', marginBottom: '0.25rem', display: 'flex', justifyContent: 'flex-start' }}>
                  <div className={`snapshot-timer-pill ${tempo.isUrgent ? 'urgent' : 'ok'}`}>
                    <Clock size={16} />
                    <span>adormeceu há {tempo.text}</span>
                  </div>
                </div>
              );
            }
          })()}

          {ultimoSono ? (
            <div className="snapshot-body" style={{ alignItems: 'center' }}>
              <div className="snapshot-primary-val" style={{ color: '#8b5cf6', fontSize: '1.5rem' }}>
                {ultimoSono.hora_fim ? (
                  <>
                    {Math.floor(ultimoSono.duracao_minutos / 60)}<span className="snapshot-unit" style={{marginRight: '4px'}}>h</span>
                    {ultimoSono.duracao_minutos % 60}<span className="snapshot-unit">m</span>
                  </>
                ) : (
                  <span style={{ fontSize: '1.2rem', fontStyle: 'italic' }}>A dormir...</span>
                )}
              </div>
              
              {!ultimoSono.hora_fim ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <button 
                    className="btn-primary" 
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #c084fc)', padding: '0.4rem 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 'bold', border: 'none', color: '#fff', boxShadow: '0 4px 10px rgba(139, 92, 246, 0.2)', cursor: 'pointer' }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      const horaAtual = format(new Date(), 'HH:mm');
                      const [hI, mI] = ultimoSono.hora_inicio.split(':').map(Number);
                      const [hF, mF] = horaAtual.split(':').map(Number);
                      let duracao = (hF * 60 + mF) - (hI * 60 + mI);
                      if (duracao < 0) duracao += 24 * 60;
                      
                      const novoRegisto = { ...ultimoSono, hora_fim: horaAtual, duracao_minutos: duracao };
                      setRegistosSonos(prev => prev.map(r => r.id === ultimoSono.id ? novoRegisto : r));
                      await api.saveSono(novoRegisto);
                    }}
                  >
                    Acordou
                  </button>
                  <div className="snapshot-meta" style={{ marginTop: '0' }}>
                    <span>às <strong>{ultimoSono.hora_inicio}</strong> ({formatDataLabel(ultimoSono.data)})<Quem nome={ultimoSono.quem} /></span>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <button 
                    className="btn-primary" 
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #c084fc)', padding: '0.4rem 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 'bold', border: 'none', color: '#fff', boxShadow: '0 4px 10px rgba(139, 92, 246, 0.2)', cursor: 'pointer' }}
                    onClick={async (e) => {
                      e.stopPropagation();
                      const horaAtual = format(new Date(), 'HH:mm');
                      const dataAtual = format(new Date(), 'yyyy-MM-dd');
                      const novoSono = comAutor({
                        id: Date.now(),
                        data: dataAtual,
                        hora_inicio: horaAtual,
                        hora_fim: '',
                        duracao_minutos: 0
                      });
                      setRegistosSonos(prev => [novoSono, ...prev]);
                      await api.saveSono(novoSono);
                    }}
                  >
                    Adormeceu
                  </button>
                  <div className="snapshot-meta" style={{ marginTop: '0' }}>
                    <span>{ultimoSono.hora_inicio} - {ultimoSono.hora_fim} ({formatDataLabel(ultimoSono.data)})<Quem nome={ultimoSono.quem} /></span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="snapshot-empty">Sem registos de sono</div>
          )}
        </div>
        {/* Card 4: Último Banho */}
        <div
          className="quick-snapshot-card bath-card glass-card"
          onClick={() => {
            sessionStorage.setItem('leite_active_tab', 'banhos');
            navigate('/leite');
          }}
        >
          <div className="snapshot-header">
            <div className="snapshot-title-group">
              <div className="snapshot-icon-badge">
                <img src={banhoIcon} alt="" style={{ width: '34px', height: '34px', objectFit: 'contain' }} />
              </div>
              <div>
                <h3 className="snapshot-title">Último Banho</h3>
                <p className="snapshot-subtitle">Higiene</p>
              </div>
            </div>
          </div>

          {desdeBanho ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div className={`snapshot-timer-pill ${desdeBanho.isUrgent ? 'urgent' : 'ok'}`}>
                  <Clock size={16} />
                  <span>há {desdeBanho.text}</span>
                </div>
              </div>
              <div className="snapshot-body">
                <div className="snapshot-meta">
                  <span>às <strong>{ultimoBanho.hora}</strong> ({formatDataLabel(ultimoBanho.data)})<Quem nome={ultimoBanho.quem} /></span>
                </div>
              </div>
            </>
          ) : (
            <div className="snapshot-empty">Sem registos de banho</div>
          )}
        </div>

        {/* Card 5: Próxima refeição */}
        <div className="quick-snapshot-card meal-card glass-card" onClick={() => navigate('/alimentacao')}>
          <div className="snapshot-header">
            <div className="snapshot-title-group">
              <div className="snapshot-icon-badge">
                <Utensils size={30} />
              </div>
              <div>
                <h3 className="snapshot-title">Próxima refeição</h3>
                <p className="snapshot-subtitle">Alimentação</p>
              </div>
            </div>
          </div>

          {proxima ? (
            <div className="snapshot-body">
              <div className="meal-when">
                {proxima.amanha ? 'amanhã às ' : ''}<strong>{proxima.refeicao.hora}</strong> · {proxima.refeicao.nome}
              </div>
              {proxima.refeicao.oferecer && <div className="meal-what">{proxima.refeicao.oferecer}</div>}
              {proxima.refeicao.notas && <div className="snapshot-meta">{proxima.refeicao.notas}</div>}
            </div>
          ) : (
            <div className="snapshot-empty">Sem plano alimentar</div>
          )}
        </div>
      </div>
      
      {/* Health Summary Grid */}
      <div className="health-summary">
        {/* Column 1: Consultas */}
        <div className="health-column">
          <h2 className="health-title"><Calendar size={24} /> Consultas</h2>
          
          <div className="health-section section-proximas">
            <h3 className="text-body text-light mb-4" style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>
              Próximas (5)
            </h3>
            {renderList(consultasFuturas, "Sem consultas agendadas.", false)}
          </div>
          
          <div className="health-section section-ultimas">
            <h3 className="text-body text-light mb-4" style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>
              Últimas (5)
            </h3>
            {renderList(consultasPassadas, "Sem histórico registado.", true)}
          </div>
        </div>

        {/* Column 2: Vacinas */}
        <div className="health-column">
          <h2 className="health-title"><Syringe size={24} /> Vacinas</h2>
          
          <div className="health-section section-proximas">
            <h3 className="text-body text-light mb-4" style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>
              Próximas (5)
            </h3>
            {renderList(vacinasFuturas, "Sem vacinas pendentes.", false)}
          </div>
          
          <div className="health-section section-ultimas">
            <h3 className="text-body text-light mb-4" style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase' }}>
              Últimas (5)
            </h3>
            {renderList(vacinasPassadas, "Sem histórico de vacinas.", true)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
