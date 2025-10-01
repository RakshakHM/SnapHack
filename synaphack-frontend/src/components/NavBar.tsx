import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function NavBar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="border-b bg-white">
      <div className="container py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold">SynapHack</Link>
        <nav className="flex items-center gap-4">
          <Link className="hover:underline" to="/">Events</Link>
          {user?.role === 'ADMIN' && (
            <Link className="hover:underline" to="/admin">Admin</Link>
          )}
          {!token ? (
            <>
              <Link className="hover:underline" to="/login">Login</Link>
              <Link className="hover:underline" to="/register">Register</Link>
            </>
          ) : (
            <button className="text-sm text-red-600" onClick={() => { logout(); navigate('/'); }}>Logout</button>
          )}
        </nav>
      </div>
    </header>
  );
}
