import { Outlet, NavLink } from 'react-router-dom';
import { Stethoscope, LayoutDashboard, Users } from 'lucide-react';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-8 w-8 text-emerald-600" />
          <h1 className="text-xl font-semibold text-slate-800">Healthcare Dashboard</h1>
        </div>
      </header>
      <div className="flex">
        <aside className="w-56 bg-white border-r border-slate-200 min-h-[calc(100vh-65px)] p-4">
          <nav className="space-y-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md font-medium ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink
              to="/patients"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md font-medium ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Users className="h-4 w-4" />
              Patients
            </NavLink>
          </nav>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
