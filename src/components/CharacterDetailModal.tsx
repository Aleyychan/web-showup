import React, { useState } from 'react';
import { 
  Category, 
  Character, 
  Story, 
  InfoDetail, 
  NPCList, 
  LinkDestination 
} from '../types';
import { 
  X, 
  Sparkles, 
  ExternalLink, 
  BookOpen, 
  Info, 
  Users, 
  Link2, 
  AlertTriangle, 
  Heart, 
  MessageSquare,
  Copy,
  Check,
  Tag as TagIcon,
  Quote,
  ShieldAlert
} from 'lucide-react';

import { JoinQueryStats } from '../services/dbService';

interface CharacterDetailModalProps {
  character: Character;
  category: Category;
  story?: Story;
  info?: InfoDetail;
  npcs?: NPCList;
  link?: LinkDestination;
  stats?: JoinQueryStats;
  onClose: () => void;
}

export const CharacterDetailModal: React.FC<CharacterDetailModalProps> = ({
  character,
  category,
  story,
  info,
  npcs,
  link,
  stats,
  onClose
}) => {
  const [copiedGreeting, setCopiedGreeting] = useState(false);
  const [showStatsDetail, setShowStatsDetail] = useState(false);
  const destinationUrl = link?.destination_url || 'https://c.ai/';

  const handleCopyGreeting = () => {
    if (info?.info_details.roleplay_greeting) {
      navigator.clipboard.writeText(info.info_details.roleplay_greeting);
      setCopiedGreeting(true);
      setTimeout(() => setCopiedGreeting(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto backdrop-blur-xl bg-black/85 animate-in fade-in duration-200">
      
      {/* Background click to dismiss */}
      <div 
        className="fixed inset-0 -z-10" 
        onClick={onClose} 
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl rounded-3xl bg-[#08020d]/95 border border-red-500/30 shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <span className="px-3 py-1 rounded-full bg-red-950/70 border border-red-500/30 text-rose-300 font-mono">
              {category.name}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400 font-mono text-[11px]">ID: {character.id}</span>
            {stats && (
              <button
                type="button"
                onClick={() => setShowStatsDetail(!showStatsDetail)}
                className="ml-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono hover:bg-emerald-900/60 transition-colors cursor-pointer"
                title="Bấm để xem chi tiết Relational Join"
              >
                <span>⚡ Relational Join: 5 DBs Synced ({stats.queryTimeMs}ms)</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-red-950/80 border border-white/10 hover:border-red-500/40 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Relational Join Inspector Dropdown */}
        {showStatsDetail && stats && (
          <div className="px-6 py-3 bg-emerald-950/40 border-b border-emerald-500/30 text-xs text-emerald-200 space-y-1 font-mono">
            <div className="flex items-center justify-between font-bold text-emerald-300">
              <span>BƯỚC 5 RELATIONAL QUERY & JOIN REPORT:</span>
              <span>Thời gian phản hồi: {stats.queryTimeMs}ms</span>
            </div>
            <div className="text-[11px] text-slate-300">
              Khóa ngoại liên kết (Foreign Key): <span className="text-rose-300">{stats.foreignKey}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1 text-[10px]">
              <span className="p-1 rounded bg-black/50 border border-emerald-500/30">✓ Characters_DB</span>
              <span className="p-1 rounded bg-black/50 border border-emerald-500/30">✓ Stories_DB</span>
              <span className="p-1 rounded bg-black/50 border border-emerald-500/30">✓ Infos_DB</span>
              <span className="p-1 rounded bg-black/50 border border-emerald-500/30">✓ NPCs_DB</span>
              <span className="p-1 rounded bg-black/50 border border-emerald-500/30">✓ Links_DB</span>
            </div>
          </div>
        )}

        {/* Modal Body - Structured according to the 8 exact items */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 scrollbar-thin scrollbar-thumb-red-900 scrollbar-track-transparent">
          
          {/* ============================================================ */}
          {/* MỤC 1, 2, 3, 4: Ảnh nhân vật, Tên nhân vật, Slogan, Tag     */}
          {/* ============================================================ */}
          <div className="rounded-2xl p-6 bg-black/40 border border-white/10 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              
              {/* [Mục 1]: Ảnh nhân vật */}
              <div className="md:col-span-5 flex flex-col items-center justify-center">
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-2xl chibi-frame-dark border border-red-500/40 p-3 neon-glow-red flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-red-950/80 via-transparent to-black/40 pointer-events-none" />
                  <img
                    src={character.image_url}
                    alt={character.name}
                    className="w-full h-full object-contain relative z-10 filter drop-shadow-[0_0_18px_rgba(220,38,38,0.5)]"
                  />
                  <span className="absolute bottom-2.5 left-2.5 z-20 px-2 py-0.5 rounded text-[10px] font-mono bg-black/80 border border-white/10 text-rose-300">
                    Ảnh nhân vật
                  </span>
                </div>
              </div>

              {/* [Mục 2, 3, 4]: Tên nhân vật, Slogan, Tag */}
              <div className="md:col-span-7 space-y-4">
                
                {/* [Mục 2]: Tên nhân vật */}
                <div>
                  <div className="text-[11px] font-mono text-slate-300 uppercase tracking-widest flex items-center gap-1.5 mb-1">
                    <Sparkles className="w-3 h-3 text-rose-400" /> Tên nhân vật
                  </div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-rose-300 to-purple-200 font-gothic-title">
                    {character.name}
                  </h1>
                </div>

                {/* [Mục 3]: Slogan */}
                <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/20">
                  <div className="text-[11px] font-mono text-purple-300 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                    <Quote className="w-3 h-3 text-purple-400" /> Slogan
                  </div>
                  <p className="text-sm sm:text-base text-rose-100/95 font-times-italic leading-relaxed">
                    "{character.slogan}"
                  </p>
                </div>

                {/* [Mục 4]: Tag */}
                <div>
                  <div className="text-[11px] font-mono text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                    <TagIcon className="w-3 h-3 text-rose-400" /> Tag
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {character.tag.split('•').map((t, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-3 py-1 rounded-lg bg-red-950/50 border border-red-500/30 text-rose-200 font-mono shadow-sm"
                      >
                        #{t.trim()}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* ============================================================ */}
          {/* MỤC 5: The story                                             */}
          {/* ============================================================ */}
          <div className="rounded-2xl p-6 bg-black/40 border border-white/10 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-rose-200 uppercase tracking-wider flex items-center gap-2 font-gothic-title">
                <BookOpen className="w-5 h-5 text-rose-400" />
                <span>The Story (Cốt truyện)</span>
              </h3>
              <span className="text-[11px] font-mono text-purple-300 bg-purple-950/60 px-2.5 py-0.5 rounded border border-purple-500/30">
                Stories_DB
              </span>
            </div>

            <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/15">
              <p className="text-sm text-slate-200 leading-relaxed font-light whitespace-pre-line">
                {story?.story_content || 'Chưa có dữ liệu cốt truyện cho nhân vật này.'}
              </p>
            </div>
          </div>

          {/* ============================================================ */}
          {/* MỤC 6: The information                                       */}
          {/* ============================================================ */}
          <div className="rounded-2xl p-6 bg-black/40 border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-purple-200 uppercase tracking-wider flex items-center gap-2 font-gothic-title">
                <Info className="w-5 h-5 text-purple-400" />
                <span>The Information (Thông tin & Chỉ số)</span>
              </h3>
              <span className="text-[11px] font-mono text-purple-300 bg-purple-950/60 px-2.5 py-0.5 rounded border border-purple-500/30">
                Infos_DB
              </span>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400 font-mono">Tuổi</div>
                <div className="text-sm font-semibold text-rose-200 mt-1">
                  {info?.info_details.age || 'Bất tử'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400 font-mono">Giới tính</div>
                <div className="text-sm font-semibold text-purple-200 mt-1">
                  {info?.info_details.gender || 'Phi nhân loại'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400 font-mono">Vai trò</div>
                <div className="text-sm font-semibold text-rose-200 mt-1 truncate">
                  {info?.info_details.role || 'Chủ thể'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <div className="text-[11px] text-slate-400 font-mono">Mức độ nguy hiểm</div>
                <div className="text-sm font-semibold text-red-300 mt-1 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  {info?.info_details.danger_level || 'Cấm Kỵ'}
                </div>
              </div>
            </div>

            {/* Personality description */}
            {info?.info_details.personality && (
              <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/20 space-y-1.5">
                <div className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" /> Tính cách & Tâm lý
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-light">
                  {info.info_details.personality}
                </p>
              </div>
            )}

            {/* Roleplay Greeting / Prompt */}
            {info?.info_details.roleplay_greeting && (
              <div className="p-4 rounded-xl bg-red-950/25 border border-red-500/25 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-rose-400" /> Lời thoại mở đầu Roleplay
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGreeting}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-black/50 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {copiedGreeting ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> Đã sao chép
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Sao chép prompt
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm sm:text-base text-purple-100/95 font-times-italic leading-relaxed bg-black/40 p-3.5 rounded-lg border border-white/5 whitespace-pre-line">
                  "{info.info_details.roleplay_greeting}"
                </p>
              </div>
            )}

            {/* Fetish Tags */}
            {info?.info_details.fetish_tags && info.info_details.fetish_tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-slate-400 font-mono mr-1">Đặc tính:</span>
                {info.info_details.fetish_tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2.5 py-0.5 rounded-full bg-purple-950/50 border border-purple-500/30 text-purple-300 font-mono"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* MỤC 7: The npcs                                              */}
          {/* ============================================================ */}
          <div className="rounded-2xl p-6 bg-black/40 border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-rose-200 uppercase tracking-wider flex items-center gap-2 font-gothic-title">
                <Users className="w-5 h-5 text-rose-400" />
                <span>The NPCs (Nhân vật phụ & Thú cưng liên quan)</span>
              </h3>
              <span className="text-[11px] font-mono text-purple-300 bg-purple-950/60 px-2.5 py-0.5 rounded border border-purple-500/30">
                NPCs_DB
              </span>
            </div>

            {npcs && npcs.npc_list_data.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {npcs.npc_list_data.map((npc) => (
                  <div
                    key={npc.id}
                    className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/15 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-100 font-serif">
                        {npc.name}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-950/70 border border-red-500/30 text-rose-300 font-mono">
                        {npc.relation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-light leading-relaxed">
                      {npc.brief}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400 rounded-xl bg-white/5 border border-white/5">
                Không có NPC liên quan nào trong hồ sơ này.
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* MỤC 8: The links                                             */}
          {/* ============================================================ */}
          <div className="rounded-2xl p-6 bg-gradient-to-r from-red-950/40 via-black/50 to-purple-950/40 border border-red-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-300 to-purple-300 uppercase tracking-wider flex items-center gap-2 font-gothic-title">
                <Link2 className="w-5 h-5 text-rose-400" />
                <span>The Links (Đường dẫn đích)</span>
              </h3>
              <span className="text-[11px] font-mono text-rose-300 bg-red-950/80 px-2.5 py-0.5 rounded border border-red-500/40">
                Links_DB
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-xs text-slate-400 font-mono">
                  Destination URL đã cấu hình:
                </div>
                <div className="text-xs sm:text-sm font-mono text-rose-300 bg-black/60 px-3 py-1.5 rounded-lg border border-white/10 break-all">
                  {destinationUrl}
                </div>
              </div>

              {/* Nút Button Cực Kỳ Nổi Bật Dẫn Đến Link Đích */}
              <a
                href={destinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-sm sm:text-base font-bold tracking-widest uppercase text-white bg-gradient-to-r from-red-600 via-rose-700 to-purple-800 border-2 border-red-400/50 neon-glow-red hover:neon-glow-purple transition-all duration-300 shadow-[0_0_25px_rgba(220,38,38,0.5)] hover:scale-105 active:scale-95 cursor-pointer text-center shrink-0 font-gothic-title"
              >
                <Sparkles className="w-5 h-5 text-rose-200 animate-spin" style={{ animationDuration: '6s' }} />
                <span>TIẾN VÀO ROLEPLAY • ĐẾN LINK ĐÍCH</span>
                <ExternalLink className="w-5 h-5 text-purple-200" />
              </a>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
