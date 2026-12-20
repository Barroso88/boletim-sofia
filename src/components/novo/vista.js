// Traz para o ecrã o formulário que acabou de abrir (usar como ref).
export const trazerParaVista = (el) => {
  el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
};
