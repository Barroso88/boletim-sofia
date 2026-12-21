import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estaADormir } from '../src/services/sono.js';

const agora = new Date(2026, 11, 21, 3, 0);

test('a dormir: há um sono sem hora de fim começado há pouco', () => {
  assert.equal(estaADormir([{ data: '2026-12-21', hora_inicio: '01:30', hora_fim: '' }], agora), true);
});

test('a dormir: sono começado ontem à noite e ainda aberto', () => {
  assert.equal(estaADormir([{ data: '2026-12-20', hora_inicio: '22:00', hora_fim: '' }], agora), true);
});

test('não está a dormir: sono já terminado', () => {
  assert.equal(estaADormir([{ data: '2026-12-21', hora_inicio: '01:00', hora_fim: '02:00' }], agora), false);
});

test('não está a dormir: registo aberto há mais de 16 horas é esquecimento', () => {
  assert.equal(estaADormir([{ data: '2026-12-19', hora_inicio: '10:00', hora_fim: '' }], agora), false);
});

test('não está a dormir: sem registos ou lista inválida', () => {
  assert.equal(estaADormir([], agora), false);
  assert.equal(estaADormir(null, agora), false);
  assert.equal(estaADormir([{ data: 'x', hora_inicio: 'y', hora_fim: '' }], agora), false);
});
