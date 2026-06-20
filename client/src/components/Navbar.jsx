import { NavLink } from 'react-router-dom';
import { CloudSun } from 'lucide-react';

const link = ({ isActive }) =>
  `text-sm font-medium border-b-2 pb-1 transition ${isActive ? 'border-gold text-gold' : 'border-transparent text-mist hover:text-cloud'}`;

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-cloud/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <NavLink to="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <CloudSun className="text-coral" size={22} /> <span className="hidden sm:inline">Skyward</span>
        </NavLink>
        <nav className="flex gap-6">
          <NavLink to="/" end className={link}>Forecast</NavLink>
          <NavLink to="/log" className={link}>Trip Log</NavLink>
          <NavLink to="/about" className={link}>About</NavLink>
        </nav>
      </div>
    </header>
  );
}
