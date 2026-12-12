// Plano alimentar: refeições { id, hora (HH:mm), nome, oferecer, notas }, iguais todos os dias.
const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d$/;

// Por hora; ignora refeições com hora inválida (a base de dados pode ter lixo)
export const ordenarPlano = (plano) =>
  (Array.isArray(plano) ? plano : [])
    .filter((r) => r && HORA_VALIDA.test(r.hora || ''))
    .sort((a, b) => a.hora.localeCompare(b.hora));

// A primeira refeição depois da hora de `agora`; passada a última, a primeira de amanhã.
export const proximaRefeicao = (plano, agora = new Date()) => {
  const ordenado = ordenarPlano(plano);
  if (ordenado.length === 0) return null;
  const hhmm = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
  const seguinte = ordenado.find((r) => r.hora > hhmm);
  return seguinte ? { refeicao: seguinte, amanha: false } : { refeicao: ordenado[0], amanha: true };
};

// O relógio de Lisboa, como no resto da app
export const agoraEmLisboa = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }));
