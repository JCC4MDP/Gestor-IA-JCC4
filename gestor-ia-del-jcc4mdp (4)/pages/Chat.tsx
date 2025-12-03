import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { chatWithLegalBase } from '../services/gemini';
import { ChatMessage } from '../types';
import { Send, Bot, User, Loader2, Sparkles, Paperclip, X } from 'lucide-react';
import MarkdownRenderer from '../components/MarkdownRenderer';

const Chat: React.FC = () => {
  const { sentencias, apiKey } = useApp();
  const [query, setQuery] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [history, setHistory] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hola. Soy **LexMind**, tu asistente jurídico. Puedo analizar tus sentencias cargadas o revisar documentos nuevos. ¿En qué puedo ayudarte hoy?',
      timestamp: Date.now()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !apiKey || isTyping) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: query + (file ? `\n[Archivo adjunto: ${file.name}]` : ''),
      timestamp: Date.now()
    };

    setHistory(prev => [...prev, userMsg]);
    setQuery('');
    const currentFile = file;
    setFile(null); // Clear file immediately
    setIsTyping(true);

    try {
        const apiHistory = history.map(h => ({ role: h.role, text: h.text }));
        
        const responseText = await chatWithLegalBase(apiKey, userMsg.text, sentencias, apiHistory, currentFile || undefined);
        
        const modelMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'model',
            text: responseText,
            timestamp: Date.now()
        };
        setHistory(prev => [...prev, modelMsg]);

    } catch (error) {
        console.error(error);
        const errorMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'model',
            text: "Lo siento, ocurrió un error al procesar tu consulta con la IA. Verifica tu API Key o el tamaño del archivo.",
            timestamp: Date.now()
        };
        setHistory(prev => [...prev, errorMsg]);
    } finally {
        setIsTyping(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const f = e.target.files[0];
          if (f.size > 100 * 1024 * 1024) {
              alert("El archivo es demasiado grande (Máx 100MB)");
              return;
          }
          setFile(f);
      }
  };

  const SUGGESTIONS = [
    "Mostrá sentencias de Propiedad Horizontal",
    "¿Hay fallos sobre Daños y Perjuicios recientes?",
    "Resumí los criterios sobre usucapión",
    "Analizá el archivo adjunto"
  ];

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-5xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Header */}
      <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
         <div className="flex items-center space-x-3">
            <div className="bg-emerald-100 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
                <h2 className="font-bold text-slate-800">Asistente Jurídico IA</h2>
                <p className="text-xs text-slate-500">Consulta sobre {sentencias.length} documentos indexados</p>
            </div>
         </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/30" ref={scrollRef}>
         {history.map((msg) => (
           <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                 <div className={`flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center mt-1 shadow-sm ${msg.role === 'user' ? 'bg-slate-800 ml-3' : 'bg-emerald-600 mr-3'}`}>
                    {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                 </div>
                 <div className={`p-5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                        ? 'bg-slate-800 text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                 }`}>
                    <MarkdownRenderer content={msg.text} />
                 </div>
              </div>
           </div>
         ))}
         
         {isTyping && (
           <div className="flex justify-start">
             <div className="flex items-center space-x-2 bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm ml-12">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span className="text-xs text-slate-500 font-medium">LexMind está analizando...</span>
             </div>
           </div>
         )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
         
         {history.length < 3 && (
            <div className="mb-4 flex flex-wrap gap-2 justify-center">
                {SUGGESTIONS.map(s => (
                    <button 
                        key={s} 
                        onClick={() => setQuery(s)}
                        className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full hover:bg-blue-50 hover:text-blue-600 transition-colors border border-slate-200"
                    >
                        {s}
                    </button>
                ))}
            </div>
         )}

         <form onSubmit={handleSend} className="relative flex items-end gap-2">
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileSelect}
            />
            <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`p-3 rounded-xl border transition-colors ${file ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'}`}
                title="Adjuntar archivo (PDF/Imagen)"
            >
                <Paperclip className="w-5 h-5" />
            </button>
            
            <div className="flex-1 relative">
                {file && (
                    <div className="absolute -top-10 left-0 right-0 bg-blue-50 border border-blue-100 text-blue-800 text-xs px-3 py-2 rounded-lg flex justify-between items-center">
                        <span className="truncate">Adjunto: {file.name}</span>
                        <button onClick={() => setFile(null)}><X className="w-3 h-3" /></button>
                    </div>
                )}
                <input
                    type="text"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    placeholder="Escribe tu consulta..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    disabled={isTyping}
                />
                <button 
                    type="submit"
                    disabled={(!query.trim() && !file) || isTyping}
                    className="absolute right-2 top-2 p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
         </form>
         <p className="text-[10px] text-center text-slate-400 mt-2">
            La IA puede cometer errores. Verifica la información. Soporte hasta 100MB por archivo.
         </p>
      </div>
    </div>
  );
};

export default Chat;