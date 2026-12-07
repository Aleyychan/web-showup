import React, { useState } from 'react';
import { Category, Character } from '../types';
import { 
  ArrowLeft, 
  Sparkles, 
  Search, 
  Flame, 
  ExternalLink, 
  Compass, 
  Skull,
  Eye,
  Filter
} from 'lucide-react';

interface CharactersShowViewProps {
  currentCategory: Category;
  categories: Category[];
  characters: Character[];
  onSelectCharacter: (characterId: string) => void;
  onSwitchCategory: (categoryId: string) => void;
  onBackToCategories: () => void;
}

export const CharactersShowView: React.FC<CharactersShowViewProps> = ({
  currentCategory,
  categories,
  characters,
  onSelectCharacter,
  onSwitchCategory,
  onBackToCategories
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter characters belonging to current category
  const categoryCharacters = characters.filter((c) => c.category_id === currentCategory.id);
  
  // Apply search query
  const filteredCharacters = categoryCharacters.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.slogan.toLowerCase().includes(q) ||
      c.tag.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 sm:py-10">
      
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            type="button"
            onClick={onBackToCategories}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← Quay lại Danh mục Thể loại</span>
          </button>

          <div className="flex items-center gap-3">
            <h2
              className="text-2xl sm:text-4xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-red-300 to-purple-300 uppercase font-gothic-title"
            >
              {currentCategory.name}
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-red-950/60 border border-red-500/30 text-rose-300">
              {categoryCharacters.length} nhân vật
            </span>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/80 font-serif italic mt-1">
            {currentCategory.description || 'Danh sách các thực thể roleplay trong cấm địa này.'}
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm nhân vật..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-black/40 border border-slate-700/60 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Category quick tabs horizontal scroll */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-thin scrollbar-thumb-red-900 scrollbar-track-transparent">
        <span className="text-xs text-slate-300 flex items-center gap-1 shrink-0 mr-1">
          <Filter className="w-3.5 h-3.5" /> Thể loại:
        </span>
        {categories.map((cat) => {
          const isActive = cat.id === currentCategory.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSwitchCategory(cat.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-red-800 to-purple-800 text-white border border-red-400/50 shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                  : 'bg-black/30 text-slate-400 hover:text-slate-200 border border-white/5 hover:border-white/10'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Characters Cards Grid */}
      {filteredCharacters.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCharacters.map((char, index) => {
            const isRedGlow = index % 2 === 0;

            return (
              <div
                key={char.id}
                onClick={() => onSelectCharacter(char.id)}
                className={`group relative rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 cursor-pointer overflow-hidden ${
                  isRedGlow ? 'neon-glow-red' : 'neon-glow-purple'
                }`}
              >
                {/* Ambient Card Glow */}
                <div
                  className={`absolute -top-12 -right-12 w-28 h-28 rounded-full blur-2xl opacity-20 group-hover:opacity-60 transition-opacity ${
                    isRedGlow ? 'bg-red-600' : 'bg-purple-600'
                  }`}
                />

                {/* Character Avatar Box */}
                <div className="relative w-full h-52 sm:h-56 rounded-xl chibi-frame-dark border border-white/10 p-3 mb-4 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
                  
                  <img
                    src={char.image_url}
                    alt={char.name}
                    className="w-full h-full object-contain filter group-hover:scale-105 transition-transform duration-300 relative z-10"
                  />

                  {/* Tag badge on top */}
                  <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/80 border border-white/10 text-rose-300 flex items-center gap-1 shadow-md">
                    <Sparkles className="w-2.5 h-2.5 text-rose-400" />
                    {char.tag.split('•')[0]?.trim() || 'Roleplay'}
                  </span>
                </div>

                {/* Content */}
                <div className="space-y-2 flex-1">
                  <h3
                    className="text-lg font-bold text-slate-100 group-hover:text-rose-200 transition-colors font-gothic-title"
                  >
                    {char.name}
                  </h3>

                  {/* Slogan */}
                  <p className="text-xs sm:text-sm text-purple-200/90 font-times-italic leading-relaxed line-clamp-2">
                    "{char.slogan}"
                  </p>

                  {/* Full Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {char.tag.split('•').map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 font-mono"
                      >
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action button */}
                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-rose-300 flex items-center gap-1.5 font-semibold group-hover:translate-x-0.5 transition-transform">
                    <Eye className="w-3.5 h-3.5" />
                    Khám phá chi tiết
                  </span>
                  
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors ${
                      isRedGlow
                        ? 'bg-red-950/60 border-red-500/40 text-rose-300 group-hover:bg-red-600 group-hover:text-white'
                        : 'bg-purple-950/60 border-purple-500/40 text-purple-300 group-hover:bg-purple-600 group-hover:text-white'
                    }`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-black/40 border border-white/10 space-y-4 my-8 max-w-lg mx-auto">
          <div className="w-12 h-12 mx-auto rounded-full bg-purple-950/60 border border-purple-500/40 flex items-center justify-center text-purple-400">
            <Compass className="w-6 h-6 animate-spin" style={{ animationDuration: '10s' }} />
          </div>
          <h3 className="text-lg font-bold text-rose-200 font-serif">
            Chưa có nhân vật nào trong thể loại này
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Bạn có thể chuyển sang thể loại khác hoặc sử dụng <strong>Admin Panel</strong> để tạo và thêm nhân vật mới.
          </p>
          <button
            type="button"
            onClick={onBackToCategories}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-950/60 border border-red-500/40 text-rose-300 hover:bg-red-900/60 transition-colors cursor-pointer"
          >
            ← Xem các thể loại khác
          </button>
        </div>
      )}

    </div>
  );
};
