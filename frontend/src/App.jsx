import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { LogOut, LayoutDashboard, Bike, MessageSquareText } from 'lucide-react';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyRentals from './pages/MyRentals';
import AIChatbot from './components/AIChatbot';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token) {
      setIsAuthenticated(true);
      setUserRole(role);
    } else if (location.pathname !== '/login' && location.pathname !== '/register') {
      navigate('/login');
    }
  }, [location.pathname, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setIsAuthenticated(false);
    setUserRole(null);
    navigate('/login');
  };

  return (
    <div className="app-wrapper">
      {/* Navbar - only show if authenticated */}
      {isAuthenticated && (
        <nav style={{ padding: '20px 0', borderBottom: '1px solid var(--border-color)', marginBottom: '30px' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/')}>
              <span style={{ color: 'var(--primary-color)' }}>AI</span> Rental
            </h2>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <button 
                className="btn btn-outline" 
                onClick={() => navigate('/')}
                style={{ border: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                <Bike size={18} /> Katalog
              </button>

              {userRole === 'ADMIN' ? (
                <button 
                  className="btn btn-outline" 
                  onClick={() => navigate('/dashboard')}
                  style={{ border: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <LayoutDashboard size={18} /> Dashboard
                </button>
              ) : (
                <button 
                  className="btn btn-outline" 
                  onClick={() => navigate('/my-rentals')}
                  style={{ border: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <MessageSquareText size={18} /> Sewa Saya
                </button>
              )}

              <button className="btn btn-outline" onClick={handleLogout} style={{ borderColor: 'var(--danger)', color: 'var(--danger)', marginLeft: '10px' }}>
                <LogOut size={18} /> Logout
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login setAuth={setIsAuthenticated} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Home />} />
          <Route path="/my-rentals" element={<MyRentals />} />
          {userRole === 'ADMIN' && <Route path="/dashboard" element={<Dashboard />} />}
        </Routes>
      </main>

      {/* Floating AI Chatbot */}
      {isAuthenticated && <AIChatbot />}
    </div>
  );
}

export default App;
