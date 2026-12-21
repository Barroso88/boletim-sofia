import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparAlimentos, mudarEstado, ESTADOS, chaveIcone, iconeDoAlimento, ICONES_ALIMENTOS } from '../src/services/alimentos.js';

const lista = [
  { id: 1, nome: 'Cenoura', grupo: 'Cor de laranja', estado: 'a_experimentar' },
  { id: 2, nome: 'Batata', grupo: 'Base', estado: 'tolerante' },
  { id: 3, nome: 'Abóbora', grupo: 'Cor de laranja', estado: 'a_experimentar' },
  { id: 4, nome: 'Chuchu', grupo: 'Base', estado: 'a_experimentar' },
  { id: 5, nome: 'Espargos', grupo: null, estado: 'a_experimentar' },
  { id: 6, nome: 'Courgette', grupo: 'Grupo meu', estado: 'a_experimentar' },
];

test('os grupos conhecidos vêm pela ordem da sopa e os outros depois', () => {
  const grupos = agruparAlimentos(lista).map((g) => g.grupo);
  assert.deepEqual(grupos, ['Base', 'Cor de laranja', 'Grupo meu', '']);
});

test('dentro de cada grupo os alimentos ficam por ordem alfabética', () => {
  const g = agruparAlimentos(lista);
  assert.deepEqual(g[0].itens.map((a) => a.nome), ['Batata', 'Chuchu']);
  assert.deepEqual(g[1].itens.map((a) => a.nome), ['Abóbora', 'Cenoura']);
});

test('alimentos sem grupo ficam num grupo com nome vazio', () => {
  const g = agruparAlimentos(lista);
  assert.equal(g[3].grupo, '');
  assert.equal(g[3].itens[0].nome, 'Espargos');
});

test('lista vazia ou inválida não dá grupos', () => {
  assert.deepEqual(agruparAlimentos([]), []);
  assert.deepEqual(agruparAlimentos(undefined), []);
});

test('ordena com acentos à portuguesa', () => {
  const g = agruparAlimentos([
    { id: 1, nome: 'Zebra', grupo: 'Base' }, { id: 2, nome: 'Água-pé', grupo: 'Base' }, { id: 3, nome: 'Bola', grupo: 'Base' },
  ]);
  assert.deepEqual(g[0].itens.map((a) => a.nome), ['Água-pé', 'Bola', 'Zebra']);
});

test('tolerante e intolerante guardam a data de hoje', () => {
  assert.deepEqual(mudarEstado({ id: 1, estado: 'a_experimentar', data_estado: null }, 'tolerante', '2026-12-12'),
    { id: 1, estado: 'tolerante', data_estado: '2026-12-12' });
  assert.equal(mudarEstado({ id: 1 }, 'intolerante', '2026-12-12').data_estado, '2026-12-12');
});

test('voltar a "a experimentar" apaga a data', () => {
  const a = mudarEstado({ id: 1, estado: 'tolerante', data_estado: '2026-12-01' }, 'a_experimentar', '2026-12-12');
  assert.equal(a.estado, 'a_experimentar');
  assert.equal(a.data_estado, null);
});

test('um estado desconhecido não altera o alimento', () => {
  const antes = { id: 1, estado: 'tolerante', data_estado: '2026-12-01' };
  assert.deepEqual(mudarEstado(antes, 'xpto', '2026-12-12'), antes);
  assert.deepEqual(ESTADOS, ['a_experimentar', 'tolerante', 'intolerante']);
});

test('os grupos da fruta vêm pela ordem de introdução, não alfabética', () => {
  const grupos = agruparAlimentos([
    { id: 1, nome: 'Manga', grupo: 'Outras frutas possíveis' },
    { id: 2, nome: 'Maçã', grupo: 'Primeiras escolhas habituais' },
  ]).map((g) => g.grupo);
  assert.deepEqual(grupos, ['Primeiras escolhas habituais', 'Outras frutas possíveis']);
});

test('chaveIcone ignora acentos, maiúsculas e espaços', () => {
  assert.equal(chaveIcone('Alho-francês'), 'herb');
  assert.equal(chaveIcone('  ABÓBORA '), 'pumpkin');
  assert.equal(chaveIcone('Couve-coração'), 'leafy-green');
});

test('chaveIcone distingue batata de batata-doce', () => {
  assert.equal(chaveIcone('Batata'), 'potato');
  assert.equal(chaveIcone('Batata-doce'), 'sweet-potato');
});

test('chaveIcone devolve null para o que não conhece', () => {
  assert.equal(chaveIcone('Xpto'), null);
  assert.equal(chaveIcone(''), null);
  assert.equal(chaveIcone(null), null);
  assert.equal(chaveIcone(undefined), null);
});

test('chaveIcone conhece as frutas iniciais', () => {
  assert.deepEqual(['Maçã', 'Pera', 'Banana', 'Papaia', 'Manga', 'Abacate'].map(chaveIcone),
    ['red-apple', 'pear', 'banana', 'peach', 'mango', 'avocado']);
});

test('chaveIcone conhece mais frutas e legumes comuns', () => {
  assert.equal(chaveIcone('Ananás'), 'pineapple');
  assert.equal(chaveIcone('Melancia'), 'watermelon');
  assert.equal(chaveIcone('Milho'), 'ear-of-corn');
  assert.equal(chaveIcone('Cogumelos'), 'mushroom');
  assert.equal(chaveIcone('Pimento vermelho'), 'bell-pepper');
});

test('iconeDoAlimento prefere o ícone escolhido e senão usa o do nome', () => {
  assert.equal(iconeDoAlimento({ nome: 'Cenoura' }), 'carrot');
  assert.equal(iconeDoAlimento({ nome: 'Cenoura', icone: 'pineapple' }), 'pineapple');
  assert.equal(iconeDoAlimento({ nome: 'Fruta rara' }), null);
  assert.equal(iconeDoAlimento({ nome: 'Fruta rara', icone: '' }), null);
});

test('ICONES_ALIMENTOS não repete chaves e inclui as do mapa de nomes', () => {
  assert.equal(new Set(ICONES_ALIMENTOS).size, ICONES_ALIMENTOS.length);
  assert.ok(ICONES_ALIMENTOS.includes('carrot'));
  assert.ok(ICONES_ALIMENTOS.includes('pineapple'));
});
