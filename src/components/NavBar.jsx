'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { usePathname, useRouter } from 'next/navigation';

export default function NavBar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav style={{ borderBottom: '1px solid #eee', padding: 12 }}>
      <div className="container row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ gap: 16 }}>
          <Link href="/public">Público</Link>
          <Link href="/matches">Jornada</Link>
          {user?.role === 'admin' && <Link href="/admin">Admin</Link>}
          {user?.role === 'delegate' && <Link href="/delegate">Delegado</Link>}
        </div>
        <div className="row" style={{ gap: 12 }}>
          {user ? (
            <>
              <span>{user.username} ({user.role})</span>
              <button className="btn" onClick={handleLogout}>Salir</button>
            </>
          ) : pathname !== '/login' ? (
            <Link href="/login">Entrar</Link>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
