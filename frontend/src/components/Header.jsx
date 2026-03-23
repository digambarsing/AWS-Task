import React, { useState } from 'react';
import { LogOut, Settings, Bell, User } from 'lucide-react';

export default function Header({ user }) {
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <header className="bg-secondary border-b border-muted/20 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <h1 className="text-2xl font-bold gradient-text">AWS Billing</h1>
        <nav className="hidden md:flex gap-6 text-foreground/70">
          <a href="#" className="hover:text-primary transition">Dashboard</a>
          <a href="#" className="hover:text-primary transition">Accounts</a>
          <a href="#" className="hover:text-primary transition">Reports</a>
          <a href="#" className="hover:text-primary transition">Settings</a>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-muted hover:text-primary transition">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full"></span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary/10 transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <User size={16} className="text-background" />
            </div>
            <span className="text-sm font-medium">{user?.email?.split('@')[0]}</span>
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-secondary border border-muted/20 rounded-lg shadow-xl z-50">
              <button className="w-full text-left px-4 py-2 hover:bg-primary/10 transition flex items-center gap-2 text-foreground">
                <Settings size={16} /> Settings
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 hover:bg-danger/10 transition flex items-center gap-2 text-danger"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
