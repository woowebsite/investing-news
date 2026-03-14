import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Newspaper, ListPlus, Activity, LogOut } from 'lucide-react';
import './index.css';
import { AuthProvider, useAuth } from './AuthContext';
import AuthPage from './pages/Auth';
import HomePage from './pages/Home';
import SourcesPage from './pages/Sources';
import WatchListsPage from './pages/WatchLists';

function Navigation() {
  const location = useLocation();
  const { logout, user } = useAuth();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar container">
      <div className="nav-brand">
        <Activity size={28} color="#3b82f6" />
        <span>Investing News</span>
      </div>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${isActive('/')}`}>
          <Newspaper size={18} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-3px' }} />
          Feed
        </Link>
        <Link to="/sources" className={`nav-link ${isActive('/sources')}`}>
          <ListPlus size={18} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-3px' }} />
          Sources
        </Link>
        <Link to="/watchlists" className={`nav-link ${isActive('/watchlists')}`}>
          <Activity size={18} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-3px' }} />
          Watchlists
        </Link>
        <div style={{ width: '1px', height: '20px', background: 'var(--border-color)', margin: '0 0.5rem' }}></div>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{user.username}</span>
        <button onClick={logout} className="btn" style={{ background: 'transparent', color: '#ef4444', padding: '0.5rem' }}>
          <LogOut size={18} />
        </button>
      </div>
    </nav>
  );
}

function MainApp() {
  const { user } = useAuth();

  if (!user) {
    return <AuthPage />;
  }

  return (
    <>
      <Navigation />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="/watchlists" element={<WatchListsPage />} />
        </Routes>
      </main>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <MainApp />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
