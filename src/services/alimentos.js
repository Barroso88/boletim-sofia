// Legumes e fruta que a Sofia pode comer: { id, tipo ('legume'|'fruta'), nome, grupo, estado, data_estado, notas }
export const ESTADOS = ['a_experimentar', 'tolerante', 'intolerante'];

export const ROTULOS_ESTADO = {
  a_experimentar: 'A experimentar',
  tolerante: 'Tolerante',
  intolerante: 'Intolerante',
};

// Os grupos da sopa, pela ordem em que se escolhe 1 de cada
export const GRUPOS_LEGUMES = ['Base', 'Cor de laranja', 'Família da cebola / aromáticos', 'Folha ou verde'];

// Os grupos da fruta, pela ordem em que se oferece
export const GRUPOS_FRUTA = ['Primeiras escolhas habituais', 'Outras frutas possíveis'];

const GRUPOS_CONHECIDOS = [...GRUPOS_LEGUMES, ...GRUPOS_FRUTA];

const porNome = (a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt');

// Agrupa por grupo: os conhecidos primeiro (pela ordem acima), depois os outros por nome e, no fim, os sem grupo ('').
export const agruparAlimentos = (alimentos) => {
  const mapa = new Map();
  (Array.isArray(alimentos) ? alimentos : []).forEach((a) => {
    const grupo = a.grupo || '';
    if (!mapa.has(grupo)) mapa.set(grupo, []);
    mapa.get(grupo).push(a);
  });
  const peso = (g) => {
    const i = GRUPOS_CONHECIDOS.indexOf(g);
    if (i >= 0) return [0, i, ''];
    return g === '' ? [2, 0, ''] : [1, 0, g];
  };
  return [...mapa.keys()]
    .sort((x, y) => {
      const [a1, a2, a3] = peso(x);
      const [b1, b2, b3] = peso(y);
      return a1 - b1 || a2 - b2 || a3.localeCompare(b3, 'pt');
    })
    .map((grupo) => ({ grupo, itens: mapa.get(grupo).sort(porNome) }));
};

// Muda o estado; tolerante/intolerante guardam a data de hoje, "a experimentar" apaga-a.
export const mudarEstado = (alimento, estado, hoje) => {
  if (!ESTADOS.includes(estado)) return alimento;
  return { ...alimento, estado, data_estado: estado === 'a_experimentar' ? null : hoje };
};

// Ícone de cada alimento: nome (sem acentos, minúsculas) → ficheiro em src/assets/alimentos/<chave>.svg.
// Os nomes sem ficheiro (ainda) caem no ícone genérico.
const ICONES = {
  cenoura: 'carrot', batata: 'potato', 'batata-doce': 'sweet-potato',
  chuchu: 'cucumber', curgete: 'cucumber', courgette: 'cucumber', pepino: 'cucumber',
  beringela: 'eggplant', 'couve-flor': 'broccoli', brocolos: 'broccoli', abobora: 'pumpkin',
  cebola: 'onion', alho: 'garlic', 'alho-frances': 'herb',
  alface: 'leafy-green', 'couve-coracao': 'leafy-green', couve: 'leafy-green', espinafres: 'leafy-green',
  'feijao-verde': 'pea-pod', ervilhas: 'pea-pod', tomate: 'tomato',
  maca: 'red-apple', pera: 'pear', banana: 'banana', papaia: 'peach', manga: 'mango', abacate: 'avocado',
  laranja: 'tangerine', clementina: 'tangerine', nectarina: 'peach', pessego: 'peach',
  ananas: 'pineapple', cereja: 'cherries', cerejas: 'cherries', melancia: 'watermelon', limao: 'lemon', mirtilo: 'blueberries', mirtilos: 'blueberries',
  coco: 'coconut', milho: 'ear-of-corn', pimento: 'bell-pepper', 'pimento vermelho': 'bell-pepper', 'pimento verde': 'bell-pepper', 'pimento amarelo': 'bell-pepper',
  cogumelo: 'mushroom', cogumelos: 'mushroom', azeitona: 'olive', castanha: 'chestnut', feijao: 'beans', 'feijao preto': 'beans', 'feijao frade': 'beans',
  'maca verde': 'green-apple', amendoim: 'peanuts', piri: 'hot-pepper', malagueta: 'hot-pepper', tangerina: 'tangerine', kiwi: 'kiwi-fruit', morango: 'strawberry', melao: 'melon', uva: 'grapes',
};

const semAcentos = (texto) => String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const chaveIcone = (nome) => ICONES[semAcentos(nome)] || null;

// Todas as chaves de ícone disponíveis (ficheiros de src/assets/alimentos), sem repetições
export const ICONES_ALIMENTOS = [...new Set([...Object.values(ICONES), 'pineapple', 'cherries', 'watermelon', 'lemon', 'blueberries', 'coconut', 'ear-of-corn', 'bell-pepper', 'mushroom', 'hot-pepper', 'olive', 'chestnut', 'beans', 'green-apple', 'peanuts'])];

// O ícone escolhido à mão tem prioridade; senão, o do nome; senão, nenhum (ícone genérico)
export const iconeDoAlimento = (alimento) => (alimento && alimento.icone) || chaveIcone(alimento && alimento.nome);
