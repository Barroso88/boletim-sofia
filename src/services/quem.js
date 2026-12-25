// De quem é este telemóvel. Os registos novos feitos nele levam esse nome.
export const PESSOAS = ['Pai', 'Mãe', 'Avô', 'Avó'];
const CHAVE = 'sofia_quem';

export const getQuem = () => {
  try {
    const valor = localStorage.getItem(CHAVE);
    return PESSOAS.includes(valor) ? valor : null;
  } catch {
    return null;
  }
};

export const setQuem = (valor) => {
  try {
    if (PESSOAS.includes(valor)) localStorage.setItem(CHAVE, valor);
    else localStorage.removeItem(CHAVE);
  } catch {
    // sem acesso ao armazenamento local
  }
};

// Registo novo: leva o nome deste telemóvel. Edição: mantém o autor original (ou nenhum),
// a não ser que o registo já traga o nome escolhido no formulário.
export const comAutor = (registo, existentes = []) => {
  const { quem: escolhido, ...resto } = registo;
  const anterior = existentes.find((r) => String(r.id) === String(registo.id));
  const quem = escolhido || (anterior ? anterior.quem : getQuem());
  return quem ? { ...resto, quem } : resto;
};
