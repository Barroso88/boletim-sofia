import { useSyncExternalStore } from 'react';
import { getDesenhoInicio, EVENTO_DESENHO } from '../../services/desenho';

const ouvir = (aoMudar) => {
  window.addEventListener(EVENTO_DESENHO, aoMudar);
  return () => window.removeEventListener(EVENTO_DESENHO, aoMudar);
};

// Verdadeiro quando está escolhido o novo desenho (as páginas montam-se como na maquete).
export const useNovo = () => useSyncExternalStore(ouvir, getDesenhoInicio) === 'novo';
