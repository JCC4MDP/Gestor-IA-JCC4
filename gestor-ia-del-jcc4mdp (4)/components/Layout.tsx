import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { ApiKeyModal } from './ApiKeyModal';
import { Bell, UserCircle, X, Save, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Layout: React.FC = () => {
  const { notifications, markNotificationsRead, settings, updateSettings } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex">
      <ApiKeyModal />
      <Sidebar />
      
      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-8 sticky top-0 z-20 shadow-sm">
          
          <div className="flex items-center space-x-6">
            
            {/* Notifications */}
            <div className="relative">
                <button 
                    onClick={() => { setShowNotifs(!showNotifs); markNotificationsRead(); }}
                    className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                    <Bell className="w-6 h-6" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                    )}
                </button>

                {showNotifs && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                        <div className="p-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h3 className="font-semibold text-sm text-slate-700">Novedades</h3>
                            <button onClick={() => setShowNotifs(false)}><X className="w-4 h-4 text-slate-400" /></button>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <p className="p-4 text-center text-xs text-slate-400">No tienes notificaciones nuevas.</p>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className="p-3 border-b border-slate-50 hover:bg-blue-50/50 transition-colors">
                                        <div className="flex justify-between items-start">
                                            <p className={`text-sm font-medium ${n.type === 'error' ? 'text-red-600' : n.type === 'success' ? 'text-green-600' : 'text-blue-600'}`}>{n.title}</p>
                                            <span className="text-[10px] text-slate-400">{new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                        <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Admin Profile */}
            <div 
                className="flex items-center space-x-3 pl-4 border-l border-slate-200 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setShowSettings(true)}
            >
               <div className="text-right hidden md:block">
                 <p className="text-sm font-semibold text-slate-800">{settings.judgeName}</p>
                 <p className="text-xs text-slate-500">Administrador</p>
               </div>
               <UserCircle className="w-10 h-10 text-slate-300" />
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white rounded-xl shadow-2xl p-6 w-96">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-lg font-bold text-slate-800 flex items-center">
                          <Settings className="w-5 h-5 mr-2" />
                          Configuración
                      </h2>
                      <button onClick={() => setShowSettings(false)}><X className="w-5 h-5 text-slate-400" /></button>
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre del Juez/Funcionario</label>
                          <input 
                              type="text" 
                              value={settings.judgeName}
                              onChange={(e) => updateSettings({ judgeName: e.target.value })}
                              className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre del Organismo</label>
                          <input 
                              type="text" 
                              value={settings.courtName}
                              onChange={(e) => updateSettings({ courtName: e.target.value })}
                              className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                      </div>
                  </div>

                  <div className="mt-6">
                      <button 
                        onClick={() => setShowSettings(false)}
                        className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                      >
                          <Save className="w-4 h-4 mr-2" />
                          Guardar Cambios
                      </button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default Layout;