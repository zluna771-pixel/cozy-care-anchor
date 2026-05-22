import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2, RotateCcw, Target, Sparkles, Heart } from 'lucide-react';

interface ZenStackerProps {
  lang?: 'en' | 'zh';
}

interface Pebble {
  x: number;
  width: number;
  color: string;
  word: string;
}

const SERENE_WORDS_EN = [
  "Dignity 🎀", "Self-Love 🌸", "Patience 🐱", "My Space 🦄", "Gorgeous ✨", 
  "Sovereignty 🍬", "Confidence 👑", "Soft Wave 🌊", "Silence ☁️", "Coffee Break ☕",
  "Warm Sunshine ☀️", "Live Boldly 💖", "Centered Mood 🧘‍♀️", "My Rules 💅",
  "Still Whole 🌟", "Just Breathe 💨", "My Vibe 🎨", "Peaceful Mind 🌸"
];

const SERENE_WORDS_ZH = [
  "优雅高贵 🎀", "自尊自爱 🌸", "宁静耐心 🐱", "独立自主 🦄", "美丽迷人 ✨", 
  "主权满格 🍬", "自信女王 👑", "温柔波浪 🌊", "心无挂碍 ☁️", "咖啡时光 ☕",
  "明媚千阳 ☀️", "独立绽放 💖", "优雅自得 🧘‍♀️", "我的主宰 💅",
  "依然圆满 🌟", "深呼吸 💨", "仙女本仙 🎨", "灵魂安宁 🌸"
];

const PEBBLE_COLORS = [
  "#FF7E9F", // Strawberry Bubblegum
  "#FFEB99", // Soft Banana Cream
  "#FFC2A8", // Macaron Peach
  "#E1C4FF", // Lavender Marshmallow
  "#AEE1FC", // Bubblegum Sky Blue
];

export default function ZenStacker({ lang = 'en' }: ZenStackerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('zen_stacker_highscore');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [feedbackMsg, setFeedbackMsg] = useState<string>(
    lang === 'zh' ? "点击屏幕让马卡龙降落对齐吧！" : "Tap to stack the cute macaron stones!"
  );

  const SereneWords = lang === 'zh' ? SERENE_WORDS_ZH : SERENE_WORDS_EN;

  // Game loop variables managed via refs to avoid React re-render lag during high FPS Canvas updates
  const stateRef = useRef({
    currentPebbleX: 50,
    currentPebbleWidth: 100,
    currentPebbleSpeed: 2.5,
    direction: 1, // 1 for right, -1 for left
    stackedPebbles: [] as Pebble[],
    strikes: 0,
    cameraYOffset: 0,
    targetCameraYOffset: 0
  });

  // Load initial stack
  const resetGame = () => {
    const canvas = canvasRef.current;
    const width = canvas ? canvas.width : 320;
    
    stateRef.current = {
      currentPebbleX: (width - 100) / 2,
      currentPebbleWidth: 110,
      currentPebbleSpeed: 3.2,
      direction: 1,
      stackedPebbles: [
        {
          x: (width - 130) / 2,
          width: 130,
          color: "#4D2C34", // Cherry Wood foundation
          word: lang === 'zh' ? "🎀 优雅自尊之基" : "🎀 Self Foundation"
        }
      ],
      strikes: 0,
      cameraYOffset: 0,
      targetCameraYOffset: 0
    };
    
    setScore(0);
    setGameState('playing');
    setFeedbackMsg(lang === 'zh' ? "保持专注，开始叠盖！🌸" : "Keep your focus, babe. Tap to stack! 🌸");
  };

  // Update high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      try {
        localStorage.setItem('zen_stacker_highscore', score.toString());
      } catch (e) {
        // Safe sandbox fallback
      }
    }
  }, [score, highScore]);

  // Main Canvas Render and Game Loop
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    };
    
    handleResize();

    const loop = () => {
      if (!ctx || !canvas) return;

      const logicalWidth = canvas.width / (window.devicePixelRatio || 1);
      const logicalHeight = canvas.height / (window.devicePixelRatio || 1);

      // 1. Cute clear strawberry-wash background
      ctx.fillStyle = "#FFF0F3";
      ctx.fillRect(0, 0, logicalWidth, logicalHeight);

      // Draw sweet pink grid lines for notebook cartoon feel
      ctx.strokeStyle = "#FFDCE3";
      ctx.lineWidth = 1;
      for (let i = 20; i < logicalWidth; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, logicalHeight);
        ctx.stroke();
      }
      for (let j = 20; j < logicalHeight; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(logicalWidth, j);
        ctx.stroke();
      }

      // Smooth camera pan
      const state = stateRef.current;
      state.cameraYOffset += (state.targetCameraYOffset - state.cameraYOffset) * 0.1;

      // 2. Draw Stacked Pebbles
      const pebbleHeight = 24;
      const groundY = logicalHeight - 40;

      // Draw cute pedestal barrier
      ctx.fillStyle = "#FFAFC0";
      ctx.fillRect(20, groundY + 10, logicalWidth - 40, 20);
      ctx.strokeStyle = "#4D2C34";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, groundY + 10, logicalWidth - 40, 20);

      // Draw stacked blocks
      state.stackedPebbles.forEach((pebble, index) => {
        const yPos = groundY - index * pebbleHeight + state.cameraYOffset;
        
        ctx.fillStyle = pebble.color;
        ctx.beginPath();
        // Thick rounded corners for a chubby marshmallow stone appearance
        const radius = 10;
        ctx.roundRect(pebble.x, yPos, pebble.width, pebbleHeight - 2, radius);
        ctx.fill();
        
        // Cartoon style outline!
        ctx.strokeStyle = "#4D2C34";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Label on pebble for distraction
        ctx.fillStyle = "#4D2C34";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pebble.word, pebble.x + pebble.width / 2, yPos + (pebbleHeight / 2) - 1);
      });

      // 3. Move and Draw Current active Pebble (if playing)
      if (gameState === 'playing') {
        const nextY = groundY - state.stackedPebbles.length * pebbleHeight + state.cameraYOffset;

        // Move active pebble
        state.currentPebbleX += state.currentPebbleSpeed * state.direction;

        // Boundary bounce
        if (state.currentPebbleX + state.currentPebbleWidth >= logicalWidth - 10) {
          state.currentPebbleX = logicalWidth - 10 - state.currentPebbleWidth;
          state.direction = -1;
        } else if (state.currentPebbleX <= 10) {
          state.currentPebbleX = 10;
          state.direction = 1;
        }

        // Draw active floating pebble at top with sweet pink
        ctx.fillStyle = "#FF7E9F";
        ctx.beginPath();
        ctx.roundRect(state.currentPebbleX, nextY, state.currentPebbleWidth, pebbleHeight - 2, 10);
        ctx.fill();
        
        ctx.strokeStyle = "#4D2C34";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(lang === 'zh' ? "点按下方或屏幕降落 🐱" : "TAP OR DROP! 🐱", state.currentPebbleX + state.currentPebbleWidth / 2, nextY + (pebbleHeight / 2) - 1);
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [gameState, lang]);

  // Drop Event
  const handleDrop = () => {
    if (gameState !== 'playing') return;

    const state = stateRef.current;
    const lastPebble = state.stackedPebbles[state.stackedPebbles.length - 1];
    
    const dropLeft = state.currentPebbleX;
    const dropRight = state.currentPebbleX + state.currentPebbleWidth;
    const targetLeft = lastPebble.x;
    const targetRight = lastPebble.x + lastPebble.width;

    // Calculate overlap
    const overlapLeft = Math.max(dropLeft, targetLeft);
    const overlapRight = Math.min(dropRight, targetRight);
    const overlapWidth = overlapRight - overlapLeft;

    if (overlapWidth > 8) {
      // SUCCESSFUL STACK
      const chosenWord = SereneWords[Math.floor(Math.random() * SereneWords.length)];
      const chosenColor = PEBBLE_COLORS[state.stackedPebbles.length % PEBBLE_COLORS.length];

      // Add to stack with sliced dimensions
      const newPebble: Pebble = {
        x: overlapLeft,
        width: overlapWidth,
        color: chosenColor,
        word: chosenWord
      };

      state.stackedPebbles.push(newPebble);
      
      // Update next pebble width to the new sliced width
      state.currentPebbleWidth = overlapWidth;
      
      // Increase speed slightly for challenging distraction
      state.currentPebbleSpeed = Math.min(6.5, state.currentPebbleSpeed + 0.22);

      // Adjust camera to slide stack down once we stack past height 5
      if (state.stackedPebbles.length > 5) {
        state.targetCameraYOffset = (state.stackedPebbles.length - 5) * 24;
      }

      const scoreIncr = state.stackedPebbles.length - 1;
      setScore(scoreIncr);

      const motivationPhrases = lang === 'zh' ? [
        "棒！堆叠成功！🌸",
        `守护契合: "${chosenWord}" 🎀`,
        "你简直是自尊稳定的大神！🐱",
        "保持平衡中，心率回归平稳 ✨",
        "谁在乎对方看不看手机？看看叠得多高！🍦",
        "独立快乐主权已占领高峰！👑"
      ] : [
        "Yay! Perfectly stacked! 🌸",
        `Aligned: "${chosenWord}" 🎀`,
        "You're a master of balance! 🐱",
        "Your heart remains stable ✨",
        "Who cares about his phone? Look at this tower! 🍦",
        "Sovereign power achieved! 👑"
      ];
      setFeedbackMsg(motivationPhrases[Math.floor(Math.random() * motivationPhrases.length)]);
    } else {
      // MISSED COMPLETE OVERLAP
      state.strikes += 1;
      
      if (state.strikes >= 2) {
        setGameState('gameover');
        setFeedbackMsg(
          lang === 'zh' 
            ? "噢！高楼倾斜不小心倒塌啦，贴贴仙女！咱们重新叠过 🐱" 
            : "Oh! The stones fell down, sweetie! Let's build again 🐱"
        );
      } else {
        setFeedbackMsg(lang === 'zh' ? "哎呀！切掉了一点点。握紧圆心！🌸" : "Oops! Slipped off a bit. Keep your center! 🌸");
        state.currentPebbleWidth = Math.max(40, lastPebble.width * 0.82);
      }
    }
  };

  return (
    <div className="flex flex-col flex-grow justify-between min-h-[440px] space-y-3.5">
      {/* Header Meta */}
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase tracking-widest text-[#FF5C7A] font-black flex items-center gap-1">
            <Gamepad2 className="w-3.5 h-3.5 text-[#FF7E9F]" />
            {lang === 'zh' ? '注意力急救区 🐾' : 'Cognitive Redirector'}
          </span>
          <h2 className="text-base font-rounded font-extrabold text-[#4D2C34] tracking-tight">
            {lang === 'zh' ? '🌸 叠叠马卡龙解压 🍬' : '🌸 Macaron Stacker 🍬'}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-[#FFF3F5] border-2 border-[#4D2C34] py-1 px-2.5 rounded-xl text-right shadow-[1.5px_1.5px_0_#4D2C34]">
            <span className="text-[8px] text-[#FF7E9F] uppercase tracking-widest block font-black leading-none">
              {lang === 'zh' ? '最高' : 'Best'}
            </span>
            <span className="text-xs font-mono font-black text-[#4D2C34]">{highScore}</span>
          </div>
          <div className="bg-[#FF7E9F] border-2 border-[#4D2C34] py-1 px-3 rounded-xl text-right text-white shadow-[1.5px_1.5px_0_#4D2C34]">
            <span className="text-[8px] text-white opacity-80 uppercase tracking-widest block font-black leading-none">
              {lang === 'zh' ? '当前' : 'Stack'}
            </span>
            <span className="text-xs font-mono font-black text-white">{score}</span>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#8F6A74] leading-relaxed font-semibold">
        {lang === 'zh'
          ? "反复刷新等微信回复会极度消耗仙女的元气。快打破魔咒！亲手叠起这些香甜软糯的马卡龙，给焦虑、无处安放的小手找点有趣的活做吧 🎀"
          : "Counting the long minutes for a text notification captures your gorgeous energy. Break the spell! Stack these sweet river macaron stones to ground your nervous hands 🎀"}
      </p>

      {/* Main Interactive Canvas Screen */}
      <div className="relative flex-grow flex flex-col justify-center bg-white border-3 border-[#4D2C34] rounded-2xl overflow-hidden h-[240px] shadow-[4px_4px_0_#4D2C34] select-none">
        <canvas 
          ref={canvasRef} 
          onClick={gameState === 'playing' ? handleDrop : undefined}
          className="absolute inset-0 w-full h-full cursor-pointer touch-none"
        />

        <AnimatePresence mode="wait">
          {gameState === 'start' && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 p-4 text-center bg-white border-2 border-[#4D2C34] rounded-2xl mx-6 space-y-3 shadow-md"
            >
              <div className="w-10 h-10 rounded-full bg-[#FCEDF1] flex items-center justify-center mx-auto text-[#FF7E9F] border border-[#FFD0D8]">
                <Target className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#4D2C34]">
                  {lang === 'zh' ? '完美对齐 & 轻敲落下！' : 'Align & Tap!'}
                </h3>
                <p className="text-[11px] text-[#8F6A74] max-w-xs mx-auto leading-relaxed font-semibold">
                  {lang === 'zh'
                    ? '让前后摇摆的香甜马卡龙正好落在下方的石堆上，搭建最高最稳健的自爱防护古堡！🐱'
                    : 'Drop the swinging macaron right on top of the stack. Build the cutest stable shelter! 🐱'}
                </p>
              </div>
              <button
                id="btn-start-stacker"
                onClick={resetGame}
                className="w-full py-2.5 bg-[#FF7E9F] hover:bg-[#FF9EB5] text-white text-[11px] font-black uppercase tracking-widest rounded-xl border-2 border-[#4D2C34] shadow-[2.5px_2.5px_0_#4D2C34] cursor-pointer"
              >
                {lang === 'zh' ? '开始玩耍！🌸' : "Let's Play! 🌸"}
              </button>
            </motion.div>
          )}

          {gameState === 'gameover' && (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 p-4 text-center bg-white border-2 border-[#4D2C34] rounded-2xl mx-6 space-y-3 shadow-md"
            >
              <div className="w-10 h-10 rounded-full bg-[#FFF0F3] flex items-center justify-center mx-auto border border-[#FFD0D8]">
                <span className="text-2xl">🐱</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#FF5C7A]">
                  {lang === 'zh' ? '倒地也是可爱的！' : 'Sweet Tumble!'}
                </h3>
                <p className="text-[11px] text-[#8F6A74] leading-relaxed font-semibold">
                  {lang === 'zh'
                    ? `你成功叠起了 ${score} 层马卡龙！就像你的尊严底线，任何时候你都可以自己去摆正、对准、堆砌、昂首挺胸！`
                    : `You stacked ${score} macarons high! Just like your boundaries, you can always build, align, slice, and stand incredibly tall and sweet.`}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  id="btn-retry-stacker"
                  onClick={resetGame}
                  className="flex-1 py-2.5 bg-[#FF7E9F] hover:bg-[#FF9EB5] text-white text-[10px] font-black uppercase tracking-widest rounded-xl border-2 border-[#4D2C34] shadow-[2.5px_2.5px_0_#4D2C34] cursor-pointer flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5 stroke-[3px]" />
                  {lang === 'zh' ? '再叠一局 🍭' : 'Play Again 🍭'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Tap Trigger Button Overlay for better accessibility */}
        {gameState === 'playing' && (
          <div className="absolute bottom-2.5 inset-x-2.5 z-10 pointer-events-none flex justify-center">
            <button
              id="btn-drop-pebble"
              onClick={handleDrop}
              className="pointer-events-auto px-5 py-2 rounded-full bg-[#FF7E9F] text-white text-[10px] font-extrabold uppercase tracking-widest shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer border-2 border-[#4D2C34]"
            >
              {lang === 'zh' ? '降落 🍡' : 'Drop Stone 🍡'}
            </button>
          </div>
        )}
      </div>

      {/* Control Feedback info */}
      <div className="bg-white border-2 border-[#4D2C34] px-4 py-2.5 rounded-2xl text-center flex items-center justify-center gap-1.5 shadow-[2px_2px_0_#4D2C34]">
        <Sparkles className="w-4 h-4 text-[#FF7E9F] shrink-0 animate-pulse" />
        <span className="text-[11px] font-bold text-[#4D2C34] tracking-tight">{feedbackMsg}</span>
      </div>
    </div>
  );
}
