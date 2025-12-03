import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search, Filter, ChevronRight, FileText } from 'lucide-react';
import { CategoriaJuridica } from '../types';

const List: React.FC = () => {
  const { sentencias } = useApp();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCat, setFilterCat] = useState<string>('All');
  const [filterDept, setFilterDept] = useState<string>('All');

  // Derive unique departments for filter
  const departments = useMemo(() => {
    const depts = new Set(sentencias.map(s => s.metadata.departamentoJudicial));
    return Array.from(depts).sort();
  }, [sentencias]);

  // Filter Logic
  const filteredSentencias = useMemo(() => {
    return sentencias.filter(s => {
      const matchesSearch = 
        s.metadata.partes.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.metadata.expediente.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = filterCat === 'All' || s.categoria === filterCat;
      const matchesDept = filterDept === 'All' || s.metadata.departamentoJudicial === filterDept;
      return matchesSearch && matchesCat && matchesDept;
    });
  }, [sentencias, searchTerm, filterCat, filterDept]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Listado de Sentencias</h2>
            <p className="text-slate-500 text-sm">Gestión centralizada de fallos judiciales.</p>
        </div>
        <div className="flex space-x-2">
            <span className="bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm">
                Total: {filteredSentencias.length}
            </span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input 
                type="text" 
                placeholder="Buscar por partes o expediente..." 
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        
        <div className="md:col-span-3">
             <div className="relative">
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <select 
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white"
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                >
                    <option value="All">Todas las Categorías</option>
                    {Object.values(CategoriaJuridica).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
             </div>
        </div>

        <div className="md:col-span-4">
            <select 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
            >
                <option value="All">Todos los Deptos. Judiciales</option>
                {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                ))}
            </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Partes / Carátula</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Expediente</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Categoría</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fecha</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Departamento</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Acción</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                    {filteredSentencias.length > 0 ? (
                        filteredSentencias.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => navigate(`/list/${s.id}`)}>
                                <td className="px-6 py-4">
                                    <div className="flex items-center">
                                        <div className="bg-blue-50 p-2 rounded-lg mr-3">
                                            <FileText className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-slate-900 line-clamp-1 max-w-xs">{s.metadata.partes}</div>
                                            <div className="text-xs text-slate-500">{s.metadata.tipoProceso}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono bg-slate-50/50">
                                    {s.metadata.expediente}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                        {s.categoria}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    {s.metadata.fecha}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    {s.metadata.departamentoJudicial}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button className="text-blue-600 hover:text-blue-900 group-hover:bg-blue-50 p-2 rounded-full transition-colors">
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                No se encontraron sentencias con los filtros aplicados.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default List;
