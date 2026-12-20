import { Armchair, GlassWater, CandyOff, Ban, Hand, HeartHandshake, Eye, Clock, Smile, Phone } from 'lucide-react';
import '../pages/Alimentacao.css';
import { useNovo } from './novo/useNovo';
import { Lista, Item } from './novo/Pecas';

// Mensagens a reter (folheto da USF Cruzeiro, 2026)
const INDICACOES = [
  { Icone: Armchair, cor: '#f59e0b', texto: 'O bebé deve alimentar-se sentado, inicialmente à colher e mais tarde estimular a pega dos talheres.' },
  { Icone: GlassWater, cor: '#3b82f6', texto: 'Oferecer água durante o dia. Não oferecer chás e sumos (artificiais/naturais).' },
  { Icone: CandyOff, cor: '#ec4899', texto: 'Sal, açúcar ou mel não são recomendados no 1.º ano de vida.' },
  { Icone: Ban, cor: '#ef4444', texto: 'Evitar a oferta de produtos processados, como bolachas, batatas fritas, enchidos…' },
  { Icone: Hand, cor: '#22c55e', texto: 'Permitir que o bebé possa agarrar os alimentos (aprendizagem das texturas e facilita a alimentação autónoma).' },
  { Icone: HeartHandshake, cor: '#8b5cf6', texto: 'Não use a alimentação como forma de punição ou recompensa.' },
  { Icone: Eye, cor: '#f97316', texto: 'Acompanhamento e supervisão das refeições devido ao risco de engasgamento.' },
  { Icone: Clock, cor: '#14b8a6', texto: 'Introdução tardia dos alimentos aumenta a dificuldade na alimentação, nutrição adequada e pode aumentar o risco de alergia alimentar.' },
  { Icone: Smile, cor: '#06b6d4', texto: 'Recomendada a higiene oral após as refeições: 2x por dia.' },
];

// Separador "Indicações" da página Alimentação
const Indicacoes = () => {
  const novo = useNovo();
  const rodape = (
    <p className="alimento-dica">
      <Phone size={13} style={{ verticalAlign: '-2px' }} /> USF Cruzeiro (ULS Loures-Odivelas) · 210 529 500 · usf.cruzeiro@ulslod.min-saude.pt
      <br />Elaborado por Equipa de Enfermagem e Nutricionista USF Cruzeiro (2026).
    </p>
  );

  if (novo) {
    return (
      <>
        <Lista>
          {INDICACOES.map(({ texto }, i) => <Item key={texto} selo={i + 1} detalhe={texto} />)}
        </Lista>
        {rodape}
      </>
    );
  }

  return (
  <>
    <div className="indicacoes-lista">
      {INDICACOES.map(({ Icone, cor, texto }) => (
        <div key={texto} className="indicacao-card" style={{ '--cor': cor }}>
          <div className="indicacao-icone"><Icone size={22} /></div>
          <p className="indicacao-texto">{texto}</p>
        </div>
      ))}
    </div>
    {rodape}
  </>
  );
};

export default Indicacoes;
