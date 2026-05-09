import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Login({ setAuth }) {
  const [loginType, setLoginType] = useState('user'); // 'user' or 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleTypeChange = (type) => {
    setLoginType(type);
    if (type === 'admin') {
      setEmail('admin@rental.com');
      setPassword('');
    } else {
      setEmail('');
      setPassword('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
       const res = await api.post('/auth/login', { email, password });
       localStorage.setItem('token', res.data.token);
       localStorage.setItem('role', res.data.role);
       setAuth(true);
       navigate('/');
    } catch (err) {
      setError('Login gagal. Periksa kembali email dan password Anda.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px', paddingTop: '10px' }}>
        <div style={{ display: 'flex', marginBottom: '25px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '5px' }}>
          <button 
            onClick={() => handleTypeChange('user')}
            style={{ 
              flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer',
              backgroundColor: loginType === 'user' ? 'var(--primary-color)' : 'transparent',
              color: 'white', fontWeight: 'bold', transition: '0.3s'
            }}
          >
            User Login
          </button>
          <button 
            onClick={() => handleTypeChange('admin')}
            style={{ 
              flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer',
              backgroundColor: loginType === 'admin' ? '#ef4444' : 'transparent',
              color: 'white', fontWeight: 'bold', transition: '0.3s'
            }}
          >
            Admin Login
          </button>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>
          {loginType === 'admin' ? 'Admin Portal' : 'Masuk ke AI Rental'}
        </h2>
        
        {error && <div className="badge badge-danger" style={{ display: 'block', marginBottom: '16px', textAlign: 'center', padding: '8px' }}>{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email {loginType === 'admin' && '(Admin)'}</label>
            <input 
              type="email" 
              className="form-control" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              placeholder={loginType === 'admin' ? 'admin@rental.com' : 'nama@email.com'}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
            />
          </div>
          <button 
            type="submit" 
            className="btn" 
            style={{ 
              width: '100%', marginTop: '10px', padding: '12px',
              backgroundColor: loginType === 'admin' ? '#ef4444' : 'var(--primary-color)',
              color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'
            }}
          >
            Masuk Sebagai {loginType === 'admin' ? 'Admin' : 'User'}
          </button>
        </form>
        
        {loginType === 'user' && (
          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            Belum punya akun? <Link to="/register" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>Daftar di sini</Link>
          </p>
        )}
      </div>
    </div>
  );
}
