import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Key, Lock } from 'lucide-react';

export const ApiKeyModal: React.FC = () => {
  const { apiKey, setApiKey } = useApp();
  const [inputKey, setInputKey] = useState('');

  if (apiKey) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputKey.trim().length > 0) {
      setApiKey(inputKey.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full border border-slate-200">
        <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-4">
          <Key className="w-6 h-6 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">Configuración Inicial</h2>
        <p className="text-center text-slate-500 mb-6">
          Para utilizar las funciones de IA de LexMind, ingrese su Google Gemini API Key.
          <br/><span className="text-xs text-slate-400">La clave se guarda localmente en su navegador.</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">API Key</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 text-slate-400" />
              </span>
              <input
                type="password"
                required
                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="AIzaSy..."
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            Guardar y Continuar
          </button>
        </form>
        <div className="mt-4 text-center">
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">
                Obtener API Key
            </a>
        </div>
      </div>
    </div>
  );
};
