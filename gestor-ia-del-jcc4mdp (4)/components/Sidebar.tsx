import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, FileText, MessageSquareText, Scale, FileClock } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Sidebar: React.FC = () => {
  const { settings } = useApp();
  
  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Inicio' },
    { to: '/pending', icon: FileClock, label: 'Por Resolver' },
    { to: '/list', icon: FileText, label: 'Listado General' },
    { to: '/upload', icon: UploadCloud, label: 'Cargar Sentencia' },
    { to: '/chat', icon: MessageSquareText, label: 'Búsqueda Jurídica' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-20">
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
        <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/50">
            <Scale className="w-6 h-6 text-white" />
        </div>
        <div>
            <h1 className="text-lg font-bold text-white tracking-tight">{settings.courtName}</h1>
            <p className="text-[10px] text-slate-500 font-medium">Gestor IA Integral</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <p className="text-xs text-slate-400 mb-1">Estado del Sistema</p>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-semibold text-emerald-400">Online & Secure</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-600 mt-4 text-center">v2.0 Asistente Inteligente</p>
      </div>
    </aside>
  );
};

export default Sidebar;