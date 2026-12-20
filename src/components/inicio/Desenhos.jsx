// Desenhos em SVG do novo Início.
import { nivelBiberao } from '../../services/inicio';

const CORPO = 'M27 66H73C73 77 86 81 86 97C86 116 78 122 78 135C78 148 86 155 86 172V187C86 200 78 207 65 207H35C22 207 14 200 14 187V172C14 155 22 148 22 135C22 122 14 116 14 97C14 81 27 77 27 66Z';
const ONDA = 'M-60 0q15 -5 30 0t30 0q15 -5 30 0t30 0q15 -5 30 0t30 0q15 -5 30 0t30 0q15 -5 30 0t30 0V150H-60Z';

// Biberão que enche com o total de leite do dia (0 a 1000 ml).
export const Biberao = ({ ml, cheio }) => {
  const { leite, etiqueta } = nivelBiberao(cheio ? ml : 0);
  return (
    <svg className="biberao" viewBox="0 0 100 214" role="img" aria-label={`Biberão: ${ml} ml hoje`}>
      <defs>
        <linearGradient id="bibLeite" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#efe9e1" /><stop offset=".3" stopColor="#ffffff" /><stop offset=".7" stopColor="#fffdf9" /><stop offset="1" stopColor="#e9e1d6" /></linearGradient>
        <linearGradient id="bibVidro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6f9fcb" stopOpacity=".55" /><stop offset=".3" stopColor="#cfe4f5" stopOpacity=".45" /><stop offset=".75" stopColor="#b9d6ee" stopOpacity=".45" /><stop offset="1" stopColor="#6492bd" stopOpacity=".58" /></linearGradient>
        <linearGradient id="bibTetina" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e9a678" /><stop offset=".35" stopColor="#ffd9bd" /><stop offset="1" stopColor="#e29a6c" /></linearGradient>
        <linearGradient id="bibAro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c9557f" /><stop offset=".3" stopColor="#f8b3ca" /><stop offset=".65" stopColor="#e27a9e" /><stop offset="1" stopColor="#a63c66" /></linearGradient>
        <clipPath id="bibCorpo"><path d={CORPO} /></clipPath>
      </defs>
      <ellipse cx="50" cy="209" rx="34" ry="4" fill="#000" opacity=".13" />
      <path d="M41 39C41 27 39 25 43 20C45 17 43 14 43 10C43 3 57 3 57 10C57 14 55 17 57 20C61 25 59 27 59 39Z" fill="url(#bibTetina)" />
      <path d="M46 10v22" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".55" />
      <rect x="30" y="36" width="40" height="10" rx="5" fill="url(#bibTetina)" />
      <path d={CORPO} fill="url(#bibVidro)" />
      <g clipPath="url(#bibCorpo)">
        <g className="nivel" style={{ translate: `0 ${leite}px` }}>
          <path className="onda o2" d={ONDA} fill="#ddd3c6" />
          <path className="onda" d={ONDA} fill="url(#bibLeite)" transform="translate(0 3)" />
          <g fill="#fff" opacity=".8"><circle cx="34" cy="20" r="2.2" /><circle cx="62" cy="34" r="1.5" /><circle cx="46" cy="52" r="1.8" /></g>
        </g>
      </g>
      <path d="M70 193h8M70 180h8M70 167h8M70 154h8M64 141h14M70 128h8M70 115h8M70 102h8M70 89h8" stroke="#a5788c" strokeWidth="2" strokeLinecap="round" opacity=".55" />
      <path d={CORPO} fill="none" stroke="#fff" strokeWidth="4" opacity=".7" />
      <path d={CORPO} fill="none" stroke="#9c7f92" strokeWidth="1.6" />
      <path d="M24 90C22 108 30 120 30 135S22 165 23 186" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      <g className="etiqueta" style={{ translate: `0 ${etiqueta}px` }}>
        <text className="qt" x="46" y="0">{ml}</text>
        <text className="un" x="46" y="13">ml hoje</text>
      </g>
      <rect x="21" y="44" width="58" height="23" rx="8" fill="url(#bibAro)" />
      <path d="M31 49v13M40 49v13M50 49v13M60 49v13M69 49v13" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".45" />
    </svg>
  );
};

// Biberão pequeno do botão "Mamadeira".
export const MiniBiberao = () => (
  <svg className="mini-bib" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M27.5 16c.3-3-1.5-4-1.5-8a6 6 0 0 1 12 0c0 4-1.8 5-1.5 8Z" fill="#f7c59b" />
    <path d="M32 2a6 6 0 0 1 6 6c0 4-1.8 5-1.5 8H32Z" fill="#eaa977" />
    <path d="M22 20a10 6 0 0 1 20 0Z" fill="#ffd9bd" />
    <path d="M22 25h20c0 5 4 6 4 12-0 4-2.5 5-2.5 8s2.5 4 2.5 9a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8c0-5 2.500-6 2.500-9S18 41 18 37c0-6 4-7 4-12Z" fill="#dcebff" />
    <path d="M19 39c4-2.500 8 2 13 0s9-2 12.500 0c-.8 2-1 4-1 6 0 3 2.500 4 2.500 9a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8c0-5 2.500-6 2.500-9 0-2-.6-4-1.500-6Z" fill="#fff3cf" />
    <path d="M36 25h6c0 5 4 6 4 12 0 4-2.5 5-2.5 8s2.5 4 2.5 9a8 8 0 0 1-8 8h-5c5-1 8-4 8-8 0-5-2.500-6-2.500-9s2.500-4 2.500-8c0-6-5-7-5-12Z" fill="#7fb0f8" opacity=".32" />
    <rect x="19" y="18" width="26" height="9" rx="3.500" fill="#f48fb1" />
    <path d="M36 18h5.500a3.500 3.500 0 0 1 3.500 3.500v2a3.500 3.500 0 0 1-3.500 3.500H36Z" fill="#e2668f" />
    <path d="M24 20v5M28.500 20v5M33 20v5" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" opacity=".6" />
    <path d="M35 33h7M37.500 39h4.500M36 45h6M37.500 51h6M35 56.500h7" stroke="#6f9fe0" strokeWidth="1.800" strokeLinecap="round" fill="none" />
    <path d="M24.500 31c0 4-2 4.500-2 7" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" fill="none" />
    <path d="M23 49v6" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />
  </svg>
);

const RAIOS = [0, 45, 90, 135, 180, 225, 270, 315];

// Sol (semana calma) ou nuvem com chuva (salto de desenvolvimento).
export const Ceu = ({ tempestade }) => (
  <svg className="sol" viewBox="-50 -50 100 100" aria-hidden="true">
    <defs>
      <radialGradient id="solBrilho"><stop offset=".45" stopColor={tempestade ? '#9cc4f5' : '#ffd978'} stopOpacity=".55" /><stop offset="1" stopColor={tempestade ? '#9cc4f5' : '#ffd978'} stopOpacity="0" /></radialGradient>
      <linearGradient id="solRaio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd36a" /><stop offset="1" stopColor="#f29a63" /></linearGradient>
      <radialGradient id="solCorpo" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#fffdf2" /><stop offset=".4" stopColor="#ffe089" /><stop offset=".8" stopColor="#fbb95a" /><stop offset="1" stopColor="#ee9257" /></radialGradient>
      <linearGradient id="nuvem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#a9c4ea" /></linearGradient>
    </defs>
    <circle r="50" fill="url(#solBrilho)" />
    {tempestade ? (
      <g>
        <path d="M-24 8a14 14 0 0 1 2-27 19 19 0 0 1 36-3 15 15 0 0 1 8 30Z" fill="url(#nuvem)" />
        <path d="M-12 17l-5 14M3 17l-5 14M18 17l-5 14" stroke="#5b8fd6" strokeWidth="5" strokeLinecap="round" />
      </g>
    ) : (
      <>
        <g className="raios">
          {RAIOS.map((a) => <rect key={a} x="-3" y="-44" width="6" height="15" rx="3" fill="url(#solRaio)" transform={`rotate(${a})`} />)}
          {RAIOS.map((a) => <rect key={`m${a}`} x="-2.2" y="-38" width="4.4" height="9" rx="2.2" fill="#ffd488" transform={`rotate(${a + 22.5})`} />)}
        </g>
        <circle r="24" fill="url(#solCorpo)" />
        <circle r="23.25" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" />
        <ellipse cx="-8" cy="-11" rx="9" ry="5.5" fill="#fff" opacity=".65" transform="rotate(-32 -8 -11)" />
      </>
    )}
  </svg>
);
