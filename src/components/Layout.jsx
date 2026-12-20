import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Baby, Calendar, Utensils, HeartPulse, Settings, ClipboardList, RefreshCw } from 'lucide-react';
import VitaminaModal from './VitaminaModal';
import { isNatalAtivo, getNeve, NATAL_CABECALHO } from '../services/natal';
import { preCarregar } from '../services/paginas';
import NatalBow from './NatalBow';
import NatalSnow from './NatalSnow';
import { getDesenhoInicio } from '../services/desenho';
import { carregarFonteCabecalho } from '../services/fontes';
import './Layout.css';

const Layout = ({ children }) => {
  const location = useLocation();
  const [headerPattern, setHeaderPattern] = useState('/cabecalho.jpg');
  const [headerFont, setHeaderFont] = useState("'Sweet Cucumber Mocktail', cursive");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [natal, setNatal] = useState(isNatalAtivo);
  const [neve, setNeve] = useState(getNeve);

  useEffect(() => {
    const savedPattern = localStorage.getItem('sofia_header_pattern');
    if (savedPattern) {
      setHeaderPattern(savedPattern);
    }
    const savedFont = localStorage.getItem('sofia_header_font');
    if (savedFont) {
      setHeaderFont(savedFont);
      carregarFonteCabecalho(savedFont);
    }
    
    const handlePatternChange = (e) => {
      setHeaderPattern(e.detail);
    };
    
    const handleNatalChange = (e) => {
      setNatal(e.detail);
    };

    const handleNeveChange = (e) => {
      setNeve(e.detail);
    };
    
    const handleFontChange = (e) => {
      setHeaderFont(e.detail);
      carregarFonteCabecalho(e.detail);
    };
    
    // Auto-refresh when app comes to foreground (after being backgrounded on iOS)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // We could force a reload here, but a manual button is safer.
        // We will just leave the manual button for now.
      }
    };
    
    window.addEventListener('headerPatternChanged', handlePatternChange);
    window.addEventListener('headerFontChanged', handleFontChange);
    window.addEventListener('natalModeChanged', handleNatalChange);
    window.addEventListener('natalSnowChanged', handleNeveChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('headerPatternChanged', handlePatternChange);
      window.removeEventListener('headerFontChanged', handleFontChange);
      window.removeEventListener('natalModeChanged', handleNatalChange);
      window.removeEventListener('natalSnowChanged', handleNeveChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // No novo Início o cabeçalho faz parte da própria página (no computador a barra continua, para navegar)
  const inicioNovo = location.pathname === '/' && getDesenhoInicio() === 'novo';

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Avoid window.location.reload() on iOS standalone PWAs to prevent freezing
      if (window.navigator.standalone || /iPad|iPhone|iPod/.test(navigator.userAgent)) {
        window.location.href = window.location.href;
      } else {
        window.location.reload();
      }
    }, 300);
  };

  const navItems = [
    { path: '/', label: 'Início', icon: <Baby size={20} /> },
    { path: '/agenda', label: 'Agenda', icon: <Calendar size={20} /> },
    { path: '/alimentacao', label: 'Alimentação', icon: <Utensils size={20} /> },
    { path: '/saude', label: 'Saúde', icon: <HeartPulse size={20} /> },
    { path: '/leite', label: 'Registos', icon: <ClipboardList size={20} /> },
  ];

  return (
    <div className="layout">
      <VitaminaModal />
      {natal && neve !== 'desligada' && <NatalSnow key={neve} tipo={neve} />}
      <nav
        className={`navbar glass-card theme-neon${natal ? ' navbar-natal' : ''}${inicioNovo ? ' navbar-escondida' : ''}`}
        style={{
          '--header-pattern': `url('${natal ? NATAL_CABECALHO : headerPattern}')`,
          ...(natal ? { '--header-pattern-size': 'cover' } : {})
        }}
      >
        <div className="navbar-left">
          <Link to="/perfil" className="navbar-brand brand-link">
            <div className="avatar-ring theme-neon-avatar">
              <div className="avatar">
                <img src={natal ? '/natal-foto.png' : '/favicon.png?v=4'} alt="Sofia" />
              </div>
            </div>
          </Link>
        </div>

        <div className="navbar-center" style={{ display: 'flex', justifyContent: 'center', flex: 1 }}>
          <Link to="/perfil" className="brand-link" style={{ textDecoration: 'none' }}>
            <span className="brand-title" style={{ 
              fontFamily: headerFont, 
              fontSize: '3.5rem', 
              lineHeight: 1,
              padding: '0.5rem 1rem'
            }}>
              Sofia
            </span>
          </Link>
        </div>
        <div className="navbar-right mobile-only">
          <button 
            className="btn-settings-header btn-refresh" 
            onClick={handleRefresh}
            title="Atualizar"
            style={{ marginRight: '0.5rem' }}
          >
            <RefreshCw size={20} className={isRefreshing ? 'spin-animation' : ''} />
          </button>
          <Link
            to="/definicoes"
            className={`btn-settings-header ${location.pathname === '/definicoes' ? 'active' : ''}`}
            title="Definições"
          >
            <Settings size={20} />
          </Link>
        </div>

        <div className="nav-links desktop-only">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onPointerDown={() => preCarregar(item.path)}
              onMouseEnter={() => preCarregar(item.path)}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
          <Link
            to="/definicoes"
            className={`nav-item ${location.pathname === '/definicoes' ? 'active' : ''}`}
          >
            <Settings size={20} />
            <span>Definições</span>
          </Link>
        </div>
      </nav>
      
      <main className="main-content container animate-fade-in">
        {children}
      </main>

      {/* On mobile, this standalone nav-links sits at the very root of the layout avoiding ALL stacking context traps */}
      <div className={`nav-links mobile-only${natal ? ' nav-links-natal' : ''}`}>
        {natal && <NatalBow />}
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onPointerDown={() => preCarregar(item.path)}
            onMouseEnter={() => preCarregar(item.path)}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Layout;
