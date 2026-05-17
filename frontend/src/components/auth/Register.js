import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    security_question: '¿Cuál es tu color favorito?',
    security_answer: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Las contraseñas no coinciden',
        background: '#1a1a2e',
        color: '#fff'
      });
      return;
    }
    try {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        security_question: formData.security_question,
        security_answer: formData.security_answer
      });
      Swal.fire({
        icon: 'success',
        title: '¡Registro exitoso!',
        text: 'Ahora puedes iniciar sesión',
        background: '#1a1a2e',
        color: '#fff',
        confirmButtonColor: '#667eea'
      }).then(() => {
        window.location.href = '/login';
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error en el registro. Usuario posiblemente ya existe.',
        background: '#1a1a2e',
        color: '#fff'
      });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Registro</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Usuario</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} required placeholder="Nombre de usuario" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="correo@ejemplo.com" />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <div className="password-wrapper">
              <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} required placeholder="••••••" />
            </div>
          </div>
          <div className="form-group">
            <label>Confirmar Contraseña</label>
            <div className="password-wrapper">
              <input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required placeholder="••••••" />
              <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>Pregunta de seguridad</label>
            <select name="security_question" value={formData.security_question} onChange={handleChange}>
              <option>¿Cuál es tu color favorito?</option>
              <option>¿Nombre de tu primera mascota?</option>
              <option>¿Ciudad donde naciste?</option>
            </select>
          </div>
          <div className="form-group">
            <label>Respuesta de seguridad</label>
            <input type="text" name="security_answer" value={formData.security_answer} onChange={handleChange} required placeholder="Tu respuesta" />
          </div>
          <button type="submit" className="btn-primary">Registrarse</button>
        </form>
        <div className="auth-links">
          <a href="/login">¿Ya tienes cuenta? Inicia sesión</a>
        </div>
      </div>
    </div>
  );
};

export default Register;