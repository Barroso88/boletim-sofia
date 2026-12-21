// Ícones dos marcos: o emoji guardado na base de dados é mostrado com a ilustração colorida correspondente.
// (Ilustrações Noto Emoji, da Google, licença Apache 2.0.)
const FICHEIROS = import.meta.glob('../../assets/marcos/*.svg', { eager: true, query: '?url', import: 'default' });

const NOMES = {
  '👶': 'baby', '🌟': 'glowing-star', '👣': 'footprints', '🗣': 'speaking-head', '🦷': 'tooth', '🍼': 'baby-bottle',
  '🧸': 'teddy-bear', '🎉': 'party-popper', '✈': 'airplane', '❤': 'red-heart', '🎂': 'birthday-cake', '🏥': 'hospital',
  '💉': 'syringe', '🌈': 'rainbow', '🐣': 'hatching-chick', '👏': 'clapping-hands', '😊': 'smiling-face-with-smiling-eyes',
  '😂': 'face-with-tears-of-joy', '🥰': 'smiling-face-with-hearts', '🤱': 'breast-feeding', '👪': 'family',
  '👵': 'old-woman', '👴': 'old-man', '🚼': 'baby-symbol', '🛁': 'bathtub', '🥄': 'spoon', '🍎': 'red-apple',
  '🥕': 'carrot', '🍌': 'banana', '🥣': 'bowl-with-spoon', '💤': 'zzz', '🌙': 'crescent-moon', '☀': 'sun',
  '🏠': 'house', '🚗': 'automobile', '🚶': 'person-walking', '🧍': 'person-standing', '🪑': 'chair',
  '🤸': 'person-cartwheeling', '🪀': 'yo-yo', '🎈': 'balloon', '🎁': 'wrapped-gift', '🎄': 'christmas-tree',
  '🎃': 'jack-o-lantern', '🐰': 'rabbit-face', '🐻': 'bear', '🦋': 'butterfly', '🌸': 'cherry-blossom',
  '🌊': 'water-wave', '🏖': 'beach-with-umbrella', '🎵': 'musical-note', '📖': 'open-book', '📸': 'camera',
  '🧦': 'socks', '👗': 'dress', '🩺': 'stethoscope', '⭐': 'star', '🏆': 'trophy', '💐': 'bouquet', '🕯': 'candle',
  '🧠': 'brain', '🌧': 'cloud-with-rain', '🌅': 'sunrise', '🍪': 'cookie', '🍽': 'fork-and-knife-with-plate', '🍲': 'pot-of-food', '🎅': 'santa-claus', '⛄': 'snowman', '🤶': 'mrs-claus', '❄': 'snowflake', '🦌': 'deer',
};

const semVariante = (e) => String(e || '').replace(/\uFE0F/g, '');

const MarcoIcone = ({ icone, tamanho = 36 }) => {
  const nome = NOMES[semVariante(icone)];
  const url = nome ? FICHEIROS[`../../assets/marcos/${nome}.svg`] : null;
  if (!url) return <span style={{ fontSize: tamanho * 0.85 }}>{icone}</span>;
  return <img src={url} alt="" width={tamanho} height={tamanho} style={{ display: 'block' }} />;
};

export default MarcoIcone;
