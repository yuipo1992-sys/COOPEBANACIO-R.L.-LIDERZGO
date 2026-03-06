import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, ChevronLeft, Send, CheckCircle2, User, Building2, MessageSquare } from "lucide-react";
import { cn } from "../lib/utils";

const QUESTIONS = [
  // Liderazgo Transformacional
  { id: "transformational_1", style: "transformational", label: "Transformacional", question: "Mi líder inspira al equipo a mejorar constantemente." },
  { id: "transformational_2", style: "transformational", label: "Transformacional", question: "Motiva a los colaboradores a desarrollar nuevas ideas." },
  { id: "transformational_3", style: "transformational", label: "Transformacional", question: "Promueve el aprendizaje y el crecimiento profesional." },
  { id: "transformational_4", style: "transformational", label: "Transformacional", question: "Comunica una visión clara del futuro." },
  
  // Liderazgo Transaccional
  { id: "transactional_1", style: "transactional", label: "Transaccional", question: "Define metas claras para el equipo." },
  { id: "transactional_2", style: "transactional", label: "Transaccional", question: "Da seguimiento constante al cumplimiento de objetivos." },
  { id: "transactional_3", style: "transactional", label: "Transaccional", question: "Reconoce el buen desempeño mediante incentivos." },
  { id: "transactional_4", style: "transactional", label: "Transaccional", question: "Corrige cuando los resultados no cumplen lo esperado." },

  // Liderazgo Servidor
  { id: "servant_1", style: "servant", label: "Servidor", question: "Se preocupa por el bienestar de los colaboradores." },
  { id: "servant_2", style: "servant", label: "Servidor", question: "Escucha activamente las opiniones del equipo." },
  { id: "servant_3", style: "servant", label: "Servidor", question: "Apoya el desarrollo personal de los colaboradores." },
  { id: "servant_4", style: "servant", label: "Servidor", question: "Promueve un ambiente de respeto y confianza." },

  // Liderazgo Democrático
  { id: "democratic_1", style: "democratic", label: "Democrático", question: "Involucra al equipo en la toma de decisiones." },
  { id: "democratic_2", style: "democratic", label: "Democrático", question: "Solicita opiniones antes de tomar decisiones importantes." },
  { id: "democratic_3", style: "democratic", label: "Democrático", question: "Fomenta la participación activa del equipo." },
  { id: "democratic_4", style: "democratic", label: "Democrático", question: "Valora las ideas de los colaboradores." },

  // Liderazgo Autoritario
  { id: "authoritarian_1", style: "authoritarian", label: "Autoritario", question: "Toma decisiones sin consultar al equipo." },
  { id: "authoritarian_2", style: "authoritarian", label: "Autoritario", question: "Prefiere dar órdenes claras en lugar de discutir opciones." },
  { id: "authoritarian_3", style: "authoritarian", label: "Autoritario", question: "Controla estrictamente el trabajo del equipo." },
  { id: "authoritarian_4", style: "authoritarian", label: "Autoritario", question: "Espera que las instrucciones se cumplan sin cuestionamientos." },

  // Liderazgo Laissez-faire
  { id: "laissez_faire_1", style: "laissez_faire", label: "Laissez-faire", question: "Rara vez supervisa el trabajo del equipo." },
  { id: "laissez_faire_2", style: "laissez_faire", label: "Laissez-faire", question: "Deja que los colaboradores resuelvan problemas sin orientación." },
  { id: "laissez_faire_3", style: "laissez_faire", label: "Laissez-faire", question: "Interviene poco en las actividades del equipo." },
  { id: "laissez_faire_4", style: "laissez_faire", label: "Laissez-faire", question: "Permite que cada colaborador trabaje de manera independiente." }
];

export default function SurveyForm({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    leader_name: "",
    department: "",
    responses: {} as Record<string, number>,
    comments: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScoreChange = (id: string, score: number) => {
    setError(null);
    setFormData(prev => ({
      ...prev,
      responses: { ...prev.responses, [id]: score }
    }));
  };

  const nextStep = () => {
    if (step < QUESTIONS.length + 1) setStep(s => s + 1);
  };

  const prevStep = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    
    // Calculate averages per style
    const styles = ["transformational", "transactional", "servant", "democratic", "authoritarian", "laissez_faire"];
    const scores: Record<string, number> = {};
    
    styles.forEach(style => {
      const styleQuestions = QUESTIONS.filter(q => q.style === style);
      const sum = styleQuestions.reduce((acc, q) => acc + (formData.responses[q.id] || 0), 0);
      scores[style] = sum / styleQuestions.length;
    });

    try {
      const response = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leader_name: formData.leader_name,
          department: formData.department,
          scores,
          comments: formData.comments
        })
      });
      
      if (response.ok) {
        setIsSuccess(true);
        setTimeout(() => onComplete(), 2000);
      } else {
        const data = await response.json();
        const errorMsg = data.message ? `${data.error}: ${data.message}` : (data.error || "Error al guardar la encuesta.");
        setError(errorMsg);
      }
    } catch (error) {
      console.error("Error submitting survey:", error);
      setError("Error de conexión. Verifique su internet e intente de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <h2 className="text-2xl font-semibold text-zinc-900 mb-2">¡Encuesta Enviada!</h2>
        <p className="text-zinc-500">Gracias por tu feedback constructivo para COOPEBANACIO R.L.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Paso {step + 1} de {QUESTIONS.length + 2}
          </span>
          <div className="flex gap-1 overflow-hidden">
            {Array.from({ length: QUESTIONS.length + 2 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-300",
                  i <= step ? "bg-blue-900" : "bg-blue-100"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-bold text-zinc-900">Diagnóstico de Liderazgo</h2>
              <p className="text-zinc-500">COOPEBANACIO R.L. - Fortaleciendo nuestra cultura cooperativa</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 flex items-center gap-2">
                  <User size={16} /> Nombre del Líder a Evaluar
                </label>
                <input
                  type="text"
                  value={formData.leader_name}
                  onChange={e => setFormData(prev => ({ ...prev, leader_name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all"
                  placeholder="Nombre completo del líder"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700 flex items-center gap-2">
                  <Building2 size={16} /> Departamento / Área
                </label>
                <select
                  value={formData.department}
                  onChange={e => setFormData(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all appearance-none bg-white"
                >
                  <option value="">Seleccionar área</option>
                  <option value="Negocios">Negocios</option>
                  <option value="Financiero">Financiero</option>
                  <option value="Gerencia">Gerencia</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-sm text-zinc-600">
              <p className="font-semibold mb-1">Instrucciones:</p>
              <p>Evalúa cada afirmación basándote en tu experiencia diaria con el líder seleccionado. Tus respuestas son totalmente anónimas.</p>
            </div>

            <button
              onClick={nextStep}
              disabled={!formData.leader_name || !formData.department}
              className="w-full py-4 bg-blue-900 text-white rounded-xl font-medium hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/10"
            >
              Comenzar Evaluación <ChevronRight size={18} />
            </button>
          </motion.div>
        )}

        {QUESTIONS.map((q, i) => step === i + 1 && (
          <motion.div
            key={q.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <span className="text-zinc-400 font-medium uppercase text-xs tracking-widest">{q.label}</span>
              <h2 className="text-2xl font-semibold text-zinc-900 leading-tight">{q.question}</h2>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5].map(score => (
                <button
                  key={score}
                  onClick={() => {
                    handleScoreChange(q.id, score);
                    setTimeout(nextStep, 200);
                  }}
                  className={cn(
                    "h-14 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1",
                    formData.responses[q.id] === score
                      ? "border-blue-900 bg-blue-900 text-white"
                      : "border-blue-50 bg-white text-blue-900 hover:border-blue-200"
                  )}
                >
                  <span className="text-lg font-bold">{score}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-between text-[10px] font-bold text-zinc-400 px-1 uppercase tracking-tighter">
              <span>Totalmente en desacuerdo</span>
              <span>Totalmente de acuerdo</span>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={prevStep}
                className="flex-1 py-4 border border-zinc-200 text-zinc-600 rounded-xl font-medium hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
              >
                <ChevronLeft size={18} /> Atrás
              </button>
              <button
                onClick={nextStep}
                disabled={!formData.responses[q.id]}
                className="flex-[2] py-4 bg-blue-900 text-white rounded-xl font-medium hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/10"
              >
                Siguiente <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        ))}

        {step === QUESTIONS.length + 1 && (
          <motion.div
            key="final-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-zinc-900">Comentarios Adicionales</h2>
              <p className="text-zinc-500">¿Hay algo más que te gustaría agregar sobre el desempeño de este líder en el contexto de COOPEBANACIO?</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 flex items-center gap-2">
                <MessageSquare size={16} /> Comentarios (Opcional)
              </label>
              <textarea
                value={formData.comments}
                onChange={e => setFormData(prev => ({ ...prev, comments: e.target.value }))}
                rows={5}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition-all resize-none"
                placeholder="Comparte ejemplos específicos o sugerencias de mejora..."
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <button
                onClick={prevStep}
                className="flex-1 py-4 border border-zinc-200 text-zinc-600 rounded-xl font-medium hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
              >
                <ChevronLeft size={18} /> Atrás
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-[2] py-4 bg-blue-900 text-white rounded-xl font-medium hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/10"
              >
                {isSubmitting ? "Enviando..." : "Finalizar Diagnóstico"} <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
