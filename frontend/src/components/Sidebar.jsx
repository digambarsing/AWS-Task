import React from 'react';
import { BarChart3, Settings, Database, TrendingUp, Menu, X } from 'lucide-react';

export default function Sidebar({ open, onToggle }) {
  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', href: '#' },
    { icon: TrendingUp, label: 'Cost Analysis', href: '#' },
    { icon: Database, label: 'Accounts', href: '#' },
    { icon: Settings, label: 'Settings', href: '#' },
  ];

  return (
    <>
      <button
        onClick={onToggle}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-primary text-background rounded-lg"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-20"
          onClick={onToggle}
        ></div>
      )}

      <aside
        className={`${
          open ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 fixed md:relative w-64 h-screen bg-secondary border-r border-muted/20 p-6 transition-transform duration-300 z-30 flex flex-col`}
      >
        <div className="mb-8">
          <h2 className="text-xl font-bold gradient-text">AWS Cloud</h2>
          <p className="text-sm text-muted mt-1">Cost Manager</p>
        </div>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-foreground/70 hover:text-primary hover:bg-primary/10 transition group"
              >
                <Icon size={20} className="group-hover:scale-110 transition" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-muted/20">
          <button className="w-full px-4 py-2 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition font-medium">
            Sync with AWS
          </button>
        </div>
      </aside>
    </>
  );
}
