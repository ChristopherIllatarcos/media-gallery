import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './CategoryManager.css';

const CategoryManager = ({ onCategoryChange }) => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', type: 'image' });
  const [showForm, setShowForm] = useState(false);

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
      console.error('Error:', error);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) {
      Swal.fire('Error', 'Nombre de categoría requerido', 'error');
      return;
    }

    try {
      const response = await axios.post('/api/gallery/categories/create/', 
        { name: newCategory.name, type: newCategory.type },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      setCategories([...categories, response.data]);
      setNewCategory({ name: '', type: 'image' });
      setShowForm(false);
      Swal.fire('Éxito', `Sección "${newCategory.name}" creada`, 'success');
      if (onCategoryChange) onCategoryChange();
    } catch (error) {
      console.error('Error detallado:', error);
      Swal.fire('Error', error.response?.data?.error || 'No se pudo crear la sección', 'error');
    }
  };

  const handleDeleteCategory = async (id, name) => {
    const result = await Swal.fire({
      title: '¿Eliminar sección?',
      text: `Eliminarás "${name}" y todo su contenido`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      background: '#1a1a2e',
      color: '#fff'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`/api/gallery/categories/delete/${id}/`, {
          withCredentials: true
        });
        setCategories(categories.filter(c => c.id !== id));
        Swal.fire('Eliminada', 'Sección eliminada', 'success');
        if (onCategoryChange) onCategoryChange();
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar', 'error');
      }
    }
  };

  return (
    <div className="category-manager">
      <div className="category-header">
        <h3>📁 Secciones</h3>
        <button className="btn-add" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕' : '+ Nueva sección'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreateCategory} className="category-form">
          <input
            type="text"
            placeholder="Nombre de la sección (ej: Paisajes)"
            value={newCategory.name}
            onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
            required
          />
          <select
            value={newCategory.type}
            onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
          >
            <option value="image">Imágenes</option>
            <option value="video">Videos</option>
          </select>
          <button type="submit">Crear</button>
        </form>
      )}

      <div className="category-list">
        <div 
          className="category-item all-categories"
          onClick={() => onCategoryChange && onCategoryChange(null)}
        >
          <span>📷 Todas</span>
        </div>
        {categories.map(cat => (
          <div 
            key={cat.id} 
            className="category-item"
            onClick={() => onCategoryChange && onCategoryChange(cat.id)}
          >
            <span>{cat.type === 'image' ? '🖼️' : '🎬'} {cat.name}</span>
            <button 
              className="delete-cat-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteCategory(cat.id, cat.name);
              }}
            >
              🗑️
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryManager;