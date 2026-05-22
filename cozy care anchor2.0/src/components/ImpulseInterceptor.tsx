import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ImpulseStage } from '../types';
import { Heart, Sparkles, Send, RotateCcw, ShieldAlert, Check } from 'lucide-react';
import BreathingGuide from './BreathingGuide';

interface ImpulseInterceptorProps {
  impulseStage: ImpulseStage;
  setImpulseStage: (stage: ImpulseStage) => void;
  countdown: number;
  setCountdown: (sec: number) => void;
  unsentMessage: string;
  setUnsentMessage: (msg: string) => void;
  lang?: 'en' | 'zh';
}

const SHIFTING_WISDOM_EN = [
  "If they wanted to reach out, they would. Protect your peace first! 🌸",
  "Dignity is adorable. Pour that love back into your own life! 🐱",
  "A quiet reply or quiet silence is their answer. Let it be, gorgeous! ✨",
  "You are a absolute pearl, with or without their text vibration! 🎀",
  "No begging, no chasing, no overthinking. Play a sweet stack instead! 🍬"
];

const SHIFTING_WISDOM_ZH = [
  "如果他真的很想找你，他早就发消息啦。先保护好自己的快乐吧！🌸",
  "优雅与尊严最迷人啦。把这份爱双倍倒回你自己的生活里！🐱",
  "敷衍的回应，或者无声的沉默，其实就是答案。放手吧，宝子！✨",
  "不管他们回不回，你都是一颗闪闪发光、独一无二的稀世珍珠！🎀",
  "不卑不亢，不追不问。深呼吸，去叠一叠超治愈的马卡龙吧！🍬"
];

export default function ImpulseInterceptor({
  impulseStage,
  setImpulseStage,
  countdown,
  setCountdown,
  unsentMessage,
  setUnsentMessage,
  lang = 'en'
}: ImpulseInterceptorProps) {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [customPhoto, setCustomPhoto] = useState<string>(() => {
    try {
      return localStorage.getItem('anchor_custom_photo') || '';
    } catch {
      return '';
    }
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        img.onload = () => {
          // Downscale to max 280px for perfect profile circle representation & localStorage quota safety
          const canvas = document.createElement('canvas');
          const maxDim = 280;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            try {
              const compressedBase64 = canvas.toDataURL('image/jpeg', 0.85);
              setCustomPhoto(compressedBase64);
              localStorage.setItem('anchor_custom_photo', compressedBase64);
            } catch (err) {
              console.warn("Storage write limit or issue occurred:", err);
            }
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomPhoto('');
    try {
      localStorage.removeItem('anchor_custom_photo');
    } catch {}
  };

  const wisdomList = lang === 'zh' ? SHIFTING_WISDOM_ZH : SHIFTING_WISDOM_EN;

  // Change quote during countdown phase
  useEffect(() => {
    if (impulseStage === 'countdown') {
      const interval = setInterval(() => {
        setQuoteIndex((prev) => (prev + 1) % wisdomList.length);
      }, 7000);
      return () => clearInterval(interval);
    }
  }, [impulseStage, wisdomList.length]);

  // Countdown clock logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (impulseStage === 'countdown' && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (impulseStage === 'countdown' && countdown === 0) {
      setImpulseStage('typing');
    }
    return () => clearTimeout(timer);
  }, [impulseStage, countdown, setCountdown, setImpulseStage]);

  const triggerInterceptor = () => {
    setCountdown(30);
    setQuoteIndex(0);
    setImpulseStage('countdown');
  };

  const handleVaporizeMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setImpulseStage('sent');
    setUnsentMessage('');
  };

  return (
    <div className="flex flex-col h-full flex-grow justify-between min-h-[440px]">
      <AnimatePresence mode="wait">
        {impulseStage === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex flex-col flex-grow items-center justify-center text-center py-6 my-auto space-y-6"
          >
            <div className="space-y-3 w-full">
              {/* Photo Upload Area */}
              <div className="relative group mx-auto w-24 h-24 flex flex-col items-center justify-center font-sans">
                <input
                  type="file"
                  id="anchor-photo-input"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <button
                  id="btn-upload-photo"
                  type="button"
                  onClick={() => document.getElementById('anchor-photo-input')?.click()}
                  className="w-20 h-20 rounded-full bg-white/20 border-3 border-white/50 text-white shadow-md transform hover:scale-105 active:scale-95 transition-all overflow-hidden relative flex items-center justify-center group cursor-pointer"
                  title={lang === 'zh' ? '点击上传照片作为本站专属心灵锚点 🌸' : 'Click to upload photo as your cozy heart boundary 🌸'}
                >
                  {customPhoto ? (
                    <img
                      src={customPhoto}
                      alt="Custom Self-Love Anchor"
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-3xl animate-bounce">💖</span>
                    </div>
                  )}
                  {/* Subtle Camera Overlay */}
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity duration-200 text-white gap-0.5">
                    <span className="text-lg">📷</span>
                    <span className="text-[9px] font-black tracking-widest uppercase">
                      {lang === 'zh' ? '选择照片' : 'Upload'}
                    </span>
                  </div>
                </button>

                {/* Remove Button */}
                {customPhoto && (
                  <button
                    id="btn-remove-photo"
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute top-1 right-2 w-5.5 h-5.5 bg-red-500 hover:bg-red-600 border border-[#4D2C34] text-white rounded-full flex items-center justify-center font-bold text-[8px] transition-transform hover:scale-110 active:scale-90 shadow-sm cursor-pointer z-20"
                    title={lang === 'zh' ? '恢复默认' : 'Reset default'}
                  >
                    ✕
                  </button>
                )}
              </div>

              <h2 className="text-xl font-rounded font-black text-white tracking-tight">
                {lang === 'zh' ? '等消息等得好焦虑？' : 'Anxious waiting group?'}
              </h2>
              <p className="text-xs text-white/90 max-w-xs mx-auto leading-relaxed font-semibold">
                {lang === 'zh' 
                  ? '想发小作文或连发消息去试探答案？在打破自己珍贵的边界前，点击上方上传一张你的自爱照片（或温馨瞬间），启动专属的心灵防火墙守护你！🎀'
                  : 'Waiting for that text and want to double-text to force an answer? Before you break your boundaries, upload a custom photo above as your self-love guard and activate the custom safety firewall! 🎀'}
              </p>
            </div>

            <button
              id="btn-trigger-interceptor"
              onClick={triggerInterceptor}
              className="px-6 py-4 rounded-full bg-white hover:bg-[#FCEDF1] text-[#FF5C7A] text-xs font-black uppercase tracking-widest border-2.5 border-[#4D2C34] shadow-[4px_4px_0_#4D2C34] select-none cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.97]"
            >
              {lang === 'zh' ? '我要发小作文 🥺💔' : 'I Want to Double-Text 🥺💔'}
            </button>
          </motion.div>
        )}

        {impulseStage === 'countdown' && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="flex flex-col flex-grow justify-between py-1 space-y-4 font-sans"
          >
            <div className="text-center space-y-1">
              <span className="text-[10px] bg-white/30 border border-white/40 px-3 py-1 rounded-full uppercase font-black tracking-widest text-white inline-block">
                {lang === 'zh' ? '🌸 亲爱的小仙女，深呼吸 🌸' : '🌸 Deep Breaths, Sweetheart 🌸'}
              </span>
              <p className="text-xs text-white p-1 font-semibold">
                {lang === 'zh' 
                  ? '只要给大脑30秒的时间，这份紧绷的冲动就会慢慢散去哦...'
                  : 'Your brain can disarm high panic if you give it just 30 seconds...'}
              </p>
            </div>

            <div className="bg-[#FFF0F2]/10 border border-white/20 rounded-3xl p-1 shadow-inner">
              <BreathingGuide lang={lang} />
            </div>

            <div className="text-center space-y-2 max-w-sm mx-auto pt-1">
              <div className="flex items-center justify-center gap-2">
                {customPhoto ? (
                  <img
                    src={customPhoto}
                    alt="Anchor Mini"
                    className="w-6 h-6 rounded-full border border-white/50 object-cover animate-pulse"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Sparkles className="w-4 h-4 text-white animate-spin" />
                )}
                <p className="text-xs font-black text-white uppercase tracking-wide">
                  {lang === 'zh' ? `再坚持 ${countdown} 秒... 🌟` : `Hold on ${countdown}s more... 🌟`}
                </p>
              </div>
              <div className="h-12 overflow-hidden relative px-2">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={quoteIndex}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-xs text-white font-semibold leading-relaxed line-clamp-2"
                  >
                    "{wisdomList[quoteIndex]}"
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {impulseStage === 'typing' && (
          <motion.form
            onSubmit={handleVaporizeMessage}
            key="typing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4 flex-grow flex flex-col justify-between font-sans"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-black tracking-wider text-white bg-white/20 px-3 py-0.5 rounded-full border border-white/20">
                  {lang === 'zh' ? '🎀 心灵护盾已开启 🎀' : '🎀 Heart Shield Active 🎀'}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-white/85 font-black">
                  {lang === 'zh' ? '🍬 糖果宝库' : '🍬 Secret Vault'}
                </span>
              </div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider">
                {lang === 'zh' ? '把这封你想发给他的小作文，写在下面粉碎：' : 'Type the exact double-text message here to let it out:'}
              </h3>
              <textarea
                id="inp-unsent-message"
                value={unsentMessage}
                onChange={(e) => setUnsentMessage(e.target.value)}
                placeholder={lang === 'zh' 
                  ? '写下所有痛苦、困惑、愤怒、期盼或者委屈的泪水吧。在这里倾诉是安全的，小卡片会温柔守护你的一切秘密... 🌸'
                  : "Write everything you are desperately feeling right now... Pour out your frustration, anger, questions or crying thoughts. It's safe here! 🌸"}
                className="w-full h-32 bg-white border-2 border-[#4D2C34] rounded-2xl p-3 text-xs text-[#4D2C34] placeholder-[#8F6A74]/55 focus:outline-none focus:ring-2 focus:ring-[#FF7E9F]/40 resize-none transition-all duration-300 leading-relaxed font-sans shadow-inner font-semibold"
              />
            </div>

            <button
              id="btn-vaporize-message"
              type="submit"
              disabled={!unsentMessage.trim()}
              className="w-full py-4 rounded-full bg-[#FFF3F5] hover:bg-white text-[#FF5C7A] text-xs font-black uppercase tracking-widest border-2.5 border-[#4D2C34] shadow-[4px_4px_0_#4D2C34] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01] active:translate-y-1 active:shadow-none"
            >
              <Send className="w-3.5 h-3.5 stroke-2" />
              {lang === 'zh' ? '🎀 一键粉碎，抛入宇宙深渊 🌸' : '🎀 Send to the Cosmic Void 🌸'}
            </button>
          </motion.form>
        )}

        {impulseStage === 'sent' && (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center py-8 my-auto space-y-6 font-sans"
          >
            <div className="relative inline-block mx-auto">
              <div className="w-16 h-16 rounded-full bg-white/25 border-2 border-white flex items-center justify-center mx-auto text-white shadow-md overflow-hidden relative">
                {customPhoto ? (
                  <img
                    src={customPhoto}
                    alt="Victorious Anchor"
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                    id="img-victorious-anchor"
                  />
                ) : (
                  <span className="text-3xl">🌸</span>
                )}
              </div>
              <div className="absolute -top-1 -right-1 text-base animate-bounce">✨</div>
              <div className="absolute -bottom-1 -left-1 text-base animate-pulse">💖</div>
            </div>
            <div className="space-y-2.5 max-w-xs mx-auto">
              <h3 className="text-xl font-rounded font-black text-white uppercase tracking-wide">
                {lang === 'zh' ? '成功拦截！超棒哒 🎉' : 'No Double-Text! 🎉'}
              </h3>
              <p className="text-xs text-white font-semibold leading-relaxed">
                {lang === 'zh'
                  ? '小仙女成功守护了自己的边界！这段消息已幻化为星云碎屑消逝。你做得特别好，自尊自爱的你无比闪耀！'
                  : 'You successfully held your boundary, precious star! Your message was cleanly vaporized into the cosmos. You protected your beautiful self-worth.'}
              </p>
              <p className="text-xs text-white/90 italic font-semibold leading-relaxed pt-2 border-t border-white/20 mt-2">
                {lang === 'zh'
                  ? '"身边的人来来往往，但你那闪闪发光的可爱魔法，永远完整如初。" 🍬'
                  : '"Other people change and leave, but your own sweet magic remains entirely whole." 🍬'}
              </p>
            </div>
            <button
              id="btn-return-center"
              onClick={() => setImpulseStage('idle')}
              className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-white/90 hover:text-white transition-colors cursor-pointer group bg-white/10 px-4 py-2 rounded-full border border-white/20"
            >
              <RotateCcw className="w-3.5 h-3.5 group-hover:rotate-45 transition-transform stroke-2" />
              {lang === 'zh' ? '回到自爱防线 🌸' : 'Back to Center 🌸'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
