import React, { useState } from 'react';
import { ShieldAlert, Flame, Sparkles, AlertOctagon, HeartCrack, EyeOff } from 'lucide-react';

interface AgeGateProps {
  onVerified: () => void;
}

export const AgeGate: React.FC<AgeGateProps> = ({ onVerified }) => {
  const [denied, setDenied] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(true);

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8 w-full max-w-2xl mx-auto">
      <div className="relative w-full">
        {/* Soft Gothic Glow Halo */}
        <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-red-600/30 via-purple-600/20 to-rose-900/30 blur-2xl opacity-60" />

        {/* Translucent Frosted Glass Card (Độ mờ nhẹ nhàng, tinh tế, không chói) */}
        <div className="relative rounded-2xl p-6 sm:p-10 bg-black/40 backdrop-blur-xl border border-red-500/25 shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden">
          
          {/* Top Gothic Warning Ribbon */}
          <div className="flex items-center justify-center space-x-3 mb-4">
            <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent via-red-500/50 to-transparent" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs uppercase tracking-widest bg-red-950/50 border border-red-500/30 text-red-300 shadow-[0_0_15px_rgba(220,38,38,0.3)]">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>R18 • R21 EXTREME AGE RESTRICTED</span>
            </div>
            <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent via-red-500/50 to-transparent" />
          </div>

          {/* Title - BELONG TO HER _ LSD PARADISE & Tag */}
          <div className="text-center space-y-2 mb-6">
            <h1 
              className="text-2xl sm:text-3xl md:text-4xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-red-400 to-purple-300 uppercase font-gothic-title"
            >
              BELONG TO HER _ LSD PARADISE
            </h1>
            
            {/* TAG DƯỚI BELONG TO HER */}
            <div className="inline-block px-3.5 py-0.5 rounded-full text-xs font-semibold tracking-wider text-rose-300 bg-red-950/60 border border-red-500/40 uppercase shadow-sm">
              Character AI Roleplay web
            </div>

            {/* Slogan */}
            <p className="text-xs sm:text-sm text-purple-200/90 italic tracking-wider font-serif pt-1">
              "It's not a bad trip, it just another way to the paradise."
            </p>
          </div>

          {denied ? (
            /* Denied View */
            <div className="p-6 rounded-xl bg-red-950/40 border border-red-500/40 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-900/40 border border-red-500/60 flex items-center justify-center text-red-400">
                <AlertOctagon className="w-8 h-8 animate-bounce" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-red-300 font-serif">
                Truy Cập Bị Từ Chối!
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Bạn đã chọn từ chối hoặc chưa đủ điều kiện tiếp nhận nội dung của <strong>BELONG TO HER _ LSD PARADISE</strong>. Hãy quay lại khi bạn đã sẵn sàng.
              </p>
              <button
                type="button"
                onClick={() => setDenied(false)}
                className="px-6 py-2.5 rounded-lg text-xs font-semibold text-rose-300 border border-rose-500/40 hover:bg-rose-950/60 transition-colors cursor-pointer"
              >
                ← Xác nhận lại cảnh báo
              </button>
            </div>
          ) : (
            /* Standard Verification View */
            <div className="space-y-5">
              
              {/* Detailed Warning Box with exact text */}
              <div className="p-4 sm:p-5 rounded-xl bg-red-950/25 border border-red-500/20 space-y-3 text-xs sm:text-sm leading-relaxed text-slate-200">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-lg bg-red-900/40 border border-red-500/30 text-red-400 shrink-0 mt-0.5">
                    <HeartCrack className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-red-300 uppercase tracking-wide text-xs">
                      Lời cảnh báo nội dung đặc biệt:
                    </div>
                    <p className="text-red-200/90 leading-relaxed font-normal">
                      Trang web có chứa link dẫn của các nhân vật <strong>R18</strong>, <strong>R21</strong>, <strong>Văn nhã bại hoại</strong>, <strong>Côn trùng</strong>, <strong>Ngụy côn trùng</strong>, <strong>Nội dung bạo lực và vượt quá phạm trù đạo đức</strong>. Không dành cho đàn ông mang bầu và trẻ em đang cho con bú.
                    </p>
                  </div>
                </div>

                {/* Prominent Warning Callout */}
                <div className="pt-2 border-t border-red-500/15 text-center">
                  <span className="inline-block px-3 py-1 rounded bg-red-900/30 border border-red-500/30 text-rose-300 font-extrabold tracking-widest text-xs uppercase animate-pulse">
                    ⚠️ VUI LÒNG CÂN NHẮC TRƯỚC KHI TIẾP TỤC
                  </span>
                </div>

                {/* Retained requirement sentence */}
                <div className="flex items-start gap-2.5 pt-2 border-t border-slate-800/60 text-purple-200/90">
                  <Flame className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    Bằng việc tiếp tục, bạn cam kết rằng bạn đã <strong>đủ 18 tuổi</strong> hoặc độ tuổi trưởng thành theo quy định pháp luật sở tại.
                  </span>
                </div>
              </div>

              {/* Checkbox confirmation */}
              <label className="flex items-start sm:items-center gap-3 text-xs sm:text-sm text-slate-300 cursor-pointer select-none p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 sm:mt-0 rounded border-red-500/40 bg-black/50 text-red-600 focus:ring-red-500 focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-rose-200 font-medium">
                  Tôi đã đọc kỹ cảnh báo, tự nguyện chịu trách nhiệm và xác nhận tôi trên 18 tuổi.
                </span>
              </label>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {/* Secondary Button: Dưới 18 tuổi */}
                <button
                  type="button"
                  onClick={() => setDenied(true)}
                  className="w-full sm:w-2/5 py-3.5 px-4 rounded-xl text-xs sm:text-sm font-medium tracking-wide text-slate-400 bg-slate-900/50 hover:bg-slate-800/70 border border-slate-700/50 hover:text-slate-200 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <EyeOff className="w-4 h-4 text-slate-400" />
                  <span>Tôi từ chối / Rời khỏi</span>
                </button>

                {/* Primary Button: Tôi trên 18 tuổi (Neon Red Glow) */}
                <button
                  type="button"
                  disabled={!agreedTerms}
                  onClick={onVerified}
                  className={`w-full sm:w-3/5 py-3.5 px-6 rounded-xl font-bold tracking-wider text-xs sm:text-sm flex items-center justify-center gap-2 text-white bg-gradient-to-r from-red-700 via-rose-700 to-purple-800 border border-red-400/40 neon-glow-red cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 shadow-[0_0_20px_rgba(220,38,38,0.35)] font-gothic-title ${
                    !agreedTerms ? 'opacity-40 cursor-not-allowed hover:transform-none' : ''
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-rose-200" />
                  <span>TÔI TRÊN 18 TUỔI • TIẾN VÀO</span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom Security Mark */}
          <div className="mt-7 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
            <span className="tracking-wider uppercase">BELONG TO HER _ LSD PARADISE © 2026</span>
            <span className="flex items-center gap-1.5 text-rose-400 font-mono">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              RESTRICTED REALM
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
