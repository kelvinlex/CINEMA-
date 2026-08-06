import React, { useState } from 'react';
import { Sparkles, X, Film, Compass, MessageSquare, Bot } from 'lucide-react';

interface CineAIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMedia?: (mediaUrl: string) => void;
}

export const CineAIAssistantModal: React.FC<CineAIAssistantModalProps> = ({
  isOpen,
  onClose,
  onSelectMedia
}) => {
  const [selectedMood, setSelectedMood] = useState('épico');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  if (!isOpen) return null;

  const moods = [
    { id: 'épico', label: '🚀 Épico & Sci-Fi' },
    { id: 'engraçado', label: '😂 Comédia / Divertido' },
    { id: 'assustador', label: '😱 Terror & Suspense' },
    { id: 'emocionante', label: '🍿 Animação & Ação' }
  ];

  const handleGetRecommendations = async (mood: string) => {
    setSelectedMood(mood);
    setLoading(true);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood })
      });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (err) {
      console.error('Error fetching AI recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg bg-[#12141F] border border-purple-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        
        {/* Top Glowing Ambient */}
        <div className="absolute -top-16 -left-16 w-40 h-40 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-40 h-40 bg-cyan-600/30 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-4 border-b border-purple-900/40 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-900/50">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                CineAI Assistant 🤖✨
              </h3>
              <p className="text-xs text-purple-300">Recomendações inteligentes de filmes para assistir em grupo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg bg-neutral-900/80 hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mood Selector */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-neutral-300 mb-2">
            Qual é o clima da maratona hoje?
          </label>
          <div className="grid grid-cols-2 gap-2">
            {moods.map((m) => (
              <button
                key={m.id}
                onClick={() => handleGetRecommendations(m.id)}
                className={`px-3 py-2 rounded-xl text-xs font-medium text-left border transition-all ${
                  selectedMood === m.id
                    ? 'bg-purple-900/50 border-purple-500 text-white shadow-md shadow-purple-950/60'
                    : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
          {loading ? (
            <div className="py-8 text-center text-xs text-purple-300 flex flex-col items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-400 animate-spin" />
              <span>Consultando a inteligência cinemática da CineAI...</span>
            </div>
          ) : recommendations.length > 0 ? (
            recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-neutral-900/70 border border-neutral-800 hover:border-purple-500/50 p-3 rounded-xl flex items-center justify-between transition-all"
              >
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Film className="w-4 h-4 text-purple-400" />
                    <span>{rec.title}</span>
                  </h4>
                  <p className="text-xs text-neutral-400 mt-0.5">{rec.reason}</p>
                </div>

                {onSelectMedia && (
                  <button
                    onClick={() => {
                      onSelectMedia(rec.mediaUrl);
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white rounded-lg shadow-md whitespace-nowrap ml-2"
                  >
                    Usar na Sala
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-6 text-xs text-neutral-400">
              Clique em um dos climas acima para gerar sugestões com a IA!
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
