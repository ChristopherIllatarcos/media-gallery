import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import Layout from './components/Layout/Layout';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '50px' }}>Cargando...</div>;
  return user ? children : <Navigate to="/login" />;
};

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ images: 0, videos: 0, total: 0 });
  const [recentItems, setRecentItems] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchRecentItems();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/gallery/items/?page_size=100');
      const items = response.data.items;
      const images = items.filter(i => i.type === 'image').length;
      const videos = items.filter(i => i.type === 'video').length;
      setStats({ images, videos, total: items.length });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchRecentItems = async () => {
    try {
      const response = await axios.get('/api/gallery/items/?page_size=6');
      setRecentItems(response.data.items);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleNavigation = (action, options = {}) => {
    if (action === 'upload') {
      window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'upload' } }));
    } else if (action === 'gallery') {
      window.dispatchEvent(new CustomEvent('navigate', { detail: { view: 'gallery', filter: { type: 'image', color: options.color || null } } }));
    }
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-icon">🎨</div>
        <h1>MediaGallery</h1>
        <p className="hero-subtitle">My hidden side - Image and video gallery</p>
        <p className="hero-description">
          Organiza, comparte y disfruta de tus momentos especiales
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📷</div>
          <div className="stat-number">{stats.images}</div>
          <div className="stat-label">Imágenes</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎬</div>
          <div className="stat-number">{stats.videos}</div>
          <div className="stat-label">Videos</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total archivos</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div className="stat-number" style={{ fontSize: '1.2rem' }}>{user?.username}</div>
          <div className="stat-label">Usuario</div>
        </div>
      </div>

      {recentItems.length > 0 && (
        <div className="recent-section">
          <h2>📸 Últimas subidas</h2>
          <div className="recent-grid">
            {recentItems.map((item) => (
              <div key={item.id} className="recent-card" onClick={() => handleNavigation('gallery')}>
                {item.type === 'image' ? (
                  <img src={item.file} alt={item.title} />
                ) : (
                  <video src={item.file} />
                )}
                <div className="recent-info">
                  <h4>{item.title}</h4>
                  <p>{new Date(item.uploaded_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="actions-section">
        <h2>🚀 Acciones rápidas</h2>
        <div className="actions-grid">
          <div className="action-card" onClick={() => handleNavigation('upload')}>
            <div className="action-icon">📤</div>
            <h3>Subir contenido</h3>
            <p>Agrega nuevas imágenes o videos</p>
          </div>
          <div className="action-card" onClick={() => handleNavigation('gallery')}>
            <div className="action-icon">🖼️</div>
            <h3>Ver galería</h3>
            <p>Explora todo tu contenido</p>
          </div>
          <div className="action-card" onClick={() => handleNavigation('gallery', { color: 'red' })}>
            <div className="action-icon">🔴</div>
            <h3>Filtro rojo</h3>
            <p>Imágenes con tonos rojos</p>
          </div>
          <div className="action-card" onClick={() => handleNavigation('gallery', { color: 'blue' })}>
            <div className="action-icon">🔵</div>
            <h3>Filtro azul</h3>
            <p>Imágenes con tonos azules</p>
          </div>
        </div>
      </div>

      <div className="tips-section">
        <h2>💡 Tips</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <span className="tip-icon">📁</span>
            <p>Crea secciones para organizar tu contenido</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">🔍</span>
            <p>Usa la búsqueda para encontrar archivos rápido</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">🎨</span>
            <p>Cambia el fondo desde el menú</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">❤️</span>
            <p>Dale like a tus fotos favoritas</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/" element={
              <PrivateRoute>
                <Layout>
                  <Home />
                </Layout>
              </PrivateRoute>
            } />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;