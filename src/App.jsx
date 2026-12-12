import { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Pagina from './components/Pagina';
import ErroPagina from './components/ErroPagina';
import { aplicarTema } from './services/natal';
import { ORDEM_PREPARACAO, preCarregar, recarregarSeFicheiroEmFalta } from './services/paginas';

// "Marcos" vive agora dentro de Registos; os favoritos antigos de /marcos continuam a funcionar
function MarcosParaRegistos() {
  sessionStorage.setItem('leite_active_tab', 'marcos');
  return <Navigate to="/leite" replace />;
}

// Peso, Altura e Vacinas vivem agora dentro de Saúde; os favoritos antigos continuam a funcionar
function ParaSaude({ separador }) {
  sessionStorage.setItem('saude_active_tab', separador);
  return <Navigate to="/saude" replace />;
}

// Documentos vive agora dentro do Perfil; os favoritos antigos de /documentos continuam a funcionar
function DocumentosParaPerfil() {
  sessionStorage.setItem('perfil_active_tab', 'documentos');
  return <Navigate to="/perfil" replace />;
}

// As rotas ficam dentro do router para o aviso de erro se limpar sozinho ao mudar de separador.
function Rotas() {
  const { pathname } = useLocation();
  return (
    <ErroPagina chave={pathname}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/agenda" element={<Pagina caminho="/agenda" />} />
          <Route path="/alimentacao" element={<Pagina caminho="/alimentacao" />} />
          <Route path="/marcos" element={<MarcosParaRegistos />} />
          <Route path="/documentos" element={<DocumentosParaPerfil />} />
          <Route path="/saude" element={<Pagina caminho="/saude" />} />
          <Route path="/peso" element={<ParaSaude separador="peso" />} />
          <Route path="/vacinas" element={<ParaSaude separador="vacinas" />} />
          <Route path="/leite" element={<Pagina caminho="/leite" />} />
          <Route path="/definicoes" element={<Pagina caminho="/definicoes" />} />
          <Route path="/perfil" element={<Pagina caminho="/perfil" />} />
        </Routes>
      </Suspense>
    </ErroPagina>
  );
}

function App() {
  useEffect(() => {
    aplicarTema();
  }, []);

  // Depois de uma atualização, ficheiros antigos deixam de existir: recarrega uma vez para apanhar a versão nova
  useEffect(() => {
    const aoFalharFicheiro = () => recarregarSeFicheiroEmFalta();
    window.addEventListener('vite:preloadError', aoFalharFicheiro);
    return () => window.removeEventListener('vite:preloadError', aoFalharFicheiro);
  }, []);

  // Com a app parada, vai buscando as outras páginas, para abrirem logo ao tocar no separador
  useEffect(() => {
    let cancelado = false;
    let id;
    const preparar = (indice = 0) => {
      if (cancelado || indice >= ORDEM_PREPARACAO.length) return;
      preCarregar(ORDEM_PREPARACAO[indice]);
      id = window.setTimeout(() => preparar(indice + 1), 150);
    };
    id = window.setTimeout(() => preparar(0), 800);
    return () => {
      cancelado = true;
      window.clearTimeout(id);
    };
  }, []);

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Layout>
        <Rotas />
      </Layout>
    </BrowserRouter>
  );
}

export default App;
