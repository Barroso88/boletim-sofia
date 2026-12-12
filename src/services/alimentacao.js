// Plano alimentar: refeições { id, hora (HH:mm), nome, oferecer, notas }, iguais todos os dias.
const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d$/;

const comHoraValida = (r) => r && HORA_VALIDA.test(r.hora || '');

// Por hora; ignora refeições com hora inválida (a base de dados pode ter lixo)
export const ordenarPlano = (plano) =>
  (Array.isArray(plano) ? plano : []).filter(comHoraValida).sort((a, b) => a.hora.localeCompare(b.hora));

// As que o plano não consegue ordenar: o separador mostra-as à parte, para se poderem corrigir ou apagar
export const semHoraValida = (plano) => (Array.isArray(plano) ? plano : []).filter((r) => r && !comHoraValida(r));

// A primeira refeição depois da hora de `agora`; passada a última, a primeira de amanhã.
export const proximaRefeicao = (plano, agora = new Date()) => {
  const ordenado = ordenarPlano(plano);
  if (ordenado.length === 0) return null;
  const hhmm = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
  const seguinte = ordenado.find((r) => r.hora > hhmm);
  return seguinte ? { refeicao: seguinte, amanha: false } : { refeicao: ordenado[0], amanha: true };
};

// O relógio de Lisboa: uma Date cujos getHours()/getMinutes() são os de Lisboa (não depende do texto de toLocaleString)
export const agoraEmLisboa = (instante = new Date()) => {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(instante).map((p) => [p.type, Number(p.value)])
  );
  return new Date(partes.year, partes.month - 1, partes.day, partes.hour, partes.minute, partes.second);
};
