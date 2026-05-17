import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './Gallery.css';

const Gallery = ({ type = 'all', categoryId = null, color = null }) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Estado para paginación
    const [pagination, setPagination] = useState({
        current_page: 1,
        total_pages: 1,
        total_items: 0,
        has_next: false,
        has_previous: false
    });
    const [currentPage, setCurrentPage] = useState(1);

    // Debounce para búsqueda (esperar a que el usuario deje de escribir)
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1); // Resetear página al buscar
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        setCurrentPage(1);
    }, [type, categoryId, color]);

    useEffect(() => {
        fetchItems();
    }, [type, categoryId, color, currentPage, debouncedSearch]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            let url = `/api/gallery/items/?page=${currentPage}&page_size=12`;
            if (type !== 'all') url += `&type=${type}`;
            if (categoryId) url += `&category=${categoryId}`;
            if (color) url += `&color=${color}`;
            if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`;

            const response = await axios.get(url);
            setItems(response.data.items);
            setPagination(response.data.pagination);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (id, e) => {
        e.stopPropagation();
        try {
            const response = await axios.post(`/api/gallery/like/${id}/`);
            setItems(items.map(item =>
                item.id === id ? { ...item, likes: response.data.likes } : item
            ));
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        const result = await Swal.fire({
            title: '¿Eliminar?',
            text: 'Esta acción no se puede deshacer',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            background: '#1a1a2e',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await axios.delete(`/api/gallery/delete/${id}/`);
                fetchItems();
                Swal.fire('Eliminado', 'El archivo ha sido eliminado', 'success');
            } catch (error) {
                Swal.fire('Error', 'No se pudo eliminar', 'error');
            }
        }
    };

    const openModal = (item) => {
        setSelectedItem(item);
        setShowModal(true);
    };

    const goToPage = (page) => {
        if (page >= 1 && page <= pagination.total_pages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const clearSearch = () => {
        setSearchTerm('');
        setDebouncedSearch('');
    };

    if (loading) {
        return (
            <div className="gallery-loading">
                <div className="spinner"></div>
                <p>Cargando galería...</p>
            </div>
        );
    }

    return (
        <>
            {/* Barra de búsqueda */}
            <div className="search-container">
                <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Buscar por título..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    {searchTerm && (
                        <button className="search-clear" onClick={clearSearch}>
                            ✕
                        </button>
                    )}
                </div>
                {debouncedSearch && (
                    <div className="search-results-info">
                        Resultados para: <strong>"{debouncedSearch}"</strong> ({pagination.total_items} encontrados)
                    </div>
                )}
            </div>

            {items.length === 0 ? (
                <div className="gallery-empty">
                    <div className="empty-icon">🔍</div>
                    <h3>No se encontraron resultados</h3>
                    <p>No hay {type === 'image' ? 'imágenes' : 'videos'} que coincidan con "{debouncedSearch}"</p>
                    <button onClick={clearSearch} className="clear-search-btn">
                        Limpiar búsqueda
                    </button>
                </div>
            ) : (
                <>
                    <div className="gallery-grid">
                        {items.map((item) => (
                            <div key={item.id} className="gallery-card" onClick={() => openModal(item)}>
                                <div className="card-media">
                                    {item.type === 'image' ? (
                                        <img src={item.file} alt={item.title} loading="lazy" />
                                    ) : (
                                        <video src={item.file} />
                                    )}
                                    <div className="card-overlay">
                                        <div className="overlay-buttons">
                                            <button className="like-btn" onClick={(e) => handleLike(item.id, e)}>
                                                ❤️ {item.likes || 0}
                                            </button>
                                            <button className="delete-btn" onClick={(e) => handleDelete(item.id, e)}>
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h4>{item.title}</h4>
                                    <p>{item.uploaded_by_name} • {new Date(item.uploaded_at).toLocaleDateString()}</p>
                                    {item.color_tag && <span className="color-tag" style={{ backgroundColor: item.color_tag }}></span>}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Paginación */}
                    {pagination.total_pages > 1 && (
                        <div className="pagination">
                            <button
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={!pagination.has_previous}
                                className="pagination-btn"
                            >
                                ◀ Anterior
                            </button>

                            <div className="pagination-info">
                                Página {pagination.current_page} de {pagination.total_pages}
                                <span className="total-items"> ({pagination.total_items} items)</span>
                            </div>

                            <button
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={!pagination.has_next}
                                className="pagination-btn"
                            >
                                Siguiente ▶
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Modal para ver archivo en grande */}
            {showModal && selectedItem && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>

                        {selectedItem.type === 'image' ? (
                            <div className="modal-image-container">
                                <img src={selectedItem.file} alt={selectedItem.title} />
                            </div>
                        ) : (
                            <div className="modal-video-container">
                                <video
                                    src={selectedItem.file}
                                    controls
                                    autoPlay
                                    className="custom-video-player"
                                    controlsList="nodownload"
                                >
                                    Tu navegador no soporta reproducción de video.
                                </video>
                            </div>
                        )}

                        <div className="modal-info">
                            <h3>{selectedItem.title}</h3>
                            <p>{selectedItem.description || 'Sin descripción'}</p>
                            <div className="modal-meta">
                                <span>👤 {selectedItem.uploaded_by_name}</span>
                                <span>❤️ {selectedItem.likes} likes</span>
                                <span>📅 {new Date(selectedItem.uploaded_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Gallery;