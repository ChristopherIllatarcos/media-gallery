import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

//========================================================
// Componente para restablecer la contraseña de un usuario
//========================================================
const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { forgotPassword } = useAuth();

  const handleCheckUser = async (e) => {
    e.preventDefault();
    setStep(2);
  };

  //================================================
  // Función para manejar el envío del formulario
  //================================================
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    try {
      await forgotPassword({ username, security_answer: securityAnswer, new_password: newPassword });
      setSuccess('Contraseña actualizada. Ahora puedes iniciar sesión.');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err) {
      setError('Respuesta de seguridad incorrecta');
    }
  };

  //================================================
  // Render del componente
  //================================================
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Recuperar Contraseña</h2>
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        {step === 1 && (
          <form onSubmit={handleCheckUser}>
            <div className="form-group">
              <label>Usuario</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary">Continuar</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label>Respuesta de seguridad</label>
              <input type="text" value={securityAnswer} onChange={(e) => setSecurityAnswer(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Nueva Contraseña</label>
              <div className="password-wrapper">
                <input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label>Confirmar Nueva Contraseña</label>
              <div className="password-wrapper">
                <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary">Actualizar Contraseña</button>
          </form>
        )}
        
        <div className="auth-links">
          <a href="/login">Volver al inicio de sesión</a>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;