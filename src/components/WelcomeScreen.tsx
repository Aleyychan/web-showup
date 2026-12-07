import React from 'react';
import { Sparkles, ArrowRight, Compass, Flame, Heart, Skull, Cross } from 'lucide-react';

interface WelcomeScreenProps {
  onEnter: () => void;
  onRecheckAge?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnter, onRecheckAge }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 max-w-5xl mx-auto w-full">
      {/* Top Banner Tag */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-gothic border border-red-500/30 text-rose-300 text-xs tracking-widest uppercase mb-6 shadow-[0_0_20px_rgba(225,29,72,0.3)]">
        <Skull className="w-3.5 h-3.5 text-rose-400" />
        <span>BELONG TO HER • LSD PARADISE</span>
        <Flame className="w-3.5 h-3.5 text-purple-400" />
      </div>

      {/* Main Glassmorphism Welcome Showcase (Translucent frosted glass) */}
      <div className="w-full rounded-3xl p-6 sm:p-10 md:p-12 bg-black/40 backdrop-blur-md border border-red-500/25 shadow-[0_20px_60px_rgba(0,0,0,0.85)] text-center relative overflow-hidden">
        
        {/* Ambient Top Glow in Card */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-36 bg-gradient-to-r from-red-600/30 via-purple-600/30 to-rose-600/30 blur-3xl rounded-full pointer-events-none" />

        {/* 2 Main Chibi Characters Showcase - Tone Graded */}
        <div className="relative flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 md:gap-16 my-4">
          
          {/* Character 1: Her (Female Character) */}
          <div className="group relative flex flex-col items-center">
            {/* Ambient Dark Aura */}
            <div className="absolute -inset-3 rounded-full bg-red-950/80 blur-xl group-hover:bg-red-800/40 transition-all duration-500" />
            
            {/* Chibi Character Frame with Dark Gothic Vignette Backdrop */}
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-2xl chibi-frame-dark border border-red-500/40 p-2.5 neon-glow-red flex items-center justify-center group-hover:scale-105 transition-all duration-300 animate-chibi-a overflow-hidden">
              {/* Inner ambient crimson vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-red-950/90 via-transparent to-black/60 pointer-events-none" />
              
              <img
                src="/assets/aistudio/image_aa15d16b.png"
                alt="Her Chibi"
                className="w-full h-full object-contain relative z-10 gothic-chibi-tone-red"
              />
              
              <span className="absolute bottom-2 z-20 px-3.5 py-0.5 rounded-full text-xs font-bold bg-black/90 border border-red-500/50 text-rose-300 flex items-center gap-1.5 shadow-lg tracking-wider">
                <Heart className="w-2.5 h-2.5 text-rose-400 fill-rose-400" /> Her
              </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-rose-300/90 font-semibold tracking-wide">
              Little Nine Fox
            </p>
          </div>

          {/* Central Gothic Crest Divider */}
          <div className="flex flex-col items-center justify-center my-2 sm:my-0">
            <div className="w-px h-10 bg-gradient-to-b from-transparent via-purple-500/50 to-transparent hidden sm:block" />
            <div className="w-11 h-11 rounded-full glass-gothic border border-red-500/40 flex items-center justify-center text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)] my-2">
              <Sparkles className="w-5 h-5 text-rose-400 animate-spin" style={{ animationDuration: '9s' }} />
            </div>
            <div className="w-px h-10 bg-gradient-to-b from-transparent via-red-500/50 to-transparent hidden sm:block" />
          </div>

          {/* Character 2: Belong To Her (Male Character with Cross Icon) */}
          <div className="group relative flex flex-col items-center">
            {/* Ambient Dark Aura */}
            <div className="absolute -inset-3 rounded-full bg-purple-950/80 blur-xl group-hover:bg-purple-800/40 transition-all duration-500" />
            
            {/* Chibi Character Frame with Dark Gothic Vignette Backdrop */}
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-2xl chibi-frame-dark border border-purple-500/40 p-2.5 neon-glow-purple flex items-center justify-center group-hover:scale-105 transition-all duration-300 animate-chibi-b overflow-hidden">
              {/* Inner ambient purple vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-purple-950/90 via-transparent to-black/60 pointer-events-none" />

              <img
                src="/assets/aistudio/image_3fcaa4f5.png"
                alt="Belong To Her Chibi"
                className="w-full h-full object-contain relative z-10 gothic-chibi-tone-purple"
              />
              
              <span className="absolute bottom-2 z-20 px-3.5 py-0.5 rounded-full text-xs font-bold bg-black/90 border border-purple-500/50 text-purple-300 flex items-center gap-1.5 shadow-lg tracking-wider">
                <Cross className="w-3 h-3 text-purple-300" /> Belong To Her
              </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-purple-300/90 font-semibold tracking-wide">
              The Black Cat
            </p>
          </div>
        </div>

        {/* Grand Title & Exact Slogan requested */}
        <div className="max-w-3xl mx-auto space-y-3 mt-6 sm:mt-8">
          <h2
            className="text-2xl sm:text-4xl md:text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-200 via-rose-300 to-purple-300 uppercase font-gothic-title"
          >
            BELONG TO HER _ LSD PARADISE
          </h2>
          
          {/* TAG DƯỚI BELONG TO HER */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider text-rose-300 bg-red-950/70 border border-red-500/40 uppercase shadow-[0_0_15px_rgba(225,29,72,0.25)]">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            <span>Character AI Roleplay web</span>
          </div>

          {/* Exact slogan requested */}
          <p className="text-base sm:text-xl font-times-italic text-rose-200/95 leading-relaxed tracking-wide pt-1">
            "It's not a bad trip, it just another way to the paradise."
          </p>

          <p className="text-xs sm:text-sm text-rose-300/80 max-w-xl mx-auto font-medium tracking-widest uppercase">
            Liều Thuốc Đến Thiên Đường
          </p>
        </div>

        {/* Enter Button (Nút "Enter" cực kỳ nổi bật với hiệu ứng Neon) */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onEnter}
            className="group relative inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl text-base sm:text-lg font-bold tracking-widest uppercase text-white bg-gradient-to-r from-red-700 via-rose-800 to-purple-800 border-2 border-red-400/50 neon-glow-red hover:neon-glow-purple transition-all duration-300 cursor-pointer shadow-[0_0_30px_rgba(220,38,38,0.45)] hover:scale-105 active:scale-95 font-gothic-title"
          >
            <Compass className="w-5 h-5 text-rose-300 group-hover:rotate-45 transition-transform duration-300" />
            <span>ENTER THE PARADISE • TIẾN VÀO</span>
            <ArrowRight className="w-5 h-5 text-purple-200 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Sub-navigation or Status */}
        <div className="mt-8 pt-6 border-t border-white/5 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              Cảnh báo độ tuổi & nội dung đã được xác nhận
            </span>
            {onRecheckAge && (
              <button
                type="button"
                onClick={onRecheckAge}
                className="text-purple-300 hover:text-purple-200 underline underline-offset-2 transition-colors cursor-pointer"
              >
                Khóa lại (Age Gate)
              </button>
            )}
          </div>
          <div className="text-purple-300/80 font-mono">
            BELONG TO HER • LSD PARADISE
          </div>
        </div>

      </div>
    </div>
  );
};
