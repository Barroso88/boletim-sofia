import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idadeDaSofia, tempoPartes, diaDoBanho, fraldaDesenho, nivelBiberao, semanasVizinhas, pontoDoArco, momentoDe, proximosEventos } from '../src/services/inicio.js';
import { getCorCabecalho, setCorCabecalho } from '../src/services/desenho.js';

const nascimento = new Date(2026, 6, 13);

test('idade: meses, dias, semanas e o que falta para o próximo mês', () => {
  const i = idadeDaSofia(nascimento, new Date(2026, 11, 20, 15, 0));
  assert.equal(i.grande, 5);
  assert.equal(i.unidade, 'meses e 7 dias');
  assert.equal(i.dias, 160);
  assert.equal(i.semanas, 22);
  assert.equal(i.faltam, 24);
  assert.equal(i.marco, 'aos 6 meses');
});

test('idade: singulares, mês certo e depois de um ano', () => {
  assert.equal(idadeDaSofia(nascimento, new Date(2026, 7, 14)).unidade, 'mês e 1 dia');
  assert.equal(idadeDaSofia(nascimento, new Date(2027, 0, 13)).unidade, 'meses');
  const umAno = idadeDaSofia(nascimento, new Date(2027, 8, 13));
  assert.equal(umAno.grande, 1);
  assert.equal(umAno.unidade, 'ano e 2 meses');
});

test('tempo desde um registo, em partes', () => {
  const agora = new Date('2026-12-20T14:40:00');
  assert.deepEqual(tempoPartes(momentoDe('2026-12-20', '13:55', agora), agora), [{ v: 45, u: 'min' }]);
  assert.deepEqual(tempoPartes(momentoDe('2026-12-20', '13:20', agora), agora), [{ v: 1, u: 'h' }, { v: 20, u: 'min' }]);
  assert.deepEqual(tempoPartes(momentoDe('2026-12-20', '12:40', agora), agora), [{ v: 2, u: 'h' }]);
  assert.deepEqual(tempoPartes(momentoDe('2026-12-18', '10:00', agora), agora), [{ v: 2, u: 'dias' }]);
});

test('hora no futuro conta como ontem; fim de sono depois da meia-noite é no dia seguinte', () => {
  const agora = new Date('2026-12-20T02:00:00');
  assert.deepEqual(tempoPartes(momentoDe('2026-12-20', '23:00', agora), agora), [{ v: 3, u: 'h' }]);
  assert.deepEqual(tempoPartes(momentoDe('2026-12-19', '01:00', agora, '23:30'), agora), [{ v: 1, u: 'h' }]);
  assert.equal(momentoDe('', '10:00', agora), null);
});

test('banho: hoje, ontem ou há N dias', () => {
  const agora = new Date('2026-12-20T14:40:00');
  assert.equal(diaDoBanho('2026-12-20', '09:00', agora), 'hoje');
  assert.equal(diaDoBanho('2026-12-19', '19:40', agora), 'ontem');
  assert.equal(diaDoBanho('2026-12-17', '19:40', agora), 'há 3 dias');
});

test('fralda: com os dois aparece o desenho do cocó', () => {
  assert.deepEqual(fraldaDesenho('Xixi'), { desenho: 'xixi', legenda: 'Xixi' });
  assert.deepEqual(fraldaDesenho('Cocó'), { desenho: 'coco', legenda: 'Cocó' });
  assert.deepEqual(fraldaDesenho('Xixi e Cocó'), { desenho: 'coco', legenda: 'Xixi e Cocó' });
});

test('biberão: enche de 0 a 1000 ml e a etiqueta não sai do corpo', () => {
  assert.deepEqual(nivelBiberao(0), { leite: 206, etiqueta: 186 });
  assert.deepEqual(nivelBiberao(1500), { leite: 76, etiqueta: 104 });
});

test('cinco semanas à volta da atual e ponto do arco', () => {
  assert.deepEqual(semanasVizinhas(23), [21, 22, 23, 24, 25]);
  assert.deepEqual(semanasVizinhas(0), [0, 1, 2, 3, 4]);
  assert.deepEqual(pontoDoArco(0.5), { x: 170, y: 16 });
});

test('agenda "A seguir": só os futuros, por ordem, até ao limite', () => {
  const agora = new Date('2026-12-20T12:00');
  const eventos = [
    { id: 1, data: '2026-12-28T09:15' },
    { id: 2, data: '2026-12-01T10:00' },
    { id: 3, data: '2026-12-22T10:30' },
    { id: 4, data: '2027-01-05T10:00' },
  ];
  assert.deepEqual(proximosEventos(eventos, agora, 2).map((e) => e.id), [3, 1]);
  assert.deepEqual(proximosEventos([], agora, 2), []);
});

test('cor do cabeçalho: rosa por defeito e só aceita as cores da lista', () => {
  const guardado = new Map();
  globalThis.localStorage = { getItem: (k) => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v), removeItem: (k) => guardado.delete(k) };
  globalThis.window = { dispatchEvent() {} };
  assert.equal(getCorCabecalho(), 'rosa');
  setCorCabecalho('azul');
  assert.equal(getCorCabecalho(), 'azul');
  guardado.set('sofia_cor_cabecalho', 'qualquer');
  assert.equal(getCorCabecalho(), 'rosa');
  delete globalThis.localStorage;
  delete globalThis.window;
});
