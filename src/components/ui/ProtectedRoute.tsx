import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/authContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Melindungi route dari akses tanpa login.
 * Jika belum terautentikasi, arahkan ke /login dengan callbackUrl
 * agar setelah login kembali ke halaman yang diminta.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // masih mengecek auth ke server, jangan render apa-apa dulu
  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <Navigate
        to={{
          pathname: '/login',
          search: `?callbackUrl=${encodeURIComponent(location.pathname)}`,
        }}
        replace
      />
    );
  }

  return <>{children}</>;
}
