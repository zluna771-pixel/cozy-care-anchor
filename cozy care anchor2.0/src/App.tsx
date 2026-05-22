import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AcceptanceEntry, TabType, ImpulseStage } from './types';
import ImpulseInterceptor from './components/ImpulseInterceptor';
import ImpermanenceLog from './components/ImpermanenceLog';
import ZenStacker from './components/ZenStacker';
import { ShieldAlert, Heart, Gamepad2, Stars } from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState<'en' | 'zh'>(() => {
    try {
      const saved = localStorage.getItem('anchor_lang');
      return (saved === 'zh' || saved === 'en') ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [activeTab, setActiveTab] = useState<TabType>('interceptor');

  // State definitions matching user mockup, with type safety
  const [impulseStage, setImpulseStage] = useState<ImpulseStage>('idle');
  const [countdown, setCountdown] = useState<number>(30);
  const [unsentMessage, setUnsentMessage] = useState<string>('');

  const [acceptanceLog, setAcceptanceLog] = useState<AcceptanceEntry[]>(() => {
    try {
      const saved = localStorage.getItem('anchor_acceptance_log');
      if (saved) return JSON.parse(saved);
    } catch {
      // Safe sandbox fallback
    }

    // Default entry based on language
    return [
      {
        id: 1,
        text: "A connection changing shape doesn't mean I am failing. I am whole on my own. / 关系的流动并不等于我的失败，我本身就是圆满的。",
        date: "🌸 Self-Love"
      }
    ];
  });

  const [newAcceptance, setNewAcceptance] = useState<string>('');

  // Keep state synced inside localStorage
  useEffect(() => {
    localStorage.setItem('anchor_acceptance_log', JSON.stringify(acceptanceLog));
  }, [acceptanceLog]);

  useEffect(() => {
    localStorage.setItem('anchor_lang', lang);
  }, [lang]);

  return (
    <div className="bg-[#FCEDF1] text-[#4D2C34] min-h-screen antialiased flex flex-col justify-between selection:bg-[#FF7E9F]/20 font-sans relative overflow-x-hidden">
      {/* Outer elegant subtle ambient lighting background */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,rgba(255,126,159,0.15),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(255,182,193,0.2),transparent_45%)]" />

      {/* Floating background cute shapes for cartoon environment */}
      <div className="absolute top-[12%] -left-8 w-16 h-16 rounded-full bg-white/40 blur-sm pointer-events-none animate-pulse" />
      <div className="absolute bottom-[20%] -right-10 w-24 h-24 rounded-full bg-[#FFE3E8]/70 blur-md pointer-events-none" />

      {/* Floating Language Option at Top Right */}
      <div className="absolute top-4 right-4 z-50">
        <button
          id="btn-language-toggle"
          onClick={() => setLang((prev) => (prev === 'en' ? 'zh' : 'en'))}
          className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FCEDF1] text-[#FF5C7A] text-xs font-semibold uppercase tracking-wider border-2.5 border-[#4D2C34] shadow-[3px_3px_0_#4D2C34] hover:scale-[1.03] active:translate-y-0.5 active:shadow-none font-rounded border-dashed cursor-pointer flex items-center gap-1.5 transition-all text-[11px]"
        >
          <span>🌐</span>
          <span>{lang === 'en' ? 'EN / 中文' : '中文 / EN'}</span>
        </button>
      </div>

      <div className="max-w-md mx-auto w-full px-4 py-6 min-h-screen flex flex-col justify-between select-none relative z-10">
        
        {/* Header Applet */}
        <header className="text-center py-2 flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FF7E9F] mb-2.5 border-2.5 border-[#4D2C34] shadow-[3px_3px_0_#4D2C34] transform hover:rotate-12 transition-transform cursor-pointer">
            <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
          </div>
          <h1 className="text-2xl font-rounded font-extrabold text-[#4D2C34] tracking-tight flex items-center justify-center gap-1.5">
            <span>{lang === 'zh' ? '暖心自爱锚点' : 'Cozy Care Anchor'}</span> 
            <span className="text-xs bg-[#FFF3F5] text-[#FF5C7A] border-2 border-[#4D2C34] px-2 py-0.5 rounded-full shadow-[2px_2px_0_#4D2C34] font-black">v2 🌸</span>
          </h1>
          <p className="text-xs text-[#8F6A74] font-semibold mt-1.5 max-w-[290px] leading-relaxed">
            {lang === 'zh'
              ? '等消息等得好心慌？深呼吸、叠叠香甜马卡龙，用温柔心灵护着高贵的自己吧 ✨'
              : 'Stuck in the waiting loop? Breathe deeply, stack some stones, and preserve your soft heart ✨'}
          </p>
        </header>

        {/* Central Workspace */}
        <main className="flex-grow flex flex-col justify-center my-3">
          <div className={`rounded-3xl p-5 border-3 border-[#4D2C34] shadow-[6px_6px_0_#4D2C34] min-h-[470px] flex flex-col justify-between transition-all duration-300 ${
            activeTab === 'interceptor'
              ? 'bg-[#FF7E9F] text-[#FFF0F2]'
              : 'bg-white text-[#4D2C34]'
          }`}>
            
            <AnimatePresence mode="wait">
              {activeTab === 'interceptor' && (
                <motion.div
                  key="interceptor"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.15 }}
                  className="flex-grow flex flex-col justify-between"
                >
                  <ImpulseInterceptor
                    impulseStage={impulseStage}
                    setImpulseStage={setImpulseStage}
                    countdown={countdown}
                    setCountdown={setCountdown}
                    unsentMessage={unsentMessage}
                    setUnsentMessage={setUnsentMessage}
                    lang={lang}
                  />
                </motion.div>
              )}

              {activeTab === 'impermanence' && (
                <motion.div
                  key="impermanence"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.15 }}
                  className="flex-grow flex flex-col justify-between"
                >
                  <ImpermanenceLog
                    acceptanceLog={acceptanceLog}
                    setAcceptanceLog={setAcceptanceLog}
                    newAcceptance={newAcceptance}
                    setNewAcceptance={setNewAcceptance}
                    lang={lang}
                  />
                </motion.div>
              )}

              {activeTab === 'play' && (
                <motion.div
                  key="play"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.15 }}
                  className="flex-grow flex flex-col justify-between"
                >
                  <ZenStacker lang={lang} />
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </main>

        {/* Global Navigation Menu */}
        <nav className="bg-white border-3 border-[#4D2C34] p-1.5 rounded-2xl flex justify-between gap-1 shadow-[4px_4px_0_#4D2C34] mt-1.5">
          <button
            id="nav-tab-interceptor"
            onClick={() => {
              setActiveTab('interceptor');
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'interceptor'
                ? 'bg-[#FF7E9F] text-white border-2 border-[#4D2C34] shadow-[2.5px_2.5px_0_#4D2C34]'
                : 'text-[#8F6A74] hover:text-[#FF7E9F]'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{lang === 'zh' ? '🎀 冲动隔离' : '🎀 Intercept'}</span>
          </button>

          <button
            id="nav-tab-impermanence"
            onClick={() => {
              setActiveTab('impermanence');
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'impermanence'
                ? 'bg-[#FF9EB5] text-white border-2 border-[#4D2C34] shadow-[2.5px_2.5px_0_#4D2C34]'
                : 'text-[#8F6A74] hover:text-[#FF7E9F]'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>{lang === 'zh' ? '🌸 自爱叮咛' : '🌸 Wisdom'}</span>
          </button>

          <button
            id="nav-tab-play"
            onClick={() => {
              setActiveTab('play');
            }}
            className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'play'
                ? 'bg-[#FFB7B2] text-white border-2 border-[#4D2C34] shadow-[2.5px_2.5px_0_#4D2C34]'
                : 'text-[#8F6A74] hover:text-[#FF7E9F]'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>{lang === 'zh' ? '🎮 趣动解压' : '🎮 Cozy Play'}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
