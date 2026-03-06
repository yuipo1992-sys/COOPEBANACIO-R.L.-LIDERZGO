import React, { useEffect, useState } from "react";
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from "recharts";
import { Users, Star, TrendingUp, MessageSquare, ArrowLeft, Sparkles, ShieldCheck, Target, Lightbulb } from "lucide-react";
import { SurveyResponse, SurveyStats } from "../types";
import { cn } from "../lib/utils";
import { GoogleGenAI } from "@google/genai";
import Markdown from "react-markdown";

const STYLES_CONFIG = {
  transformational: { label: "Transformacional", color: "#1e3a8a" },
  transactional: { label: "Transaccional", color: "#1d4ed8" },
  servant: { label: "Servidor", color: "#2563eb" },
  democratic: { label: "Democrático", color: "#3b82f6" },
  authoritarian: { label: "Autoritario", color: "#60a5fa" },
  laissez_faire: { label: "Laissez-faire", color: "#93c5fd" }
};

export default function Dashboard({ onBack }: { onBack: () => void }) {
  const [results, setResults] = useState<SurveyResponse[]>([]);
  const [stats, setStats] = useState<SurveyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resResults, resStats] = await Promise.all([
          fetch("/api/results"),
          fetch("/api/stats")
        ]);
        const resultsData = await resResults.json();
        const statsData = await resStats.json();
        setResults(resultsData);
        setStats(statsData);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const generateAiReport = async () => {
    if (!stats) return;
    setGeneratingReport(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `
        Actúa como consultor experto en liderazgo organizacional para cooperativas financieras.
        Analiza los siguientes resultados de diagnóstico de liderazgo para COOPEBANACIO R.L. (Costa Rica):
        
        Promedios por estilo (Escala 1-5):
        - Transformacional: ${stats.avg_transformational.toFixed(2)}
        - Transaccional: ${stats.avg_transactional.toFixed(2)}
        - Servidor: ${stats.avg_servant.toFixed(2)}
        - Democrático: ${stats.avg_democratic.toFixed(2)}
        - Autoritario: ${stats.avg_authoritarian.toFixed(2)}
        - Laissez-faire: ${stats.avg_laissez_faire.toFixed(2)}
        
        Total de evaluaciones: ${stats.total_responses}
        
        Genera un reporte ejecutivo en español que incluya:
        1. Perfil de Liderazgo Predominante (Descripción del estilo con mayor puntaje).
        2. Fortalezas del Liderazgo (Aspectos positivos alineados con valores cooperativos).
        3. Oportunidades de Mejora (Áreas críticas).
        4. Recomendaciones Estratégicas (Sugerencias concretas como talleres, coaching, etc.).
        
        Usa un tono profesional, constructivo y enfocado en la cultura cooperativa (solidaridad, participación, transparencia).
        Formatea la respuesta en Markdown.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{ parts: [{ text: prompt }] }]
      });
      
      setAiReport(response.text || "No se pudo generar el reporte.");
    } catch (error) {
      console.error("Error generating AI report:", error);
      setAiReport("Error al conectar con el servicio de IA.");
    } finally {
      setGeneratingReport(false);
    }
  };

  const getDominantStyle = (res: SurveyResponse) => {
    const styles = [
      { key: 'transformational', score: res.transformational },
      { key: 'transactional', score: res.transactional },
      { key: 'servant', score: res.servant },
      { key: 'democratic', score: res.democratic },
      { key: 'authoritarian', score: res.authoritarian },
      { key: 'laissez_faire', score: res.laissez_faire },
    ];
    const dominant = styles.sort((a, b) => b.score - a.score)[0];
    return STYLES_CONFIG[dominant.key as keyof typeof STYLES_CONFIG];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (!stats || stats.total_responses === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-white rounded-3xl border border-blue-50 shadow-sm">
        <div className="w-20 h-20 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center mb-6">
          <Users size={40} />
        </div>
        <h2 className="text-2xl font-bold text-blue-950 mb-2">No hay datos suficientes</h2>
        <p className="text-blue-600/60 max-w-md mb-8">Aún no se han registrado evaluaciones de liderazgo. Complete algunas encuestas para ver los resultados aquí.</p>
        <button 
          onClick={onBack}
          className="px-8 py-3 bg-blue-900 text-white rounded-xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/10"
        >
          Volver al Inicio
        </button>
      </div>
    );
  }

  const radarData = [
    { subject: 'Transformacional', A: stats.avg_transformational || 0, fullMark: 5 },
    { subject: 'Transaccional', A: stats.avg_transactional || 0, fullMark: 5 },
    { subject: 'Servidor', A: stats.avg_servant || 0, fullMark: 5 },
    { subject: 'Democrático', A: stats.avg_democratic || 0, fullMark: 5 },
    { subject: 'Autoritario', A: stats.avg_authoritarian || 0, fullMark: 5 },
    { subject: 'Laissez-faire', A: stats.avg_laissez_faire || 0, fullMark: 5 },
  ];

  const getInterpretation = (score: number) => {
    if (score >= 4.0) return { label: "Fuerte", color: "text-emerald-600 bg-emerald-50" };
    if (score >= 3.0) return { label: "Moderado", color: "text-blue-600 bg-blue-50" };
    if (score >= 2.0) return { label: "Bajo", color: "text-amber-600 bg-amber-50" };
    return { label: "Inexistente", color: "text-zinc-400 bg-zinc-50" };
  };

  const sortedStyles = stats ? Object.entries({
    transformational: stats.avg_transformational,
    transactional: stats.avg_transactional,
    servant: stats.avg_servant,
    democratic: stats.avg_democratic,
    authoritarian: stats.avg_authoritarian,
    laissez_faire: stats.avg_laissez_faire
  }).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-900 transition-colors mb-4 font-medium"
          >
            <ArrowLeft size={16} /> Volver al Inicio
          </button>
          <h1 className="text-3xl font-bold text-blue-950">Resultados COOPEBANACIO</h1>
          <p className="text-blue-600/60 font-medium">Diagnóstico organizacional de estilos de liderazgo.</p>
        </div>
        
        <button
          onClick={generateAiReport}
          disabled={generatingReport || !stats}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-900 text-white rounded-2xl font-semibold hover:bg-blue-800 transition-all disabled:opacity-50 shadow-lg shadow-blue-900/10"
        >
          {generatingReport ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Sparkles size={20} />
          )}
          {aiReport ? "Actualizar Reporte IA" : "Generar Reporte IA"}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          icon={<Users className="text-blue-600" />} 
          label="Total Evaluaciones" 
          value={stats?.total_responses || 0} 
        />
        <StatCard 
          icon={<Target className="text-emerald-600" />} 
          label="Estilo Dominante" 
          value={sortedStyles.length > 0 ? STYLES_CONFIG[sortedStyles[0][0] as keyof typeof STYLES_CONFIG].label : "-"} 
        />
        <StatCard 
          icon={<ShieldCheck className="text-amber-600" />} 
          label="Salud Liderazgo" 
          value={stats ? (stats.avg_transformational > 3.5 ? "Óptima" : "Mejorable") : "-"} 
        />
        <StatCard 
          icon={<MessageSquare className="text-purple-600" />} 
          label="Comentarios" 
          value={results.filter(r => r.comments).length} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Radar Chart */}
        <div className="bg-white p-8 rounded-3xl border border-blue-50 shadow-sm">
          <h3 className="text-xl font-bold text-blue-950 mb-6">Radar de Estilos</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#dbeafe" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#1e3a8a', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: '#60a5fa' }} />
                <Radar
                  name="Promedio"
                  dataKey="A"
                  stroke="#1e3a8a"
                  fill="#1e3a8a"
                  fillOpacity={0.15}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ranking of Styles */}
        <div className="bg-white p-8 rounded-3xl border border-blue-50 shadow-sm">
          <h3 className="text-xl font-bold text-blue-950 mb-6">Clasificación de Estilos</h3>
          <div className="space-y-4">
            {sortedStyles.map(([key, score]) => {
              const interpretation = getInterpretation(score);
              return (
                <div key={key} className="flex items-center justify-between p-4 rounded-2xl bg-blue-50/30 border border-blue-50">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: STYLES_CONFIG[key as keyof typeof STYLES_CONFIG].color }} 
                    />
                    <div>
                      <p className="font-bold text-blue-950">{STYLES_CONFIG[key as keyof typeof STYLES_CONFIG].label}</p>
                      <p className="text-xs text-blue-600/60 font-medium">Promedio: {score.toFixed(2)}</p>
                    </div>
                  </div>
                  <span className={cn("px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider", interpretation.color)}>
                    {interpretation.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI Report Section */}
      {aiReport && (
        <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-blue-900 rounded-xl flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-blue-950">Reporte Ejecutivo IA</h3>
              <p className="text-sm text-blue-600/60">Análisis basado en valores cooperativos</p>
            </div>
          </div>
          <div className="prose prose-zinc max-w-none prose-headings:text-zinc-900 prose-p:text-zinc-600 prose-strong:text-zinc-900">
            <Markdown>{aiReport}</Markdown>
          </div>
        </div>
      )}

      {/* Detailed Results by Leader */}
      <div className="bg-white p-8 rounded-3xl border border-blue-50 shadow-sm">
        <h3 className="text-xl font-bold text-blue-950 mb-6">Detalle por Líder</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-50">
                <th className="py-4 px-4 text-xs font-bold text-blue-900/40 uppercase tracking-wider">Líder</th>
                <th className="py-4 px-4 text-xs font-bold text-blue-900/40 uppercase tracking-wider">Departamento</th>
                <th className="py-4 px-4 text-xs font-bold text-blue-900/40 uppercase tracking-wider">Estilo Predominante</th>
                <th className="py-4 px-4 text-xs font-bold text-blue-900/40 uppercase tracking-wider text-right">Puntaje Máx</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {results.map((res) => {
                const dominant = getDominantStyle(res);
                const maxScore = Math.max(
                  res.transformational, res.transactional, res.servant, 
                  res.democratic, res.authoritarian, res.laissez_faire
                );
                return (
                  <tr key={res.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-4 px-4 font-bold text-blue-950">{res.leader_name}</td>
                    <td className="py-4 px-4 text-sm text-blue-600/60 font-medium">{res.department}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: dominant.color }}>
                        {dominant.label}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold text-blue-900">{maxScore.toFixed(2)}</td>
                  </tr>
                );
              })}
              {results.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-blue-400">No hay datos disponibles.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-blue-50 shadow-sm">
        <h3 className="text-xl font-bold text-blue-950 mb-6">Comentarios y Observaciones</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.filter(r => r.comments).slice(0, 6).map((res) => {
            const dominant = getDominantStyle(res);
            return (
              <div key={res.id} className="p-6 rounded-2xl bg-blue-50/30 border border-blue-50 relative">
                <MessageSquare size={16} className="absolute top-6 right-6 text-blue-200" />
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-blue-950">{res.leader_name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full text-white font-bold" style={{ backgroundColor: dominant.color }}>
                      {dominant.label}
                    </span>
                  </div>
                  <p className="text-xs text-blue-400 uppercase font-bold">{res.department}</p>
                </div>
                <p className="text-blue-900/80 italic text-sm leading-relaxed">"{res.comments}"</p>
              </div>
            );
          })}
          {results.filter(r => r.comments).length === 0 && (
            <div className="col-span-full py-12 text-center text-blue-400">
              <p>No hay comentarios registrados aún.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-blue-50 shadow-sm">
      <div className="w-10 h-10 rounded-xl bg-blue-50/50 flex items-center justify-center mb-4">
        {icon}
      </div>
      <p className="text-sm text-blue-600/60 font-medium">{label}</p>
      <p className="text-2xl font-bold text-blue-950">{value}</p>
    </div>
  );
}
