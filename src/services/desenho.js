// Desenho da app: 'novo' (por defeito) ou 'classico' (o anterior), escolhido nas Definições.
// A escolha fica guardada neste dispositivo.
const CHAVE = 'sofia_desenho_inicio';
export const EVENTO_DESENHO = 'desenhoInicioChanged';

export const getDesenhoInicio = () => {
  try {
    return localStorage.getItem(CHAVE) === 'classico' ? 'classico' : 'novo';
  } catch {
    return 'novo';
  }
};

export const setDesenhoInicio = (desenho) => {
  try {
    if (desenho === 'classico') localStorage.setItem(CHAVE, 'classico');
    else localStorage.removeItem(CHAVE);
  } catch {
    // sem acesso ao armazenamento local
  }
  window.dispatchEvent(new CustomEvent(EVENTO_DESENHO, { detail: desenho }));
};

// Cor do cabeçalho do novo desenho.
export const CORES_CABECALHO = [
  { id: 'rosa', nome: 'Rosa', fundo: '#eba7bc', borda: '#c97892' },
  { id: 'azul', nome: 'Azul', fundo: '#bcdcf6', borda: '#86b4da' },
  { id: 'verde', nome: 'Verde', fundo: '#c2e6cf', borda: '#8cc3a0' },
  { id: 'lilas', nome: 'Lilás', fundo: '#d3c6f4', borda: '#a898d8' },
  { id: 'pessego', nome: 'Pêssego', fundo: '#ffd3ae', borda: '#e0a377' },
  { id: 'amarelo', nome: 'Amarelo', fundo: '#ffe69a', borda: '#d9b94f' },
];
const CHAVE_COR = 'sofia_cor_cabecalho';

export const getCorCabecalho = () => {
  try {
    const guardada = localStorage.getItem(CHAVE_COR);
    return CORES_CABECALHO.some((c) => c.id === guardada) ? guardada : 'rosa';
  } catch {
    return 'rosa';
  }
};

export const setCorCabecalho = (cor) => {
  try {
    localStorage.setItem(CHAVE_COR, cor);
  } catch {
    // sem acesso ao armazenamento local
  }
  window.dispatchEvent(new CustomEvent(EVENTO_DESENHO, { detail: cor }));
};
