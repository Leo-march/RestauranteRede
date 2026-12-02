import Link from 'next/link';
import LogoutButton from './LogoutButton';

export default function Nav() {
  return (
    <nav className="nav">
      <Link href="/">Mesas</Link>
      <Link href="/historico">Histórico</Link>
      <LogoutButton />
    </nav>
  );
}
