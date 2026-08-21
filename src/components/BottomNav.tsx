import { NavLink } from 'react-router-dom';
import { Home, List, Compass, History } from 'lucide-react';
import { clsx } from 'clsx';
import { useCartStore } from '../store/useCartStore';

export default function BottomNav() {
  const items = useCartStore(state => state.items);
  const uncompletedCount = items.filter(i => !i.completed).length;

  const navItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/list", icon: List, label: "List", badge: uncompletedCount },
    { to: "/discover", icon: Compass, label: "Discover" },
    { to: "/history", icon: History, label: "History" },
  ];

  return (
    <nav className="flex justify-around items-center h-[72px] px-2">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => clsx(
            "relative flex flex-col items-center justify-center w-[64px] h-[56px] rounded-2xl text-[10px] font-medium transition-all duration-300 group",
            isActive ? "bg-white/20 text-neutral-900 shadow-sm backdrop-blur-md" : "text-neutral-500 hover:text-neutral-900 hover:bg-white/10"
          )}
        >
          {({ isActive }) => (
            <>
              <item.icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={clsx(
                  "transition-transform duration-300",
                  isActive ? "scale-110 text-primary-600" : "group-hover:scale-110"
                )}
              />
              <span className={clsx("mt-1.5 transition-all duration-300", isActive && "font-bold text-primary-900")}>
                {item.label}
              </span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-1 right-2 w-4 h-4 bg-primary-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full shadow-md">
                  {item.badge}
                </span>
              ) : null}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
