import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import NavBar from '@/components/NavBar';

export const metadata = { title: 'Liga Nayarit', description: 'MVP tipo Sportwey' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <NavBar />
          <div className="container">{children}</div>
        </AuthProvider>
      </body>
    </html>
  );
}
