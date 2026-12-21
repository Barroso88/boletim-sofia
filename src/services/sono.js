// Enquanto a Sofia dorme, a app inteira fica no tema escuro.
const CHAVE = 'sofia_a_dormir';
const LIMITE_HORAS = 16; // um sono aberto há mais tempo é um esquecimento, não um sono
export const EVENTO_SONO = 'sonoMudou';

export const estaADormir = (sonos, agora = new Date()) => {
  if (!Array.isArray(sonos)) return false;
  return sonos.some((s) => {
    if (!s || s.hora_fim) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.data || '') || !/^\d{2}:\d{2}/.test(s.hora_inicio || '')) return false;
    const inicio = new Date(`${s.data}T${s.hora_inicio.slice(0, 5)}:00`);
    if (Number.isNaN(inicio.getTime())) return false;
    const horas = (agora - inicio) / 3600000;
    return horas >= -0.1 && horas <= LIMITE_HORAS;
  });
};

export const getADormir = () => {
  try {
    return localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
};

// Guarda o estado e devolve true se mudou
export const setADormir = (dorme) => {
  if (getADormir() === dorme) return false;
  try {
    if (dorme) localStorage.setItem(CHAVE, '1');
    else localStorage.removeItem(CHAVE);
  } catch {
    // sem acesso ao armazenamento local
  }
  return true;
};

export const avisarSono = () => window.dispatchEvent(new Event(EVENTO_SONO));
