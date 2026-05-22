import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wind, Play, Pause, RotateCcw } from 'lucide-react';

interface BreathingGuideProps {
  lang?: 'en' | 'zh';
}

export default function BreathingGuide({ lang = 'en' }: BreathingGuideProps) {
  const [phase, setPhase] = useState<'Inhale' | 'Hold (Full)' | 'Exhale' | 'Hold (Empty)'>('Inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [isActive, setIsActive] = useState(true);
  const [completedCycles, setCompletedCycles] = useState(0);

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Switch phase
          setPhase((currentPhase) => {
            switch (currentPhase) {
              case 'Inhale': return 'Hold (Full)';
              case 'Hold (Full)': return 'Exhale';
              case 'Exhale': return 'Hold (Empty)';
              case 'Hold (Empty)': 
                setCompletedCycles(c => c + 1);
                return 'Inhale';
            }
          });
          return 4; // 4 seconds for box breathing
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive]);

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  const resetBreathing = () => {
    setPhase('Inhale');
    setSecondsLeft(4);
    setIsActive(true);
    setCompletedCycles(0);
  };

  // Define expansion/contraction scale based on phase
  const getScale = () => {
    switch (phase) {
      case 'Inhale': return 1.3;
      case 'Hold (Full)': return 1.3;
      case 'Exhale': return 0.85;
      case 'Hold (Empty)': return 0.85;
    }
  };

  const getPhaseTextColor = () => {
    switch (phase) {
      case 'Inhale': return 'text-[#FF4A70]';
      case 'Hold (Full)': return 'text-[#A07020]';
      case 'Exhale': return 'text-[#207AA0]';
      case 'Hold (Empty)': return 'text-[#7A50A0]';
    }
  };

  const getCircleBg = () => {
    switch (phase) {
      case 'Inhale': return 'bg-[#FFF0F3] border-[#FFADC0]';
      case 'Hold (Full)': return 'bg-[#FFFCEB] border-[#FFEB99]';
      case 'Exhale': return 'bg-[#EBFBFF] border-[#BDE8FF]';
      case 'Hold (Empty)': return 'bg-[#F9F5FF] border-[#E8D9FF]';
    }
  };

  const getEmoji = () => {
    switch (phase) {
      case 'Inhale': return '🌸';
      case 'Hold (Full)': return '✨';
      case 'Exhale': return '☁️';
      case 'Hold (Empty)': return '💗';
    }
  };

  const getPhaseDisplayName = () => {
    if (lang === 'zh') {
      switch (phase) {
        case 'Inhale': return '吸气';
        case 'Hold (Full)': return '屏息（吸满）';
        case 'Exhale': return '呼气';
        case 'Hold (Empty)': return '保持（呼空）';
      }
    }
    return phase;
  };

  return (
    <div className="flex flex-col items-center justify-between p-4 bg-white/10 rounded-3xl border-2 border-white/20 backdrop-blur-sm self-stretch my-1.5 text-[#4D2C34]">
      <div className="flex items-center justify-between w-full mb-2 text-xs">
        <span className="flex items-center gap-1 font-black uppercase tracking-wider text-[10px] text-white">
          <Wind className="w-3.5 h-3.5 text-white animate-bounce" />
          {lang === 'zh' ? '云朵温和呼吸法 ✨' : 'Puffy Marshmallow Breather 🌸'}
        </span>
        <span className="font-sans font-bold text-[#FF5C7A] bg-white border border-[#FF7E9F]/50 px-2.5 py-0.5 rounded-full text-[10px] shadow-sm">
          🎀 {lang === 'zh' ? '循环数' : 'Cycles'}: {completedCycles}
        </span>
      </div>

      <div className="relative w-36 h-36 flex items-center justify-center my-3">
        {/* Animated outer radiating pulse */}
        <AnimatePresence mode="popLayout">
          {isActive && (
            <motion.div
              key={phase}
              initial={{ scale: getScale() * 0.9, opacity: 0 }}
              animate={{ scale: getScale() * 1.15, opacity: [0.15, 0.35, 0.15] }}
              exit={{ opacity: 0 }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className={`absolute inset-0 rounded-full border-2 border-dashed border-white/60`}
            />
          )}
        </AnimatePresence>

        {/* Dynamic Breathing Circle */}
        <motion.div
          animate={{ scale: getScale() }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className={`w-24 h-24 rounded-full border-3 flex flex-col items-center justify-center shadow-md transition-all duration-1000 ${getCircleBg()}`}
        >
          <span className="text-xl leading-none mb-0.5">{getEmoji()}</span>
          <div className="text-2xl font-rounded font-black text-[#4D2C34]">
            {secondsLeft}s
          </div>
          <p className={`text-[9px] uppercase font-black tracking-widest text-center max-w-[80px] leading-tight transition-colors duration-1000 ${getPhaseTextColor()}`}>
            {getPhaseDisplayName()}
          </p>
        </motion.div>
      </div>

      <div className="text-center mb-3 min-h-[30px] px-3">
        <p className="text-xs text-white font-semibold italic drop-shadow-sm">
          {lang === 'zh' ? (
            <>
              {phase === 'Inhale' && '"慢慢吸入温柔、宁静的光芒..."'}
              {phase === 'Hold (Full)' && '"将闪动的星尘留在你的呼吸中..."'}
              {phase === 'Exhale' && '"放下等待回复、催促简讯的执念..."'}
              {phase === 'Hold (Empty)' && '"安心留在这里，感受最棒的自己..."'}
            </>
          ) : (
            <>
              {phase === 'Inhale' && '"Slowly sip in sweet, calming light..."'}
              {phase === 'Hold (Full)' && '"Hold the sparkling stardust inside..."'}
              {phase === 'Exhale' && '"Release the urge to force their phone..."'}
              {phase === 'Hold (Empty)' && '"Rest right here in complete safety..."'}
            </>
          )}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          id="btn-breathing-toggle"
          onClick={toggleActive}
          className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all border-2 border-[#4D2C34] shadow-[1.5px_1.5px_0_#4D2C34] cursor-pointer ${
            isActive
              ? 'bg-white text-[#FF5C7A] hover:bg-[#FFF0F2]'
              : 'bg-[#FF9EB5] text-white hover:bg-[#FF7E9F]'
          }`}
        >
          {isActive ? <Pause className="w-3 h-3 stroke-3" /> : <Play className="w-3 h-3 stroke-3" />}
          {isActive ? (lang === 'zh' ? '暂停' : 'Pause') : (lang === 'zh' ? '继续' : 'Resume')}
        </button>

        <button
          id="btn-breathing-reset"
          onClick={resetBreathing}
          className="p-1.5 rounded-full bg-white/20 border border-white/30 text-white hover:bg-white/35 transition-colors cursor-pointer"
          title={lang === 'zh' ? '重新开始' : 'Reset sequence'}
        >
          <RotateCcw className="w-3.5 h-3.5 stroke-2" />
        </button>
      </div>
    </div>
  );
}
