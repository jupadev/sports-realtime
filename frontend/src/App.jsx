import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import LiveScoreboard from './components/scoreboard/LiveScoreboard';
import MatchDetail from './components/scoreboard/MatchDetail';
import BroadcastPanel from './components/admin/BroadcastPanel';
import Login from './components/admin/Login';
import { useState } from 'react';
import useTheme from './hooks/useTheme';
import ThemeToggle from './components/ui/ThemeToggle';

function App() {
  const [token, setToken] = useState(localStorage.getItem('authToken'));
  const [theme, setTheme] = useTheme();

  const handleLogin = (newToken) => {
    localStorage.setItem('authToken', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-base-200 flex flex-col">
        {/* Navbar */}
        <div className="navbar bg-base-100 shadow-lg">
          <div className="flex-1">
            <Link to="/" className="btn btn-ghost text-xl">
              🏏 Sports Realtime
            </Link>
          </div>
          <div className="flex-none gap-2">
            <Link to="/" className="btn btn-ghost">
              Live Scores
            </Link>
            <ThemeToggle theme={theme} setTheme={setTheme} />
            {token ? (
              <>
                <Link to="/admin" className="btn btn-ghost">
                  Admin Panel
                </Link>
                <button onClick={handleLogout} className="btn btn-outline btn-error">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Admin Login
              </Link>
            )}
          </div>
        </div>

        {/* Routes */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LiveScoreboard />} />
            <Route path="/match/:matchId" element={<MatchDetail />} />
            <Route
              path="/admin"
              element={token ? <BroadcastPanel token={token} /> : <Login onLogin={handleLogin} />}
            />
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="footer footer-center p-4 bg-base-100 text-base-content mt-8">
          <div>
            <p>Built with React + WebSocket + Supabase + Redis + Arcjet</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
