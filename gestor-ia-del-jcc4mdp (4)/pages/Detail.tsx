import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getFileFromDB } from '../services/db';
import { ArrowLeft, Download, ExternalLink, Calendar, Scale, Gavel, MapPin, Tag, FileX, Loader2 } from 'lucide-react';

const Detail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { sentencias } = useApp();
  const navigate = useNavigate();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(true);

  const sentencia = sentencias.find(s => s.id === id);

  useEffect(() => {
    if (id) {
        setLoadingPdf(true);
        getFileFromDB(id)
            .then(file => {
                if (file) {
                    const url = URL.createObjectURL(file);
                    setPdfUrl(url);
                }
            })
            .catch(err => console.error("Error loading PDF", err))
            .finally(() => setLoadingPdf(false));
    }
    
    // Cleanup function to revoke Object URL
    return () => {
        if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [id]);

  if (!sentencia) {
    return <div className="p-8 text-center text-slate-500">Sentencia no encontrada.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
            onClick={() => navigate('/list')}
            className="flex items-center text-slate-500 hover:text-slate-800 transition-colors"
        >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al listado
        </button>
        <div className="flex space-x-2">
            {pdfUrl && (
                <a 
                    href={pdfUrl} 
                    download={sentencia.fileName}
                    className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                    <Download className="w-4 h-4 mr-2" />
                    Descargar PDF
                </a>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
        
        {/* Left Column: Metadata & Summary (Scrollable) */}
        <div className="lg:col-span-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="mb-6 pb-6 border-b border-slate-100">
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded uppercase tracking-wide">
                        {sentencia.categoria}
                    </span>
                    <h1 className="text-xl font-bold text-slate-800 mt-3 leading-tight">
                        {sentencia.metadata.partes}
                    </h1>
                    <p className="text-slate-500 mt-2 font-mono text-xs">Exp: {sentencia.metadata.expediente}</p>
                </div>

                <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 flex items-center"><Gavel className="w-4 h-4 mr-2"/> Juez</span>
                        <span className="font-medium text-slate-800 text-right truncate w-40">{sentencia.metadata.juez}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 flex items-center"><Calendar className="w-4 h-4 mr-2"/> Fecha</span>
                        <span className="font-medium text-slate-800">{sentencia.metadata.fecha}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 flex items-center"><MapPin className="w-4 h-4 mr-2"/> Depto.</span>
                        <span className="font-medium text-slate-800 text-right truncate w-40">{sentencia.metadata.departamentoJudicial}</span>
                    </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <h3 className="text-xs font-bold text-slate-800 mb-2 uppercase tracking-wide">Resumen Técnico</h3>
                    <p className="text-sm text-slate-600 leading-relaxed text-justify">
                        {sentencia.resumenTecnico}
                    </p>
                </div>

                <div className="mt-6">
                    <h3 className="text-xs font-bold text-slate-800 mb-3 flex items-center uppercase tracking-wide">
                        <Tag className="w-3 h-3 mr-2 text-slate-400" />
                        Conceptos Clave
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {sentencia.frasesClave.map((tag, idx) => (
                            <span key={idx} className="bg-white text-slate-600 px-2 py-1 rounded-md text-[10px] font-semibold border border-slate-200 shadow-sm">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                 <h3 className="text-sm font-bold text-slate-800 mb-2">Objeto del Proceso</h3>
                 <p className="text-sm text-slate-600">{sentencia.metadata.objeto}</p>
            </div>
        </div>

        {/* Right Column: PDF Preview (Fixed height) */}
        <div className="lg:col-span-2 bg-slate-100 rounded-xl overflow-hidden shadow-inner border border-slate-300 relative flex flex-col">
            {loadingPdf ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                    <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-600" />
                    <p>Cargando documento original...</p>
                </div>
            ) : pdfUrl ? (
                <iframe 
                    src={pdfUrl} 
                    className="w-full h-full flex-1" 
                    title="PDF Preview"
                />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                    <FileX className="w-12 h-12 mb-2 opacity-50" />
                    <p>No se pudo cargar la vista previa del documento.</p>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default Detail;