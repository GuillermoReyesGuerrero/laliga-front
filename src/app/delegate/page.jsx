'use client';
import RoleGate from '@/components/RoleGate';
import Link from 'next/link';

export default function DelegateDashboard() {
  return (
    <RoleGate allow={['delegate']}>
      <div>
        <h1>Panel Delegado</h1>
        <div className="card">
          <ul>
            <li><Link href="/delegate/teams">Mis Equipos</Link></li>
            <li><Link href="/matches">Jornada</Link></li>
            <li><a href="/delegate/players/new">Registrar jugador</a></li>
          </ul>
        </div>
      </div>
    </RoleGate>
  );
}
