'use client';
import Link from 'next/link';

export default function PublicHome() {
  return (
    <div>
      <h1>Portal público</h1>
      <div className="card">
        <p>Consulta la jornada y la tabla de posiciones sin iniciar sesión.</p>
        <ul>
          <li><Link href="/public/matches">Jornada / Rol de juegos</Link></li>
          <li><Link href="/public/standings">Tabla de posiciones</Link></li>
        </ul>
      </div>
    </div>
  );
}
