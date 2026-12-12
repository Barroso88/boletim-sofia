import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proximaRefeicao, ordenarPlano, agoraEmLisboa, semHoraValida } from '../src/services/alimentacao.js';

const plano = [
  { id: 3, hora: '16:00', nome: 'Lanche' },
  { id: 1, hora: '08:00', nome: 'Pequeno-almoço' },
  { id: 2, hora: '12:30', nome: 'Almoço' },
];

test('devolve a refeição seguinte no próprio dia', () => {
  const r = proximaRefeicao(plano, new Date('2026-12-12T12:00:00'));
  assert.equal(r.refeicao.nome, 'Almoço');
  assert.equal(r.amanha, false);
});

test('depois da última refeição devolve a primeira de amanhã', () => {
  const r = proximaRefeicao(plano, new Date('2026-12-12T22:00:00'));
  assert.equal(r.refeicao.nome, 'Pequeno-almoço');
  assert.equal(r.amanha, true);
});

test('à hora exata da refeição devolve a seguinte', () => {
  const r = proximaRefeicao(plano, new Date('2026-12-12T12:30:00'));
  assert.equal(r.refeicao.nome, 'Lanche');
});

test('um minuto depois da meia-noite devolve a primeira refeição de hoje', () => {
  const r = proximaRefeicao(plano, new Date('2026-12-13T00:01:00'));
  assert.equal(r.refeicao.nome, 'Pequeno-almoço');
  assert.equal(r.amanha, false);
});

test('plano vazio devolve null', () => {
  assert.equal(proximaRefeicao([], new Date('2026-12-12T12:00:00')), null);
  assert.equal(proximaRefeicao(undefined, new Date('2026-12-12T12:00:00')), null);
});

test('horas inválidas são ignoradas', () => {
  const r = proximaRefeicao([{ id: 1, hora: 'abc', nome: 'X' }, ...plano], new Date('2026-12-12T12:00:00'));
  assert.equal(r.refeicao.nome, 'Almoço');
  assert.equal(proximaRefeicao([{ id: 1, hora: 'abc', nome: 'X' }], new Date('2026-12-12T12:00:00')), null);
});

test('duas refeições à mesma hora não rebentam', () => {
  const dupla = [{ id: 1, hora: '12:30', nome: 'A' }, { id: 2, hora: '12:30', nome: 'B' }];
  const r = proximaRefeicao(dupla, new Date('2026-12-12T12:00:00'));
  assert.equal(r.refeicao.hora, '12:30');
  assert.equal(ordenarPlano(dupla).length, 2);
});

test('ordenarPlano ordena por hora', () => {
  assert.deepEqual(ordenarPlano(plano).map((r) => r.id), [1, 2, 3]);
});

test('agoraEmLisboa devolve uma data válida', () => {
  assert.ok(!Number.isNaN(agoraEmLisboa().getTime()));
});

test('agoraEmLisboa dá a hora de Lisboa no verão e no inverno', () => {
  assert.equal(agoraEmLisboa(new Date('2026-07-01T12:00:00Z')).getHours(), 13);
  assert.equal(agoraEmLisboa(new Date('2026-12-01T12:00:00Z')).getHours(), 12);
  assert.equal(agoraEmLisboa(new Date('2026-12-01T23:30:00Z')).getMinutes(), 30);
});

test('semHoraValida devolve as refeições que o plano não consegue ordenar', () => {
  const lixo = [{ id: 9, hora: 'abc' }, { id: 8, hora: null }, { id: 7, hora: '8:30' }];
  assert.deepEqual(semHoraValida([...plano, ...lixo]).map((r) => r.id), [9, 8, 7]);
  assert.deepEqual(semHoraValida(undefined), []);
});

test('periodoDoDia classifica a hora da refeição', async () => {
  const { periodoDoDia } = await import('../src/services/alimentacao.js');
  assert.deepEqual(['07:30', '10:30', '12:30', '16:00', '18:00', '19:30', '21:00', '', 'xx'].map(periodoDoDia),
    ['manha', 'meiaManha', 'almoco', 'lanche', 'jantar', 'noite', 'noite', 'outro', 'outro']);
});
