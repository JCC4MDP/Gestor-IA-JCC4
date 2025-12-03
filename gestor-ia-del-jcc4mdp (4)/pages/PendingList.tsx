import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FileClock, PenTool, ChevronRight, Calendar } from 'lucide-react';

const PendingList: React.FC = () => {
  const { sentencias } = useApp();
  const navigate = useNavigate();

  const pendingCases = sentencias.filter(s => s.status === 'pending');

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Bandeja de Entrada: Por Resolver</h2>
            <p className="text-slate-500 text-sm">Expedientes cargados pendientes de sentencia definitiva.</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg font-bold text-lg">
            {pendingCases.length} <span className="text-sm font-normal text-blue-500">expedientes</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pendingCases.length > 0 ? (
            pendingCases.map((c) => (
                <div key={c.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-start space-x-4">
                        <div className="bg-blue-100 p-3 rounded-xl mt-1">
                            <FileClock className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">{c.metadata.partes}</h3>
                            <div className="flex items-center space-x-4 mt-1 text-sm text-slate-500">
                                <span className="font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{c.metadata.expediente}</span>
                                <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {c.metadata.fecha}</span>
                                <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-xs font-semibold">{c.categoria}</span>
                            </div>
                            <p className="mt-3 text-sm text-slate-600 line-clamp-2 max-w-2xl">{c.metadata.objeto}</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 shrink-0">
                         <button 
                            onClick={() => navigate(`/list/${c.id}`)}
                            className="px-4 py-2 text-slate-500 text-sm font-medium hover:text-slate-800 transition-colors"
                         >
                            Ver Detalles
                         </button>
                         <button 
                            onClick={() => navigate(`/drafting/${c.id}`)}
                            className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                         >
                            <PenTool className="w-4 h-4 mr-2" />
                            Redactar Sentencia
                         </button>
                    </div>
                </div>
            ))
        ) : (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileClock className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No hay expedientes pendientes</h3>
                <p className="text-slate-500 text-sm mt-1">Carga nuevos documentos desde el módulo "Cargar Sentencia" seleccionando "Para Resolver".</p>
                <button onClick={() => navigate('/upload')} className="mt-6 text-blue-600 font-medium hover:underline">Ir a Cargar</button>
            </div>
        )}
      </div>
    </div>
  );
};

export default PendingList;