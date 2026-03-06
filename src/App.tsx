import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ClipboardList, BarChart3, ShieldCheck, Users2, ArrowRight, Zap } from "lucide-react";
import SurveyForm from "./components/SurveyForm";
import Dashboard from "./components/Dashboard";
import { cn } from "./lib/utils";

type View = "landing" | "survey" | "dashboard";

export default function App() {
  const [view, setView] = useState<View>("landing");

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setView("landing")}
          >
            <div className="w-8 h-8 bg-blue-900 rounded-lg flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-blue-900">COOPEBANACIO R.L.</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView("dashboard")}
              className="text-sm font-medium text-zinc-600 hover:text-blue-900 transition-colors"
            >
              Resultados
            </button>
            <button 
              onClick={() => setView("survey")}
              className="px-4 py-2 bg-blue-900 text-white text-sm font-medium rounded-full hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/20"
            >
              Diagnóstico
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-32 px-6 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {view === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-24"
            >
              {/* Hero Section */}
              <div className="text-center max-w-3xl mx-auto space-y-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-xs font-semibold uppercase tracking-wider"
                >
                  <ShieldCheck size={14} /> Gestión de Talento Humano
                </motion.div>
                
                <h1 className="text-6xl md:text-7xl font-bold tracking-tight text-blue-950 leading-[1.1]">
                  Diagnóstico de <span className="text-blue-600">Liderazgo</span> Cooperativo.
                </h1>
                
                <p className="text-xl text-zinc-500 leading-relaxed max-w-2xl mx-auto">
                  Fortaleciendo la cultura de COOPEBANACIO R.L. a través del análisis de estilos de liderazgo y feedback constructivo.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button
                    onClick={() => setView("survey")}
                    className="w-full sm:w-auto px-8 py-4 bg-blue-900 text-white rounded-2xl font-semibold hover:bg-blue-800 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-blue-900/20"
                  >
                    Iniciar Diagnóstico <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => setView("dashboard")}
                    className="w-full sm:w-auto px-8 py-4 bg-white text-blue-900 border border-blue-100 rounded-2xl font-semibold hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                  >
                    Ver Resultados <BarChart3 size={20} />
                  </button>
                </div>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FeatureCard 
                  icon={<ClipboardList className="text-zinc-900" />}
                  title="Encuestas Ágiles"
                  description="Diseñadas para ser completadas en menos de 3 minutos, maximizando la tasa de respuesta."
                />
                <FeatureCard 
                  icon={<BarChart3 className="text-zinc-900" />}
                  title="Análisis en Tiempo Real"
                  description="Visualiza tendencias y áreas de oportunidad al instante con dashboards interactivos."
                />
                <FeatureCard 
                  icon={<Users2 className="text-zinc-900" />}
                  title="Cultura de Feedback"
                  description="Fomenta un ambiente de transparencia y mejora continua en todos los niveles."
                />
              </div>

              {/* Social Proof / Trust */}
              <div className="pt-12 pb-24 border-t border-zinc-100">
                <p className="text-center text-sm font-medium text-zinc-400 uppercase tracking-widest mb-8">
                  Confianza y Transparencia
                </p>
                <div className="flex flex-wrap justify-center gap-12 opacity-40 grayscale">
                  <span className="text-2xl font-bold">EMPRESA A</span>
                  <span className="text-2xl font-bold">EMPRESA B</span>
                  <span className="text-2xl font-bold">EMPRESA C</span>
                  <span className="text-2xl font-bold">EMPRESA D</span>
                </div>
              </div>
            </motion.div>
          )}

          {view === "survey" && (
            <motion.div
              key="survey"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <SurveyForm onComplete={() => setView("dashboard")} />
            </motion.div>
          )}

          {view === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Dashboard onBack={() => setView("landing")} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-100 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Liderazgo360</span>
          </div>
          <p className="text-zinc-400 text-sm">
            © 2024 Liderazgo360. Todos los derechos reservados.
          </p>
          <div className="flex gap-6 text-sm font-medium text-zinc-400">
            <a href="#" className="hover:text-zinc-900 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Términos</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Soporte</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-8 bg-white rounded-3xl border border-blue-50 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 transition-all group">
      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform text-blue-900">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-blue-950 mb-3">{title}</h3>
      <p className="text-zinc-500 leading-relaxed">{description}</p>
    </div>
  );
}
