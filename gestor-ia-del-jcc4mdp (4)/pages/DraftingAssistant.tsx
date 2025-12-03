import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { generateSectionContent } from '../services/gemini';
import { DraftStep, Sentencia } from '../types';
import { ArrowLeft, BrainCircuit, CheckCircle, ChevronRight, Edit3, Loader2, Save, FileText, AlertTriangle, Download, Printer, FileType } from 'lucide-react';

const FIXED_STEPS = [
  { title: "Intro de la causa", description: "Encabezado, lugar, fecha y carátula." },
  { title: "Partes", description: "Individualización de actor, demandado y terceros citados." },
  { title: "Objeto – monto – rubros", description: "Pretensión principal, monto reclamado y rubros indemnizatorios." },
  { title: "Hechos según la actora", description: "Relato fáctico de la demanda." },
  { title: "Derecho invocado", description: "Normativa y encuadre jurídico aplicable (breve)." },
  { title: "Posición de demandada y terceros", description: "Contestación de demanda, negativas y versión de los hechos." },
  { title: "Desarrollo del proceso", description: "Timeline procesal, auto de apertura a prueba y clausura." },
  { title: "Cuestiones a resolver", description: "Las preguntas clave o issues a dilucidar." },
  { title: "Análisis por cuestiones", description: "Tratamiento de responsabilidad, rubros, intereses y costas." },
  { title: "Parte resolutiva", description: "Fallo final, condena o absolución y regulación de honorarios." }
];

const DraftingAssistant: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { sentencias, apiKey, addNotification } = useApp();
  const navigate = useNavigate();

  const currentCase = sentencias.find(s => s.id === id);
  
  const [steps, setSteps] = useState<DraftStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [editorContent, setEditorContent] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);

  // Initialize Steps
  useEffect(() => {
    if (currentCase) {
        // Check local storage for existing draft
        const savedDraft = localStorage.getItem(`draft_${id}`);
        if (savedDraft) {
            const parsedSteps = JSON.parse(savedDraft);
            setSteps(parsedSteps);
            
            // Find first pending step to set as current
            const firstPending = parsedSteps.findIndex((s: DraftStep) => s.status !== 'approved');
            setCurrentStepIndex(firstPending === -1 ? parsedSteps.length - 1 : firstPending);
            
            if (firstPending === -1 && parsedSteps.length > 0) setIsCompleted(true);
        } else {
            // Init with FIXED structure
            const initialSteps: DraftStep[] = FIXED_STEPS.map((s, idx) => ({
                id: `step-${idx}`,
                title: s.title,
                description: s.description,
                status: 'pending',
                content: ''
            }));
            setSteps(initialSteps);
        }
        setInitializing(false);
    }
  }, [currentCase, id]);

  // Sync editor
  useEffect(() => {
      if (steps.length > 0 && steps[currentStepIndex]) {
          setEditorContent(steps[currentStepIndex].content);
      }
  }, [currentStepIndex, steps]);

  // Auto-save effect
  useEffect(() => {
      if (steps.length > 0 && id) {
          localStorage.setItem(`draft_${id}`, JSON.stringify(steps));
      }
  }, [steps, id]);

  const handleManualSave = () => {
      if (steps.length > 0 && id) {
          // Update current step content before saving
          const updatedSteps = [...steps];
          updatedSteps[currentStepIndex].content = editorContent;
          setSteps(updatedSteps);
          
          localStorage.setItem(`draft_${id}`, JSON.stringify(updatedSteps));
          addNotification('Borrador Guardado', 'El progreso se ha guardado correctamente.', 'success');
      }
  };

  const handleGenerateSection = async () => {
      if (!currentCase || !apiKey) return;
      
      const step = steps[currentStepIndex];
      setLoading(true);

      try {
          // Gather context from previous steps
          const previousContent = steps
            .slice(0, currentStepIndex)
            .map(s => `--- ${s.title} ---\n${s.content}`)
            .join('\n\n');

          const result = await generateSectionContent(
              apiKey,
              step,
              currentCase,
              previousContent,
              sentencias
          );

          const updatedSteps = [...steps];
          updatedSteps[currentStepIndex] = {
              ...step,
              content: result.content,
              criteria: result.criteria,
              checks: result.checks,
              status: 'review'
          };
          
          setSteps(updatedSteps);
          setEditorContent(result.content);

      } catch (e) {
          console.error("Generation error", e);
          addNotification('Error IA', 'No se pudo generar la sección. Verifique su conexión.', 'error');
      } finally {
          setLoading(false);
      }
  };

  const handleApproveStep = () => {
      const updatedSteps = [...steps];
      updatedSteps[currentStepIndex] = {
          ...updatedSteps[currentStepIndex],
          content: editorContent,
          status: 'approved'
      };
      setSteps(updatedSteps);
      handleManualSave(); // Save on approve
      
      if (currentStepIndex < steps.length - 1) {
          setCurrentStepIndex(prev => prev + 1);
      } else {
          setIsCompleted(true);
      }
  };

  // Export Functions
  const getFullText = () => {
      return steps.map(s => `${s.title.toUpperCase()}\n\n${s.content}`).join('\n\n____________________________________\n\n');
  };

  const downloadTxt = () => {
      const element = document.createElement("a");
      const file = new Blob([getFullText()], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `Sentencia_${currentCase?.metadata.expediente}.txt`;
      document.body.appendChild(element);
      element.click();
  };

  const downloadDoc = () => {
      const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Sentencia</title></head><body>";
      const footer = "</body></html>";
      const body = steps.map(s => `<h2>${s.title}</h2><p>${s.content.replace(/\n/g, "<br>")}</p><br>`).join("");
      const sourceHTML = header+body+footer;
      
      const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
      const fileDownload = document.createElement("a");
      document.body.appendChild(fileDownload);
      fileDownload.href = source;
      fileDownload.download = `Sentencia_${currentCase?.metadata.expediente}.doc`;
      fileDownload.click();
      document.body.removeChild(fileDownload);
  };

  const printPdf = () => {
      const printWindow = window.open('', '', 'height=600,width=800');
      if(printWindow) {
          printWindow.document.write('<html><head><title>Imprimir Sentencia</title>');
          printWindow.document.write('<style>body{font-family: serif; line-height: 1.6; padding: 40px;} h2{font-size: 14pt; margin-top: 20px;} p{text-align: justify;}</style>');
          printWindow.document.write('</head><body>');
          steps.forEach(s => {
             printWindow.document.write(`<h2>${s.title}</h2>`);
             printWindow.document.write(`<p>${s.content.replace(/\n/g, "<br>")}</p>`);
          });
          printWindow.document.write('</body></html>');
          printWindow.document.close();
          printWindow.print();
      }
  };

  const currentStep = steps[currentStepIndex];

  if (!currentCase) return <div className="p-8">Caso no encontrado</div>;
  if (initializing) return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
          <p className="text-slate-600 font-medium">Cargando asistente...</p>
      </div>
  );

  if (isCompleted) {
      return (
          <div className="flex flex-col h-[calc(100vh-6rem)] items-center justify-center bg-slate-50">
              <div className="bg-white p-12 rounded-2xl shadow-xl border border-slate-200 text-center max-w-2xl w-full">
                  <div className="bg-emerald-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-10 h-10 text-emerald-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-800 mb-2">¡Sentencia Finalizada!</h2>
                  <p className="text-slate-500 mb-8">Has completado y validado todos los pasos procesales para el expediente <strong>{currentCase.metadata.expediente}</strong>.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button onClick={downloadDoc} className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all group">
                          <FileType className="w-8 h-8 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                          <span className="font-semibold text-slate-700">Word (.doc)</span>
                      </button>
                      <button onClick={printPdf} className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-all group">
                          <Printer className="w-8 h-8 text-red-600 mb-2 group-hover:scale-110 transition-transform" />
                          <span className="font-semibold text-slate-700">PDF / Imprimir</span>
                      </button>
                      <button onClick={downloadTxt} className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-slate-500 hover:bg-slate-100 transition-all group">
                          <FileText className="w-8 h-8 text-slate-600 mb-2 group-hover:scale-110 transition-transform" />
                          <span className="font-semibold text-slate-700">Texto Plano</span>
                      </button>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-slate-100">
                      <button onClick={() => navigate('/pending')} className="text-slate-500 hover:text-slate-800 font-medium">
                          Volver a la Bandeja
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 p-4 flex items-center justify-between shrink-0 shadow-sm z-10">
          <div className="flex items-center">
              <button onClick={() => navigate('/pending')} className="mr-4 text-slate-400 hover:text-slate-600">
                  <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                  <h1 className="font-bold text-slate-800 text-lg flex items-center">
                      Asistente de Sentencia 
                      <span className="ml-3 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-bold uppercase tracking-wide">Paso a Paso</span>
                  </h1>
                  <p className="text-xs text-slate-500">{currentCase.metadata.partes} | {currentCase.metadata.expediente}</p>
              </div>
          </div>
          <div className="flex space-x-2">
               <button 
                onClick={handleManualSave}
                className="flex items-center px-4 py-2 text-sm bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
               >
                   <Save className="w-4 h-4 mr-2" />
                   Guardar Borrador
               </button>
          </div>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
          
          {/* Left Panel: Steps & Context */}
          <div className="w-80 bg-slate-50 border-r border-slate-200 overflow-y-auto p-4 custom-scrollbar">
              <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Estructura Procesal</h3>
              <div className="space-y-2 pb-20">
                  {steps.map((step, idx) => (
                      <button 
                        key={step.id}
                        onClick={() => setCurrentStepIndex(idx)}
                        className={`w-full text-left p-3 rounded-lg border text-sm transition-all duration-200 relative ${
                            idx === currentStepIndex 
                                ? 'bg-white border-blue-500 ring-1 ring-blue-500 shadow-md transform scale-105 z-10' 
                                : step.status === 'approved'
                                    ? 'bg-emerald-50/50 border-emerald-200 text-slate-600'
                                    : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-500'
                        }`}
                      >
                          <div className="flex justify-between items-start mb-1">
                              <span className={`font-semibold text-xs uppercase ${idx === currentStepIndex ? 'text-blue-700' : 'text-slate-600'}`}>{idx + 1}. {step.title}</span>
                              {step.status === 'approved' && <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 ml-2" />}
                          </div>
                      </button>
                  ))}
              </div>

              {/* AI Criteria Box */}
              {currentStep?.criteria && (
                  <div className="fixed bottom-4 left-4 w-72 bg-blue-600 text-white p-4 rounded-xl shadow-lg border border-blue-500 z-20">
                      <div className="flex items-center font-bold text-xs mb-2 uppercase text-blue-100">
                          <BrainCircuit className="w-4 h-4 mr-2" />
                          Criterio Aplicado
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">{currentStep.criteria}</p>
                  </div>
              )}
          </div>

          {/* Center: Editor */}
          <div className="flex-1 flex flex-col bg-white">
              <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center backdrop-blur-sm">
                  <div>
                    <h2 className="font-bold text-slate-800 text-lg">{currentStep.title}</h2>
                    <p className="text-xs text-slate-500">{currentStep.description}</p>
                  </div>
                  
                  <div className="flex space-x-3">
                      {currentStep.status === 'pending' || currentStep.status === 'review' ? (
                        <button 
                            onClick={handleGenerateSection}
                            disabled={loading}
                            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50 font-medium text-sm shadow-md hover:shadow-lg active:scale-95"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <BrainCircuit className="w-4 h-4 mr-2" />}
                            {currentStep.content ? 'Regenerar (IA)' : 'Generar (IA)'}
                        </button>
                      ) : null}

                      {(currentStep.status === 'review' || currentStep.status === 'approved') && (
                          <button 
                            onClick={handleApproveStep}
                            className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all font-medium text-sm shadow-md hover:shadow-lg active:scale-95"
                          >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Validar
                          </button>
                      )}
                  </div>
              </div>

              <div className="flex-1 p-8 overflow-y-auto bg-slate-50/30">
                  <div className="max-w-4xl mx-auto bg-white shadow-sm min-h-full rounded-xl border border-slate-200 p-8">
                      {loading ? (
                          <div className="h-64 flex flex-col items-center justify-center space-y-4">
                              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                              <p className="text-slate-500 font-medium animate-pulse">La IA está redactando la sección...</p>
                          </div>
                      ) : currentStep.content || currentStep.status === 'review' || currentStep.status === 'approved' ? (
                          <textarea 
                            className="w-full h-[60vh] resize-none outline-none text-slate-800 leading-8 font-serif text-lg p-2"
                            value={editorContent}
                            onChange={(e) => setEditorContent(e.target.value)}
                            placeholder="El contenido generado aparecerá aquí..."
                            spellCheck={false}
                          />
                      ) : (
                          <div className="h-64 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-xl">
                              <Edit3 className="w-12 h-12 mb-4 opacity-50" />
                              <p>Sección pendiente. Pulse "Generar" para comenzar.</p>
                          </div>
                      )}
                  </div>
              </div>
          </div>

          {/* Right Panel: Validation Checklist */}
          {currentStep?.checks && (
              <div className="w-72 bg-white border-l border-slate-200 p-6 overflow-y-auto">
                  <h3 className="flex items-center text-sm font-bold text-slate-700 mb-6 pb-2 border-b border-slate-100">
                      <AlertTriangle className="w-4 h-4 mr-2 text-orange-500" />
                      Validación del operador jurídico
                  </h3>
                  <div className="space-y-4">
                      {currentStep.checks.map((check, idx) => (
                          <div key={idx} className="flex items-start space-x-3 group">
                              <input type="checkbox" className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer" />
                              <label className="text-sm text-slate-600 leading-snug group-hover:text-slate-800 transition-colors">{check}</label>
                          </div>
                      ))}
                  </div>
                  
                  <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                      <p className="text-xs text-yellow-800 font-bold mb-1">Responsabilidad:</p>
                      <p className="text-xs text-yellow-700 leading-relaxed">Usted es responsable de verificar la veracidad de los hechos y la vigencia del derecho citado.</p>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};

export default DraftingAssistant;