import React from 'react';
import { Category, Character } from '../types';
import { 
  Sparkles, 
  ArrowLeft, 
  Flame, 
  Skull, 
  Globe, 
  GraduationCap, 
  HeartHandshake, 
  Smile, 
  Compass, 
  Biohazard, 
  ShieldAlert, 
  Glasses, 
  Bug, 
  Lock, 
  AlertTriangle,
  ChevronRight,
  Layers
} from 'lucide-react';

interface CategoriesViewProps {
  categories: Category[];
  characters: Character[];
  onSelectCategory: (categoryId: string) => void;
  onBackToWelcome: () => void;
}

// Icon mapper for 12 categories
const getCategoryIcon = (id: string) => {
  switch (id) {
    case 'cat-dark-romance':
      return <Flame className="w-5 h-5 text-rose-400 group-hover:text-rose-300" />;
    case 'cat-open-world':
      return <Globe className="w-5 h-5 text-sky-400 group-hover:text-sky-300" />;
    case 'cat-school-youth':
      return <GraduationCap className="w-5 h-5 text-amber-400 group-hover:text-amber-300" />;
    case 'cat-healing':
      return <HeartHandshake className="w-5 h-5 text-pink-400 group-hover:text-pink-300" />;
    case 'cat-comedy':
      return <Smile className="w-5 h-5 text-yellow-400 group-hover:text-yellow-300" />;
    case 'cat-isekai':
      return <Compass className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300" />;
    case 'cat-apocalypse':
      return <Biohazard className="w-5 h-5 text-red-500 group-hover:text-red-400" />;
    case 'cat-dystopia':
      return <ShieldAlert className="w-5 h-5 text-purple-400 group-hover:text-purple-300" />;
    case 'cat-corrupted-gentleman':
      return <Glasses className="w-5 h-5 text-rose-300 group-hover:text-rose-200" />;
    case 'cat-insects':
      return <Bug className="w-5 h-5 text-lime-400 group-hover:text-lime-300" />;
    case 'cat-confinement-bdsm':
      return <Lock className="w-5 h-5 text-violet-400 group-hover:text-violet-300" />;
    case 'cat-taboo-morality':
      return <AlertTriangle className="w-5 h-5 text-red-400 group-hover:text-red-300" />;
    default:
      return <Layers className="w-5 h-5 text-rose-400" />;
  }
};

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  characters,
  onSelectCategory,
  onBackToWelcome
}) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 sm:py-10">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <button
            type="button"
            onClick={onBackToWelcome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Welcome</span>
          </button>
          
          <h2
            className="text-2xl sm:text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-red-300 to-purple-300 uppercase font-gothic-title"
          >
            DANH MỤC THỂ LOẠI
          </h2>
          <p className="text-xs sm:text-sm text-purple-200/80 font-times-italic mt-1">
            "Chọn thể loại để bước vào các thực thể nhân vật tương ứng."
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 border border-purple-500/30 text-purple-300 text-xs">
          <Skull className="w-4 h-4 text-rose-400" />
          <span>{categories.length} Thể Loại Ma Mị</span>
        </div>
      </div>

      {/* 12 Categories Grid (Glassmorphism & Neon Glow) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {categories.map((cat, idx) => {
          const charCount = characters.filter((c) => c.category_id === cat.id).length;
          const isNeonRed = idx % 2 === 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`group relative text-left p-5 sm:p-6 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 transition-all duration-300 hover:-translate-y-1 cursor-pointer overflow-hidden ${
                isNeonRed ? 'neon-glow-red' : 'neon-glow-purple'
              }`}
            >
              {/* Corner ambient glow */}
              <div
                className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-60 transition-opacity ${
                  isNeonRed ? 'bg-red-600' : 'bg-purple-600'
                }`}
              />

              <div className="flex items-start justify-between gap-3 mb-3">
                <div
                  className={`p-2.5 rounded-xl border flex items-center justify-center transition-colors ${
                    isNeonRed
                      ? 'bg-red-950/50 border-red-500/30 text-rose-300 group-hover:border-red-400 group-hover:bg-red-900/60'
                      : 'bg-purple-950/50 border-purple-500/30 text-purple-300 group-hover:border-purple-400 group-hover:bg-purple-900/60'
                  }`}
                >
                  {getCategoryIcon(cat.id)}
                </div>

                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300">
                  {charCount > 0 ? `${charCount} nhân vật` : 'Sẵn sàng'}
                </span>
              </div>

              {/* Category Name */}
              <h3 
                className="text-lg sm:text-xl font-bold tracking-wide text-rose-100 group-hover:text-white transition-colors flex items-center justify-between font-gothic-title"
              >
                <span>{cat.name}</span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
              </h3>

              {/* Description */}
              <p className="text-xs text-slate-300/80 mt-2 line-clamp-2 leading-relaxed font-light">
                {cat.description || 'Khám phá thế giới roleplay độc đáo và huyền bí của thể loại này.'}
              </p>

              {/* Bottom decorative bar */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-purple-300/70 font-mono">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-rose-400" /> Cấm địa mở
                </span>
                <span className="text-slate-300 group-hover:text-rose-300 transition-colors">
                  Khám phá →
                </span>
              </div>
            </button>
          );
        })}
      </div>

    </div>
  );
};
