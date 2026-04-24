import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Settings,
  Database,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";

export default function Sidebar({ open, onToggle }) {
  // Enable swipe gesture for mobile
  useEffect(() => {
    let startX = 0;

    const handleTouchStart = (e) => {
      startX = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
      const currentX = e.touches[0].clientX;
      if (currentX - startX > 80) {
        onToggle(true); // swipe right → open
      }
      if (startX - currentX > 80) {
        onToggle(false); // swipe left → close
      }
    };

    window.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchmove", handleTouchMove);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [onToggle]);

  const menuItems = [
    { icon: BarChart3, label: "Trend", href: "/dashboard" },
    // { icon: TrendingUp, label: "Cost Analysis", href: "/cost-analysis" },
    { icon: Database, label: "Accounts", href: "/accounts" },
    // { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <>
      {/* MOBILE TOGGLE BUTTON */}
      <button
        onClick={() => onToggle(!open)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-primary text-background rounded-lg"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* MOBILE OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-20"
          onClick={() => onToggle(false)}
        ></div>
      )}

      {/* SIDEBAR MAIN */}
      <aside
        className={`
          group
          fixed md:relative h-screen z-30
          bg-secondary border-r border-muted/20
          flex flex-col transition-all duration-300
          ${open ? "w-64" : "w-16"}
          md:hover:w-64
        `}
      >
        {/* LOGO */}
        <div className="p-4">
          <h2 className="text-lg font-bold text-primary transition-opacity duration-200
            ${open ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}">
            AWS Cloud
          </h2>
          <p
            className={`text-xs text-muted transition-opacity duration-200 ${
              open ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            Cost Manager
          </p>
        </div>

        {/* NAVIGATION */}
        <nav className="space-y-2 flex-1 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg 
                  text-foreground/70 hover:text-primary hover:bg-primary/10 
                  transition-all group"
              >
                <Icon size={20} className="min-w-[20px]" />

                <span
                  className={`whitespace-nowrap transition-opacity duration-200 ${
                    open ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* FOOTER BUTTON */}
        <div
          className={`p-4 border-t border-muted/20 transition-opacity duration-200 ${
            open ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <button className="w-full px-4 py-2 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition font-medium">
            Sync with AWS
          </button>
        </div>
      </aside>
    </>
  );
}