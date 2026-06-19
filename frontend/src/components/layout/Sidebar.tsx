import clsx from 'clsx';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Dumbbell,
  ClipboardList,
  Play,
  Apple,
  Ruler,
  Target,
  Users,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/enums';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  coachOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/',
    icon: <LayoutDashboard className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Exercises',
    to: '/exercises',
    icon: <Dumbbell className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Plans',
    to: '/plans',
    icon: <ClipboardList className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Workout',
    to: '/workout',
    icon: <Play className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Nutrition',
    to: '/nutrition',
    icon: <Apple className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Body Metrics',
    to: '/body-metrics',
    icon: <Ruler className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Goals',
    to: '/goals',
    icon: <Target className="h-5 w-5" aria-hidden="true" />,
  },
  {
    label: 'Coach',
    to: '/coach',
    icon: <Users className="h-5 w-5" aria-hidden="true" />,
    coachOnly: true,
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: <Settings className="h-5 w-5" aria-hidden="true" />,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const isCoach = user?.role === UserRole.COACH;

  const filteredItems = navItems.filter(
    (item) => !item.coachOnly || isCoach,
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={clsx(
          'fixed left-0 top-16 z-50 flex h-[calc(100vh-4rem)] w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-300 ease-in-out',
          'lg:z-20 lg:transition-none',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-end p-2 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          <ul className="flex flex-col gap-1">
            {filteredItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
                    )
                  }
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};
