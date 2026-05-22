import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AcceptanceEntry } from '../types';
import { Trash2, Plus, Sparkles, Heart, Smile } from 'lucide-react';

interface ImpermanenceLogProps {
  acceptanceLog: AcceptanceEntry[];
  setAcceptanceLog: React.Dispatch<React.SetStateAction<AcceptanceEntry[]>>;
  newAcceptance: string;
  setNewAcceptance: (val: string) => void;
  lang?: 'en' | 'zh';
}

const PRESET_MANTRAS_EN = [
  "My absolute value is never decided by anyone's typing speed! 🌸",
  "If they pull away, it just leaves room for better things! 💖",
  "I don't need closure to keep shining like a complete star! ✨",
  "This anxious stomach-flip will pass in a few minutes! 🍬",
  "Chasing a response sacrifices my cute, high-value energy! 🦄"
];

const PRESET_MANTRAS_ZH = [
  "我的尊贵价值，才不需要用别人的打字速度来衡量！🌸",
  "别人的冷淡与退缩，正好给更好更甜的事物腾地方！💖",
  "我不需要任何敷衍的解答，我自己就能像恒星一样闪耀！✨",
  "现在这股焦虑的胃部翻江倒海，只需要几分钟就会完全散去！🍬",
  "微信卑微守候，会消耗我极致珍贵又可爱的少女能量！🦄"
];

export default function ImpermanenceLog({
  acceptanceLog,
  setAcceptanceLog,
  newAcceptance,
  setNewAcceptance,
  lang = 'en'
}: ImpermanenceLogProps) {
  const [showPresets, setShowPresets] = useState(false);

  const presetList = lang === 'zh' ? PRESET_MANTRAS_ZH : PRESET_MANTRAS_EN;

  const addMantra = (text: string) => {
    if (!text.trim()) return;
    const entry: AcceptanceEntry = {
      id: Date.now(),
      text: text.trim(),
      date: new Date().toLocaleDateString(lang === 'zh' ? 'zh-CN' : undefined, { month: 'short', day: 'numeric' }) + (lang === 'zh' ? " 🌸" : " 🌸")
    };
    setAcceptanceLog((prev) => [entry, ...prev]);
    setNewAcceptance('');
    setShowPresets(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMantra(newAcceptance);
  };

  const deleteAcceptance = (id: number) => {
    setAcceptanceLog((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4 flex flex-col justify-between h-full flex-grow min-h-[440px]">
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-rounded font-extrabold text-[#4D2C34] tracking-tight flex items-center gap-1">
              <span>{lang === 'zh' ? '🌸 暖心自爱便签' : '🌸 Sweet Reminders'}</span>
            </h2>
            <p className="text-xs text-[#8F6A74] font-semibold mt-0.5 leading-relaxed">
              {lang === 'zh'
                ? '收集专属于你的魔法真理，时刻提醒你：你的幸福是100%自产自销的哦！💗'
                : 'Build a custom collection of sweet anchors to remind you that your happiness is self-made! 💖'}
            </p>
          </div>
          <Heart className="w-5 h-5 text-[#FF7E9F] fill-[#FF7E9F] shrink-0 mt-1 animate-pulse" />
        </div>

        {/* Manual Mantra Input Form */}
        <form onSubmit={handleFormSubmit} className="flex gap-2 relative">
          <input
            id="inp-new-acceptance"
            type="text"
            value={newAcceptance}
            onChange={(e) => setNewAcceptance(e.target.value)}
            placeholder={lang === 'zh'
              ? "写一句让你安心的少女真理（如：‘我是独特的闪耀珍珠。’）"
              : "Write a sweet truth (e.g. 'I am complete on my own.')"}
            className="flex-grow bg-[#FFF3F5] border-2 border-[#4D2C34] rounded-2xl px-3.5 py-3 text-xs text-[#4D2C34] placeholder-[#8F6A74]/60 focus:outline-none focus:ring-2 focus:ring-[#FF7E9F]/40 transition-all font-sans font-semibold shadow-inner"
          />
          <button
            id="btn-add-mantra"
            type="submit"
            disabled={!newAcceptance.trim()}
            className="p-3.5 rounded-2xl bg-[#FF7E9F] border-2 border-[#4D2C34] hover:bg-[#FF9EB5] text-white transition-all duration-200 disabled:opacity-40 cursor-pointer flex items-center justify-center shrink-0 shadow-[2px_2px_0_#4D2C34] active:translate-y-0.5 active:shadow-none"
            title={lang === 'zh' ? '记录这句心语' : 'Log sweet mantra'}
          >
            <Plus className="w-5 h-5 stroke-[3px]" />
          </button>
        </form>

        {/* Quick Presets Toggle */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <button
              id="btn-toggle-presets"
              type="button"
              onClick={() => setShowPresets(!showPresets)}
              className="text-[10px] text-[#FF5C7A] hover:text-[#FF7E9F] flex items-center gap-1 font-black uppercase tracking-wider transition-colors cursor-pointer select-none"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF7E9F]" />
              {showPresets 
                ? (lang === 'zh' ? "收起推荐自爱心语" : "Hide cute suggestions")
                : (lang === 'zh' ? "看看那些治愈的小温暖 🍬" : "Explore recommended anchors 🍬")}
            </button>
          </div>

          <AnimatePresence>
            {showPresets && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden bg-[#FFF3F5] rounded-2xl border-2 border-[#4D2C34] p-2 space-y-1.5 shadow-inner"
              >
                {presetList.map((m, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => addMantra(m)}
                    className="w-full text-left p-2 rounded-xl bg-white hover:bg-[#FFF0F2] border border-[#FFD0D8] text-[11px] text-[#4D2C34] hover:text-[#FF5C7A] transition-all truncate font-semibold cursor-pointer"
                  >
                    🌸 {m}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Scrollable Acceptance Mantra Cards */}
        <div className="space-y-2 max-h-[195px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#FFD0D8] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
          <AnimatePresence initial={false}>
            {acceptanceLog.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-7 border-2 border-dashed border-[#FFD0D8] rounded-2xl text-[#8F6A74] text-xs font-semibold bg-[#FFF8F9]"
              >
                {lang === 'zh'
                  ? '🎀 还没有记录任何真心话呢。快在上面涂鸦一条吧！🎀'
                  : '🎀 No logged truths yet. Add some sparkles above! 🎀'}
              </motion.div>
            ) : (
              acceptanceLog.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-[#FFF5F7] border-2 border-[#4D2C34] rounded-2xl p-3 text-xs relative group flex items-start gap-2.5 hover:bg-white transition-all shadow-[2px_2px_0_rgba(77,44,52,0.06)]"
                >
                  <span className="text-base shrink-0 mt-0.5 animate-pulse">💗</span>
                  <div className="space-y-1 pr-6 flex-grow">
                    <p className="text-[#4D2C34] font-rounded font-bold leading-relaxed">{item.text}</p>
                    <span className="text-[9px] text-[#FF7E9F] block font-black uppercase tracking-wide">{item.date}</span>
                  </div>
                  <button
                    id={`btn-delete-mantra-${item.id}`}
                    onClick={() => deleteAcceptance(item.id)}
                    className="absolute right-2.5 top-3.5 text-[#8F6A74] hover:text-[#FF5C7A] opacity-70 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
                    title={lang === 'zh' ? '删除此心语' : 'Delete entry'}
                  >
                    <Trash2 className="w-4 h-4 stroke-[2.5px]" />
                  </button>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="bg-[#FF7E9F] text-white rounded-2xl p-3.5 shadow-[2px_2px_0_#4D2C34] border-2 border-[#4D2C34] flex items-start gap-2.5">
        <span className="text-xl">🪄</span>
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest text-[#FFF0F2] mb-0.5">
            {lang === 'zh' ? '内心的小仙女提问 ✨' : 'Inner Child prompt ✨'}
          </p>
          <p className="text-xs font-semibold leading-snug">
            {lang === 'zh'
              ? '"如果今天能够完全放下对消息的执念、去做一件取悦自己的妙事，你最想奖励自己一份什么甜品呢？" 🍰'
              : '"What delightful sweet treat would you treat yourself to today if you stopped staring at this screen?" ✨'}
          </p>
        </div>
      </div>
    </div>
  );
}
