// Contas do novo desenho do Início (sem React, para poderem ser testadas).
import { addMonths, differenceInCalendarDays, differenceInDays, differenceInMonths, startOfDay } from 'date-fns';

const plural = (n, um, varios) => (n === 1 ? um : varios);

// Idade em "grande + unidade" (ex.: 5 · "meses e 7 dias") e o que falta para o próximo marco.
export const idadeDaSofia = (nascimento, agora = new Date()) => {
  const hoje = startOfDay(agora);
  const totalMeses = differenceInMonths(hoje, nascimento);
  const anos = Math.floor(totalMeses / 12);
  const meses = totalMeses % 12;
  const resto = differenceInDays(hoje, addMonths(nascimento, totalMeses));
  const dias = differenceInDays(hoje, nascimento);

  let grande = totalMeses;
  let unidade = plural(totalMeses, 'mês', 'meses') + (resto ? ` e ${resto} ${plural(resto, 'dia', 'dias')}` : '');
  let proximo = totalMeses + 1;
  let marco = proximo === 12 ? 'ao 1.º ano' : `${plural(proximo, 'ao', 'aos')} ${proximo} ${plural(proximo, 'mês', 'meses')}`;
  let fracao = Math.min(1, dias / 365);

  if (anos >= 1) {
    grande = anos;
    unidade = plural(anos, 'ano', 'anos') + (meses ? ` e ${meses} ${plural(meses, 'mês', 'meses')}` : '');
    proximo = (anos + 1) * 12;
    marco = `aos ${anos + 1} anos`;
    fracao = Math.min(1, differenceInDays(hoje, addMonths(nascimento, anos * 12)) / 365);
  }

  return {
    grande,
    unidade,
    dias,
    semanas: Math.floor(dias / 7),
    faltam: differenceInDays(addMonths(nascimento, proximo), hoje),
    marco,
    fracao,
  };
};

// Momento de um registo. Uma hora "no futuro" é quase sempre de ontem registada com a data de hoje.
// Com horaInicio (fim de um sono), uma hora de fim menor que a de início é do dia seguinte.
export const momentoDe = (data, hora, agora = new Date(), horaInicio = null) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '') || !/^\d{2}:\d{2}/.test(hora || '')) return null;
  const quando = new Date(`${data}T${hora.slice(0, 5)}:00`);
  if (Number.isNaN(quando.getTime())) return null;
  if (horaInicio && hora < horaInicio) quando.setDate(quando.getDate() + 1);
  if (quando > agora) quando.setDate(quando.getDate() - 1);
  return quando;
};

export const tempoPartes = (quando, agora = new Date()) => {
  const total = Math.max(0, Math.floor((agora - quando) / 60000));
  if (total < 60) return [{ v: total, u: 'min' }];
  if (total < 24 * 60) {
    const h = Math.floor(total / 60);
    const min = total % 60;
    return min ? [{ v: h, u: 'h' }, { v: min, u: 'min' }] : [{ v: h, u: 'h' }];
  }
  const dias = Math.floor(total / (24 * 60));
  return [{ v: dias, u: plural(dias, 'dia', 'dias') }];
};

export const diaDoBanho = (data, hora, agora = new Date()) => {
  const quando = momentoDe(data, hora, agora);
  if (!quando) return null;
  const dias = differenceInCalendarDays(agora, quando);
  if (dias <= 0) return 'hoje';
  return dias === 1 ? 'ontem' : `há ${dias} dias`;
};

export const fraldaDesenho = (tipo) => {
  const t = (tipo || '').toLowerCase();
  if (!t.includes('cocó')) return { desenho: 'xixi', legenda: 'Xixi' };
  return { desenho: 'coco', legenda: t.includes('xixi') ? 'Xixi e Cocó' : 'Cocó' };
};

// Altura do leite no desenho do biberão (0 a 1000 ml do dia) e posição da etiqueta.
export const nivelBiberao = (ml) => {
  const t = Math.max(0, Math.min(ml, 1000));
  const leite = Math.round(206 - t * 0.13);
  return { leite, etiqueta: Math.max(96, Math.min(186, leite + 28)) };
};

export const semanasVizinhas = (atual) => {
  const primeira = Math.max(0, atual - 2);
  return [0, 1, 2, 3, 4].map((i) => primeira + i);
};

// Ponto do arco da idade (meia circunferência de raio 150, centro 170,166).
export const pontoDoArco = (fracao) => ({
  x: Math.round((170 - 150 * Math.cos(Math.PI * fracao)) * 10) / 10,
  y: Math.round((166 - 150 * Math.sin(Math.PI * fracao)) * 10) / 10,
});

// Próximos eventos da agenda, do mais perto para o mais longe.
export const proximosEventos = (eventos, agora, limite) => eventos
  .filter((e) => new Date(e.data) > agora)
  .sort((a, b) => new Date(a.data) - new Date(b.data))
  .slice(0, limite);
