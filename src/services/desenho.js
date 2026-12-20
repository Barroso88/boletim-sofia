// Desenho da página de Início: 'novo' (por defeito) ou 'classico' (o anterior), escolhido nas Definições.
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
