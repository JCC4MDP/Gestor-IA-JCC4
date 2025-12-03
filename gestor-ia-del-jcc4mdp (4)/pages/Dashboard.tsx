import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UploadCloud, List, MessageSquareText, FileText, TrendingUp, AlertCircle, FileClock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CategoriaJuridica } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { sentencias } = useApp();

  // Calculate stats
  const totalSentencias = sentencias.filter(s => s.status !== 'pending').length;
  const pendingCount = sentencias.filter(s => s.status === 'pending').length;
  const recentSentencias = sentencias.filter(s => s.status !== 'pending').slice(0, 3);
  
  // Prepare chart data
  const data = Object.values(CategoriaJuridica).map(cat => ({
    name: cat,
    count: sentencias.filter(s => s.categoria === cat).length
  })).filter(d => d.count > 0).sort((a,b) => b.count - a.count).slice(0, 5);

  const ACTIONS = [
    {
      title: 'Cargar Documentos',
      desc: 'Subir expedientes para archivo o resolución.',
      icon: UploadCloud,
      action: () => navigate('/upload'),
      color: 'bg-blue-600',
      hover: 'hover:bg-blue-700'
    },
    {
      title: 'Por Resolver',
      desc: 'Bandeja de expedientes pendientes de sentencia.',
      icon: FileClock,
      action: () => navigate('/pending'),
      color: 'bg-emerald-600',
      hover: 'hover:bg-emerald-700'
    },
    {
      title: 'Búsqueda Jurídica',
      desc: 'Asistente conversacional con IA sobre la base.',
      icon: MessageSquareText,
      action: () => navigate('/chat'),
      color: 'bg-indigo-600',
      hover: 'hover:bg-indigo-700'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Welcome & Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Panel de Control</h1>
          <p className="text-slate-500">Resumen de actividad del juzgado.</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-slate-400">Jurisprudencia</p>
                <p className="text-3xl font-bold text-slate-800">{totalSentencias}</p>
            </div>
            <div className="bg-slate-100 p-3 rounded-full">
                <FileText className="w-6 h-6 text-slate-600" />
            </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-slate-400">Pendientes</p>
                <p className="text-3xl font-bold text-emerald-600">{pendingCount}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-full">
                <FileClock className="w-6 h-6 text-emerald-600" />
            </div>
        </div>
      </div>

      {/* Main Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ACTIONS.map((card) => (
          <button
            key={card.title}
            onClick={card.action}
            className="group flex flex-col items-start text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-lg transition-all duration-300 relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
               <card.icon className="w-24 h-24 text-slate-900" />
            </div>
            <div className={`p-3 rounded-xl ${card.color} text-white mb-4 shadow-md group-hover:scale-110 transition-transform`}>
              <card.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{card.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{card.desc}</p>
            <div className="mt-6 flex items-center text-sm font-medium text-blue-600 group-hover:translate-x-1 transition-transform">
                Acceder &rarr;
            </div>
          </button>
        ))}
      </div>

      {/* Analytics & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
             <h3 className="font-bold text-slate-800 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                Tipología de Casos
             </h3>
          </div>
          <div className="h-64">
             {data.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={150} tick={{fontSize: 12, fill: '#64748b'}} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{fill: '#f1f5f9'}}
                        />
                        <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#6366f1'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
             ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                    <p>No hay suficientes datos para mostrar estadísticas.</p>
                </div>
             )}
          </div>
        </div>

        {/* Recent List */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
           <h3 className="font-bold text-slate-800 mb-4">Últimas Incorporaciones</h3>
           <div className="space-y-4">
              {recentSentencias.length > 0 ? (
                recentSentencias.map(s => (
                    <div key={s.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors cursor-pointer" onClick={() => navigate(`/list/${s.id}`)}>
                        <p className="text-sm font-semibold text-slate-800 truncate">{s.metadata.partes}</p>
                        <div className="flex items-center justify-between mt-1">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{s.categoria}</span>
                            <span className="text-xs text-slate-400">{s.metadata.fecha}</span>
                        </div>
                    </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">No hay actividad reciente.</p>
              )}
           </div>
           <button onClick={() => navigate('/list')} className="w-full mt-4 py-2 text-sm text-center text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
             Ver Archivo
           </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;