import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './UploadMedia.css';

const UploadMedia = ({ onUpload }) => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [type, setType] = useState('image');
  const [colorTag, setColorTag] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  // Cargar las secciones disponibles
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/gallery/categories/', {
        withCredentials: true
      });
      setCategories(response.data);
    } catch (error) {
      console.error('Error cargando secciones:', error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    
    // Auto-detectar tipo por extensión
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      const isVideo = ['mp4', 'webm', 'ogg', 'mov', 'avi'].includes(ext);
      setType(isVideo ? 'video' : 'image');
      
      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !file) {
      Swal.fire('Error', 'Completa todos los campos', 'error');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);
    formData.append('type', type);
    if (colorTag) formData.append('color_tag', colorTag);
    if (selectedCategory) formData.append('category', selectedCategory);

    try {
      await axios.post('/api/gallery/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      });
      
      Swal.fire({
        icon: 'success',
        title: '¡Subido!',
        text: 'El archivo se ha subido correctamente',
        background: '#1a1a2e',
        color: '#fff',
        confirmButtonColor: '#667eea'
      });
      
      // Limpiar formulario
      setTitle('');
      setFile(null);
      setPreview(null);
      setSelectedCategory('');
      setColorTag('');
      
      if (onUpload) onUpload();
      
    } catch (error) {
      console.error('Error:', error);
      Swal.fire('Error', 'Error al subir el archivo', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <h2>📤 Subir contenido</h2>
        <p className="upload-subtitle">Selecciona una sección y sube tus imágenes o videos</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>📁 Sección</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              required
            >
              <option value="">Selecciona una sección...</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.type === 'image' ? '🖼️' : '🎬'} {cat.name}
                </option>
              ))}
            </select>
            {categories.length === 0 && (
              <p className="hint">⚠️ No hay secciones. Crea una desde "Imágenes" → "+ Nueva sección"</p>
            )}
          </div>

          <div className="form-group">
            <label>📝 Título</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Nombre del archivo"
            />
          </div>

          <div className="form-group">
            <label>🎨 Color (opcional)</label>
            <select value={colorTag} onChange={(e) => setColorTag(e.target.value)}>
              <option value="">Sin color</option>
              <option value="red">🔴 Rojo</option>
              <option value="blue">🔵 Azul</option>
              <option value="white">⚪ Blanco</option>
            </select>
          </div>

          <div className="form-group">
            <label>📎 Archivo</label>
            <div className="file-input-area">
              <input
                type="file"
                onChange={handleFileChange}
                accept="image/*,video/*"
                required
                id="file-input"
              />
              <label htmlFor="file-input" className="file-label">
                {file ? file.name : 'Haz clic o arrastra un archivo'}
              </label>
            </div>
          </div>

          {preview && (
            <div className="preview">
              <label>Vista previa:</label>
              {type === 'image' ? (
                <img src={preview} alt="Preview" />
              ) : (
                <video src={preview} controls />
              )}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={uploading}>
            {uploading ? '📤 Subiendo...' : '🚀 Subir archivo'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadMedia;