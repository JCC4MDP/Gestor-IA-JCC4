import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle, Loader2, AlertCircle, FileType, X, Archive, FileClock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { extractDataFromPdf } from '../services/gemini';
import { Sentencia, ProcessStatus, CaseStatus } from '../types';

const Upload: React.FC = () => {
  const { apiKey, addSentencia } = useApp();
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<ProcessStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<CaseStatus>('archive');
  
  // Batch processing state
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files) as File[];
      
      const pdfFiles = selectedFiles.filter(f => f.type === 'application/pdf');
      
      if (pdfFiles.length !== selectedFiles.length) {
         setErrorMsg("Algunos archivos no eran PDF y fueron descartados.");
      } else {
         setErrorMsg(null);
      }

      const validFiles = pdfFiles.filter(f => f.size <= 100 * 1024 * 1024);
      if (validFiles.length !== pdfFiles.length) {
        setErrorMsg("Algunos archivos excedían el límite de 100MB y fueron descartados.");
      }

      setFiles(prev => [...prev, ...validFiles]);
      setStatus('idle');
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleProcessBatch = async () => {
    if (files.length === 0 || !apiKey) return;

    setStatus('processing');
    setProcessedCount(0);
    setErrorMsg(null);
    
    for (let i = 0; i < files.length; i++) {
        setCurrentFileIndex(i);
        const file = files[i];

        try {
            const extractedData = await extractDataFromPdf(apiKey, file);

            const newSentencia: Sentencia = {
                id: crypto.randomUUID(),
                fileName: file.name,
                uploadDate: Date.now(),
                pdfUrl: '', 
                fullText: extractedData.fullTextSnippet || "Texto extraído por IA", 
                metadata: {
                    partes: extractedData.partes,
                    objeto: extractedData.objeto,
                    expediente: extractedData.expediente,
                    juez: extractedData.juez,
                    fecha: extractedData.fecha,
                    tipoProceso: extractedData.tipoProceso,
                    fuero: extractedData.fuero,
                    departamentoJudicial: extractedData.departamentoJudicial
                },
                categoria: extractedData.categoria,
                resumenTecnico: extractedData.resumenTecnico,
                frasesClave: extractedData.frasesClave,
                status: uploadType
            };
            
            await addSentencia(newSentencia, file);
            setProcessedCount(prev => prev + 1);

        } catch (error) {
            console.error(`Error processing file ${file.name}:`, error);
        }
    }

    setStatus('completed');
    
    setTimeout(() => {
        navigate(uploadType === 'archive' ? '/list' : '/pending');
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Carga de Documentos</h2>
            <p className="text-slate-500">Sube expedientes PDF para procesamiento inteligente.</p>
          </div>
          
          {/* Toggle Type */}
          <div className="bg-white p-1 rounded-lg border border-slate-200 flex shadow-sm">
              <button 
                onClick={() => setUploadType('archive')}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${uploadType === 'archive' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                  <Archive className="w-4 h-4 mr-2" />
                  Jurisprudencia
              </button>
              <button 
                onClick={() => setUploadType('pending')}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${uploadType === 'pending' ? 'bg-blue-600 text-white shadow' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                  <FileClock className="w-4 h-4 mr-2" />
                  Para Resolver
              </button>
          </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 relative overflow-hidden">
        {uploadType === 'pending' && (
            <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs px-3 py-1 rounded-bl-xl font-bold shadow-md">
                MODO: PENDIENTE DE RESOLUCIÓN
            </div>
        )}

        {/* Upload Zone */}
        <div className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${files.length > 0 ? 'border-blue-300 bg-blue-50/20' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}`}>
          <input 
            type="file" 
            accept=".pdf" 
            multiple
            onChange={handleFileChange} 
            className="hidden" 
            id="file-upload" 
            disabled={status === 'processing' || status === 'completed'}
          />
          <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
             <div className="bg-white p-4 rounded-full mb-4 shadow-sm border border-slate-100">
                 <UploadCloud className="w-8 h-8 text-blue-500" />
             </div>
             
             <p className="text-lg font-bold text-slate-700">Arrastra o haz clic para subir</p>
             <p className="text-sm text-slate-400 mt-2">Soporta carga múltiple (Máx 100MB por archivo)</p>
          </label>
        </div>

        {/* File List */}
        {files.length > 0 && (
            <div className="mt-8 space-y-3">
                <p className="text-sm font-bold text-slate-700 mb-2">Cola de Procesamiento ({files.length}):</p>
                <div className="max-h-60 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                    {files.map((f, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm hover:bg-white hover:shadow-sm transition-all">
                            <div className="flex items-center truncate">
                                <FileType className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                                <span className="truncate max-w-xs font-medium text-slate-700">{f.name}</span>
                                <span className="text-xs text-slate-400 ml-2">({(f.size / 1024 / 1024).toFixed(2)} MB)</span>
                            </div>
                            {status === 'idle' && (
                                <button onClick={() => removeFile(idx)} className="text-slate-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                            {status === 'processing' && idx === currentFileIndex && (
                                <div className="flex items-center text-blue-600">
                                    <span className="text-xs mr-2 font-medium">Analizando...</span>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                </div>
                            )}
                            {status === 'processing' && idx < processedCount && (
                                <CheckCircle className="w-5 h-5 text-emerald-500" />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* Actions */}
        <div className="mt-8 pt-6 border-t border-slate-100">
            {errorMsg && (
                <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center text-sm border border-red-100">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    {errorMsg}
                </div>
            )}

            {status === 'idle' && (
                <button 
                    onClick={handleProcessBatch}
                    disabled={files.length === 0}
                    className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-slate-200 flex justify-center items-center"
                >
                    {files.length > 1 ? `Procesar ${files.length} Archivos` : 'Iniciar Procesamiento IA'}
                </button>
            )}

            {status === 'processing' && (
                <div className="space-y-4">
                     <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-blue-600 transition-all duration-300 ease-out"
                            style={{ width: `${((currentFileIndex) / files.length) * 100}%` }}
                        ></div>
                     </div>
                     <p className="text-center text-sm text-slate-500">Por favor espere, la IA está extrayendo información...</p>
                </div>
            )}

            {status === 'completed' && (
                <div className="p-6 bg-emerald-50 text-emerald-800 rounded-xl flex flex-col items-center justify-center space-y-2 text-center border border-emerald-100">
                    <CheckCircle className="w-10 h-10 text-emerald-600 mb-2" />
                    <span className="text-lg font-bold">¡Carga Exitosa!</span>
                    <p className="text-sm opacity-80">Redirigiendo al listado...</p>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default Upload;