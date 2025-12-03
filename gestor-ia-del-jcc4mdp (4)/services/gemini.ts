import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Sentencia, CategoriaJuridica, DraftStep } from "../types";

// Helper to convert Blob/File to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const EXTRACTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    partes: { type: Type.STRING, description: "Partes involucradas (Actor vs Demandado)" },
    objeto: { type: Type.STRING, description: "Objeto del juicio" },
    expediente: { type: Type.STRING, description: "Número de expediente" },
    juez: { type: Type.STRING, description: "Nombre del Juez o Tribunal" },
    fecha: { type: Type.STRING, description: "Fecha de la sentencia (YYYY-MM-DD)" },
    tipoProceso: { type: Type.STRING, description: "Tipo de proceso (ej. Ordinario, Sumario)" },
    fuero: { type: Type.STRING, description: "Fuero (ej. Civil y Comercial)" },
    departamentoJudicial: { type: Type.STRING, description: "Departamento Judicial o Jurisdicción" },
    categoria: { 
      type: Type.STRING, 
      enum: Object.values(CategoriaJuridica),
      description: "Categoría jurídica más apropiada" 
    },
    resumenTecnico: { type: Type.STRING, description: "Resumen técnico breve de la resolución" },
    frasesClave: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Lista de 3 a 5 conceptos o frases clave"
    },
    fullTextSnippet: { type: Type.STRING, description: "Primeros 200 caracteres del texto extraído para validación" }
  },
  required: ["partes", "objeto", "categoria", "resumenTecnico", "frasesClave", "fecha"]
};

export const extractDataFromPdf = async (apiKey: string, file: File): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const filePart = await fileToGenerativePart(file);

  const prompt = `
    Actúa como un Secretario Judicial experto. Analiza el siguiente documento PDF que corresponde a una sentencia judicial o expediente.
    Extrae la información metadatos, clasifica la sentencia en una de las categorías provistas, 
    genera un resumen técnico conciso y extrae frases clave.
    
    Es CRUCIAL que extraigas la fecha real. Si no encuentras un dato específico, usa "No identificado".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
            filePart,
            { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA,
      }
    });

    const textResponse = response.text;
    if (!textResponse) throw new Error("No response from AI");
    
    return JSON.parse(textResponse);
  } catch (error) {
    console.error("Error extracting data:", error);
    throw error;
  }
};

export const chatWithLegalBase = async (
  apiKey: string, 
  query: string, 
  contextSentencias: Sentencia[],
  history: {role: 'user' | 'model', text: string}[],
  attachment?: File
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });

  const contextData = contextSentencias.map(s => ({
    id: s.id,
    caratula: s.metadata.partes,
    categoria: s.categoria,
    resumen: s.resumenTecnico,
    fecha: s.metadata.fecha,
    claves: s.frasesClave.join(", ")
  }));

  const systemInstruction = `
    Eres "LexMind AI", asistente jurídico del JCC4MDP. 
    Usa formato Markdown para tus respuestas: **negrita** para énfasis, listas para enumerar, etc.
    Sé empático, claro y profesional.
    Responde basándote en la consulta del usuario y, si aplica, en la Base de Datos de Sentencias provista en el contexto.
    Contexto Jurisprudencial: ${JSON.stringify(contextData)}
  `;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
    },
    history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
    }))
  });

  const parts: any[] = [{ text: query }];
  
  if (attachment) {
      const filePart = await fileToGenerativePart(attachment);
      parts.push(filePart);
      parts.push({ text: "Analiza el archivo adjunto en relación a mi consulta." });
  }

  const result = await chat.sendMessage({ message: parts });
  return result.text || "No pude generar una respuesta.";
};

// --- DRAFTING ASSISTANT SERVICES ---

const SECTION_DRAFT_SCHEMA: Schema = {
    type: Type.OBJECT,
    properties: {
        content: { type: Type.STRING, description: "El texto redactado de la sección en formato jurídico formal." },
        criteria: { type: Type.STRING, description: "Explicación de qué información del expediente se usó." },
        checks: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING }, 
            description: "Lista de 3-5 puntos críticos que el operador jurídico debe validar (fechas, montos, nombres)." 
        }
    },
    required: ["content", "criteria", "checks"]
};

export const generateSectionContent = async (
    apiKey: string, 
    step: DraftStep, 
    sentenciaContext: Sentencia, 
    previousStepsContent: string,
    jurisprudenceContext: Sentencia[]
): Promise<{content: string, criteria: string, checks: string[]}> => {
    const ai = new GoogleGenAI({ apiKey });

    // Filter relevant jurisprudence slightly
    const relevantDocs = jurisprudenceContext
        .filter(j => j.categoria === sentenciaContext.categoria)
        .slice(0, 3)
        .map(j => `ID: ${j.id}, Resumen: ${j.resumenTecnico}`);

    const prompt = `
        Redacta la sección "${step.title}" para la sentencia: ${sentenciaContext.metadata.partes}.
        Descripción de la sección: ${step.description}
        
        Contexto del Expediente (Texto extraído): ${sentenciaContext.fullText.substring(0, 15000)}... (truncado si es muy largo)
        
        Secciones previas ya redactadas (MANTÉN LA COHERENCIA):
        ${previousStepsContent}
        
        Jurisprudencia similar del juzgado (para estilo):
        ${JSON.stringify(relevantDocs)}
        
        Instrucciones:
        1. Redacta el contenido jurídico formal para esta sección específica.
        2. Usa estilo impersonal, ordenado y claro (Tercera persona, "VISTOS...", "CONSIDERANDO...").
        3. Explica tu criterio en el campo 'criteria'.
        4. Lista validaciones CRÍTICAS para el humano en 'checks'.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: prompt }] },
        config: { responseMimeType: "application/json", responseSchema: SECTION_DRAFT_SCHEMA }
    });

    return JSON.parse(response.text || "{}");
};