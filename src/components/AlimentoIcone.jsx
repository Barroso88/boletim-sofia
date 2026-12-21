import { Carrot, Apple } from 'lucide-react';
import { chaveIcone } from '../services/alimentos';

// Todos os ícones coloridos que existem em src/assets/alimentos/ (um alimento sem ficheiro usa o ícone genérico)
const FICHEIROS = import.meta.glob('../assets/alimentos/*.svg', { eager: true, query: '?url', import: 'default' });

const AlimentoIcone = ({ nome, tipo, tamanho = 40, chave: escolhida }) => {
  const chave = escolhida || chaveIcone(nome);
  const url = chave ? FICHEIROS[`../assets/alimentos/${chave}.svg`] : null;
  if (url) return <img src={url} alt="" width={tamanho} height={tamanho} className="alimento-img" />;
  const Generico = tipo === 'fruta' ? Apple : Carrot;
  return <Generico size={Math.round(tamanho * 0.8)} className="alimento-generico" />;
};

export default AlimentoIcone;
