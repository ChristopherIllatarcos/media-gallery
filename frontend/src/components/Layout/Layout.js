import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Gallery from '../gallery/Gallery';
import CategoryManager from '../gallery/CategoryManager';
import UploadMedia from '../gallery/UploadMedia';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showSubmenu, setShowSubmenu] = useState(null);
  const [currentView, setCurrentView] = useState('home');
  const [currentFilter, setCurrentFilter] = useState({ type: 'all', category: null, color: null });
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  // Escuchar eventos de navegación desde Home
  useEffect(() => {
    const handleNavigate = (event) => {
      const { view, filter } = event.detail;
      console.log('Evento de navegación recibido:', view, filter);

      if (view === 'upload') {
        setCurrentView('upload');
      } else if (view === 'gallery') {
        setCurrentView('gallery');
        if (filter) {
          setCurrentFilter({ type: filter.type || 'image', color: filter.color || null });
        } else {
          setCurrentFilter({ type: 'image', color: null });
        }
      }
    };

    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, []);

  const handleNavigation = (action, options = {}) => {
    console.log('Navegando a:', action, options);

    if (action === 'home') {
      setCurrentView('home');
    } else if (action === 'images') {
      setCurrentView('gallery');
      setCurrentFilter({ type: 'image', color: options.color || null });
    } else if (action === 'videos') {
      setCurrentView('gallery');
      setCurrentFilter({ type: 'video', color: null });
    } else if (action === 'upload') {
      setCurrentView('upload');
    } else if (action === 'dark1' || action === 'dark2' || action === 'blue' || action === 'purple' || action === 'default') {
      const backgrounds = {
        dark1: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        dark2: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        blue: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        purple: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        default: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
      };
      document.body.style.background = backgrounds[action];
    }
  };

  const renderContent = () => {
    console.log('Renderizando vista:', currentView);

    if (currentView === 'home') {
      return children;
    } else if (currentView === 'gallery') {
      return (
        <>
          <CategoryManager onCategoryChange={(catId) => setSelectedCategoryId(catId)} />
          <Gallery type={currentFilter.type} categoryId={selectedCategoryId} color={currentFilter.color} />
        </>
      );
    } else if (currentView === 'upload') {
      return <UploadMedia onUpload={() => {
        if (currentFilter.type) {
          // Forzar recarga
        }
      }} />;
    }
    return children;
  };

  return (
    <div className="layout">
      <nav className="navbar-horizontal">
        <div className="nav-container">
          <div className="nav-logo">
            <h2>📷 MediaGallery</h2>
            <p>My hidden side</p>
          </div>
          <ul className="nav-menu">
            <li className="nav-item">
              <button className="nav-link" onClick={() => handleNavigation('home')}>
                Inicio
              </button>
            </li>

            <li
              className="nav-item"
              onMouseEnter={() => setShowSubmenu('images')}
              onMouseLeave={() => setShowSubmenu(null)}
            >
              <button className="nav-link" onClick={() => handleNavigation('images')}>
                Imágenes
              </button>
              {showSubmenu === 'images' && (
                <ul className="dropdown-menu">
                  <li><button className="dropdown-item" onClick={() => handleNavigation('images', {})}>Todas las imágenes</button></li>
                  <li><button className="dropdown-item" onClick={() => handleNavigation('images', { color: 'red' })}>Rojo</button></li>
                  <li><button className="dropdown-item" onClick={() => handleNavigation('images', { color: 'blue' })}>Azul</button></li>
                  <li><button className="dropdown-item" onClick={() => handleNavigation('images', { color: 'white' })}>Blanco</button></li>
                </ul>
              )}
            </li>

            <li
              className="nav-item"
              onMouseEnter={() => setShowSubmenu('videos')}
              onMouseLeave={() => setShowSubmenu(null)}
            >
              <button className="nav-link" onClick={() => handleNavigation('videos')}>
                Videos
              </button>
              {showSubmenu === 'videos' && (
                <ul className="dropdown-menu">
                  <li><button className="dropdown-item" onClick={() => handleNavigation('videos')}>Todos los videos</button></li>
                </ul>
              )}
            </li>

            <li className="nav-item">
              <button className="nav-link" onClick={() => handleNavigation('upload')}>
                Subir contenido
              </button>
            </li>

            {/* Botón de cambio de tema */}
            <li className="nav-item">
              <button className="nav-link theme-toggle" onClick={toggleTheme}>
                {theme === 'dark' ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
              </button>
            </li>



            <li className="nav-item">
              <button onClick={logout} className="nav-link logout-btn">
                Cerrar Sesión
              </button>
            </li>
          </ul>
          <div className="nav-user">
            <span>👤 {user?.username}</span>
          </div>
        </div>
      </nav>
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
};

export default Layout;