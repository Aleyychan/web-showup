import React, { useState } from 'react';
import { Category, Character, Story, InfoDetail, NPCList, LinkDestination } from '../types';
import { CreateCharacterPayload, RelationalDatabaseService } from '../services/dbService';
import { 
  Plus, 
  Upload, 
  Image as ImageIcon, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  Database, 
  LogOut, 
  Eye, 
  Layers, 
  AlertTriangle, 
  BookOpen, 
  Info, 
  Users, 
  Link2, 
  Tag, 
  Quote, 
  RefreshCw 
} from 'lucide-react';

interface AdminDashboardProps {
  categories: Category[];
  characters: Character[];
  stories: Story[];
  infos: InfoDetail[];
  npcs: NPCList[];
  links: LinkDestination[];
  adminEmail?: string | null;
  onAddCharacterRelational: (
    character: Character,
    story: Story,
    info: InfoDetail,
    npc: NPCList,
    link: LinkDestination
  ) => Promise<void>;
  onDeleteCharacterRelational: (characterId: string) => Promise<void>;
  onExitAdmin: () => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  categories,
  characters,
  stories,
  infos,
  npcs,
  links,
  adminEmail,
  onAddCharacterRelational,
  onDeleteCharacterRelational,
  onExitAdmin,
  onLogout
}) => {
  // Form State matching the 8 items:
  // 1. Ảnh nhân vật
  const [imageUrl, setImageUrl] = useState('/assets/aistudio/image_aa15d16b.png');
  // 2. Tên nhân vật
  const [name, setName] = useState('');
  // Category
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat-dark-romance');
  // 3. Slogan
  const [slogan, setSlogan] = useState('');
  // 4. Tag
  const [tag, setTag] = useState('');
  // 5. The story
  const [storyContent, setStoryContent] = useState('');
  // 6. The information
  const [age, setAge] = useState('19');
  const [gender, setGender] = useState('Nữ');
  const [role, setRole] = useState('Chúa tể Bóng tối');
  const [dangerLevel, setDangerLevel] = useState<'Thấp' | 'Trung Bình' | 'Nguy Hiểm' | 'Tuyệt Mật' | 'Tử Địa'>('Tử Địa');
  const [personality, setPersonality] = useState('');
  const [roleplayGreeting, setRoleplayGreeting] = useState('');
  const [fetishTags, setFetishTags] = useState('Yandere, Chiếm Hữu, Dominant');
  // 7. The npcs
  const [npcItems, setNpcItems] = useState<{ id: string; name: string; relation: string; brief: string }[]>([
    { id: 'npc_1', name: 'Kuro-chan', relation: 'Thú cưng ma thuật', brief: 'Chú mèo đen giám hộ linh hồn' }
  ]);
  // 8. The links
  const [destinationUrl, setDestinationUrl] = useState('https://c.ai/c/belong-to-her-roleplay');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [successReport, setSuccessReport] = useState<{
    characterId: string;
    characterName: string;
  } | null>(null);

  // Quick preset sample images
  const sampleImages = [
    { label: 'Chibi Her (Red)', path: '/assets/aistudio/image_aa15d16b.png' },
    { label: 'Chibi Belong (Purple)', path: '/assets/aistudio/image_3fcaa4f5.png' },
    { label: 'Chibi Raven (Catboy)', path: '/assets/aistudio/image_64bde0ea.png' },
    { label: 'Chibi Lilith (Catgirl)', path: '/assets/aistudio/image_b48040b1.png' },
  ];

  // Compress uploaded images so they stay well under Firestore's 1MB document limit
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 640;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setImageUrl(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', 0.8);
        if (compressed.length <= 380000) {
          setImageUrl(compressed);
        } else {
          setImageUrl(canvas.toDataURL('image/jpeg', 0.65));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  // Add NPC row
  const handleAddNpc = () => {
    setNpcItems([
      ...npcItems,
      { id: `npc_${Date.now()}`, name: '', relation: '', brief: '' }
    ]);
  };

  // Remove NPC row
  const handleRemoveNpc = (index: number) => {
    setNpcItems(npcItems.filter((_, idx) => idx !== index));
  };

  // Submit Handler: Multi-Database Atomic Push to Firebase Firestore
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !imageUrl.trim() || !slogan.trim() || !tag.trim()) {
      setFormError('Vui lòng điền đầy đủ các thông tin bắt buộc (Tên, Ảnh, Slogan, Tag)!');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: CreateCharacterPayload = {
        category_id: categoryId,
        name,
        image_url: imageUrl,
        slogan,
        tag,
        story_content: storyContent || `Cốt truyện của ${name} trong cấm địa ${categoryId}.`,
        info_details: {
          age,
          gender,
          role,
          danger_level: dangerLevel,
          personality,
          roleplay_greeting: roleplayGreeting,
          fetish_tags: fetishTags.split(',').map((t) => t.trim()).filter(Boolean)
        },
        npc_list_data: npcItems.filter((n) => n.name.trim()),
        destination_url: destinationUrl || 'https://c.ai/'
      };

      const relationalRecords = RelationalDatabaseService.buildRelationalPayload(payload);

      await onAddCharacterRelational(
        relationalRecords.character,
        relationalRecords.story,
        relationalRecords.info,
        relationalRecords.npcs,
        relationalRecords.link
      );

      setSuccessReport({
        characterId: relationalRecords.character.id,
        characterName: relationalRecords.character.name
      });

      // Reset main inputs
      setName('');
      setSlogan('');
      setTag('');
      setStoryContent('');
      setPersonality('');
      setRoleplayGreeting('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Quota exceeded')) {
        setFormError('Firebase Firestore đã đạt hạn mức miễn phí trong ngày. Hạn mức sẽ đặt lại vào ngày mai.');
      } else if (msg.includes('permission')) {
        setFormError('Không đủ quyền ghi lên Firestore. Vui lòng đăng xuất và đăng nhập lại bằng tài khoản Google Quản trị.');
      } else {
        setFormError(msg || 'Không thể lưu nhân vật lên Firebase Firestore.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      
      {/* Top Admin Navigation Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-black/50 backdrop-blur-xl border border-red-500/30">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-semibold">
              FIREBASE CLOUD FIRESTORE ACTIVE
            </span>
            {adminEmail && (
              <span className="text-[11px] font-mono text-purple-300 bg-purple-950/60 border border-purple-500/30 px-2 py-0.5 rounded-md">
                {adminEmail}
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-rose-100 font-gothic-title mt-1">
            HỆ THỐNG QUẢN TRỊ DỮ LIỆU ĐA TẦNG (FIREBASE FIRESTORE)
          </h2>
          <p className="text-xs text-purple-200/80 font-times-italic">
            "Form nhập liệu đồng bộ trực tiếp lên 5 collections Firestore: Characters, Stories, Infos, NPCs, Links."
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-purple-950/60 border border-purple-500/40 text-purple-200 hover:bg-purple-900/60 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-rose-300" />
            <span>Xem Public UI</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-950/60 border border-red-500/40 text-rose-300 hover:bg-red-900/60 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Inline Form Error Banner */}
      {formError && (
        <div className="p-4 rounded-2xl bg-red-950/80 border border-red-500/50 text-xs sm:text-sm text-red-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{formError}</span>
          </div>
          <button
            type="button"
            onClick={() => setFormError(null)}
            className="text-xs text-red-300 hover:text-white cursor-pointer"
          >
            Đóng ✕
          </button>
        </div>
      )}

      {/* Success Notification Modal / Banner */}
      {successReport && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-black/80 to-purple-950/80 border border-emerald-500/50 space-y-3 shadow-[0_0_25px_rgba(16,185,129,0.3)] animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-emerald-300 font-semibold text-sm font-serif">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>ĐÃ ĐẨY DỮ LIỆU THÀNH CÔNG LÊN 5 DATABASE CON!</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessReport(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-0.5"
            >
              Đóng ✕
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono pt-1">
            <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
              ✓ Characters_DB
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
              ✓ Stories_DB
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
              ✓ Infos_DB
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
              ✓ NPCs_DB
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
              ✓ Links_DB
            </div>
          </div>

          <div className="text-xs text-slate-300 flex items-center justify-between pt-1">
            <span>Nhân vật: <strong>{successReport.characterName}</strong></span>
            <span className="font-mono text-emerald-400">Khóa liên kết: {successReport.characterId}</span>
          </div>
        </div>
      )}

      {/* Main Character Creation Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-black/45 backdrop-blur-xl border border-red-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-8">
        
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg sm:text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-red-300 to-purple-300 font-gothic-title flex items-center gap-2">
            <Database className="w-5 h-5 text-rose-400" />
            <span>FORM THÊM NHÂN VẬT MỚI (CHUẨN 8 MỤC RELATIONAL)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Nhập liệu vào các trường bên dưới. Dữ liệu sẽ tự động được phân rã và đẩy đồng thời vào 5 bảng con.
          </p>
        </div>

        {/* ============================================================ */}
        {/* [MỤC 1]: Ảnh nhân vật                                       */}
        {/* ============================================================ */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold">
            <ImageIcon className="w-4 h-4 text-rose-400" />
            <span>1. Ảnh nhân vật (Upload / Chọn mẫu)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            {/* Preview Box */}
            <div className="sm:col-span-4 flex justify-center">
              <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-2xl chibi-frame-dark border border-red-500/40 p-2.5 neon-glow-red flex items-center justify-center overflow-hidden">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(220,38,38,0.5)]"
                  />
                ) : (
                  <span className="text-xs text-slate-500">Chưa có ảnh</span>
                )}
                <span className="absolute bottom-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-rose-300 border border-white/10">
                  Preview
                </span>
              </div>
            </div>

            {/* Upload & Choose controls */}
            <div className="sm:col-span-8 space-y-3">
              {/* File upload input */}
              <div>
                <label className="block text-xs text-slate-300 mb-1.5 font-medium">
                  Tải ảnh từ máy tính (PNG / JPG / WebP):
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-purple-950/30 hover:bg-purple-900/40 border border-purple-500/30 text-purple-200 text-xs font-semibold cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-rose-400" />
                  <span>Chọn tệp ảnh từ máy tính...</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Sample chibi selector for quick testing */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-mono">
                  Hoặc chọn nhanh từ mẫu Chibi đã tải lên:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {sampleImages.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setImageUrl(s.path)}
                      className={`p-2 rounded-lg text-[10px] font-mono border text-center transition-all cursor-pointer ${
                        imageUrl === s.path
                          ? 'bg-red-950/80 border-red-500 text-rose-200 font-bold'
                          : 'bg-black/30 border-white/10 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct image url input */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-mono">
                  Hoặc nhập URL ảnh trực tiếp:
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://.../character.png"
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-red-500/50 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* [MỤC 2, 3, 4, Thể loại]: Tên, Slogan, Tag, Category         */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          
          {/* [Mục 2]: Tên nhân vật */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>2. Tên nhân vật *</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Her (Little Nine Fox) / Raven Ciel"
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-red-500/50"
            />
          </div>

          {/* Thể loại (Category Selector) */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-purple-300 font-semibold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Thể loại (Categories_DB) *</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0e0517] border border-white/10 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-purple-500/50 cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* [Mục 3]: Slogan */}
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5 text-rose-400" />
              <span>3. Slogan nhân vật *</span>
            </label>
            <input
              type="text"
              required
              value={slogan}
              onChange={(e) => setSlogan(e.target.value)}
              placeholder="VD: Ngươi nghĩ ngươi có thể trốn khỏi chiếc bóng của ta?"
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-red-500/50 font-times-italic"
            />
          </div>

          {/* [Mục 4]: Tag */}
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-rose-400" />
              <span>4. Tag phân loại * (ngăn cách bằng dấu • hoặc dấu phẩy)</span>
            </label>
            <input
              type="text"
              required
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="VD: Chiếm Hữu • Huyết Ma • Little Nine Fox • R21"
              className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-red-500/50 font-mono"
            />
          </div>

        </div>

        {/* ============================================================ */}
        {/* [MỤC 5]: The story (Stories_DB)                             */}
        {/* ============================================================ */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-rose-400" />
              <span>5. The story (Đẩy vào Stories_DB)</span>
            </label>
            <span className="text-[10px] font-mono text-purple-300">Stories_DB.story_content</span>
          </div>

          <textarea
            rows={4}
            value={storyContent}
            onChange={(e) => setStoryContent(e.target.value)}
            placeholder="Nhập toàn bộ cốt truyện, bí mật cấm kỵ, nguồn gốc xuất thân của nhân vật..."
            className="w-full p-4 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-red-500/50 leading-relaxed font-light"
          />
        </div>

        {/* ============================================================ */}
        {/* [MỤC 6]: The information (Infos_DB)                         */}
        {/* ============================================================ */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <label className="text-xs font-mono uppercase tracking-wider text-purple-300 font-semibold flex items-center gap-1.5">
              <Info className="w-4 h-4 text-purple-400" />
              <span>6. The information (Đẩy vào Infos_DB)</span>
            </label>
            <span className="text-[10px] font-mono text-purple-300">Infos_DB.info_details</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Tuổi:</label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="19 / Bất tử"
                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Giới tính:</label>
              <input
                type="text"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                placeholder="Nữ / Nam / Phi nhân loại"
                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Vai trò:</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Chúa tể Vùng Ảo Giác"
                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Mức độ nguy hiểm:</label>
              <select
                value={dangerLevel}
                onChange={(e) => setDangerLevel(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-[#0e0517] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50 cursor-pointer"
              >
                <option value="Thấp">Thấp</option>
                <option value="Trung Bình">Trung Bình</option>
                <option value="Nguy Hiểm">Nguy Hiểm</option>
                <option value="Tuyệt Mật">Tuyệt Mật</option>
                <option value="Tử Địa">Tử Địa</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Tính cách & Tâm lý:</label>
            <textarea
              rows={2}
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              placeholder="VD: Lạnh lùng, quyến rũ, cực kỳ chiếm hữu, tàn nhẫn khi bị phản bội..."
              className="w-full p-3 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Lời thoại mở đầu Roleplay (Greeting Prompt):</label>
            <textarea
              rows={2}
              value={roleplayGreeting}
              onChange={(e) => setRoleplayGreeting(e.target.value)}
              placeholder="VD: *Nàng khẽ nâng cằm ngươi lên* 'Ngươi muốn thuộc về ta hay muốn biến mất?'"
              className="w-full p-3 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50 font-times-italic"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Đặc tính Fetish (ngăn cách bằng dấu phẩy):</label>
            <input
              type="text"
              value={fetishTags}
              onChange={(e) => setFetishTags(e.target.value)}
              placeholder="VD: Yandere, Submissive, Collared, Bloodplay"
              className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50 font-mono"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* [MỤC 7]: The npcs (NPCs_DB)                                 */}
        {/* ============================================================ */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <label className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold flex items-center gap-1.5">
              <Users className="w-4 h-4 text-rose-400" />
              <span>7. The npcs (Đẩy vào NPCs_DB)</span>
            </label>
            <button
              type="button"
              onClick={handleAddNpc}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-red-950/70 border border-red-500/40 text-rose-300 hover:bg-red-900/80 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm NPC liên quan
            </button>
          </div>

          <div className="space-y-3">
            {npcItems.map((npc, idx) => (
              <div key={npc.id} className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/20 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={npc.name}
                    onChange={(e) => {
                      const updated = [...npcItems];
                      updated[idx].name = e.target.value;
                      setNpcItems(updated);
                    }}
                    placeholder="Tên NPC (VD: Kuro-chan)"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={npc.relation}
                    onChange={(e) => {
                      const updated = [...npcItems];
                      updated[idx].relation = e.target.value;
                      setNpcItems(updated);
                    }}
                    placeholder="Quan hệ (VD: Thú cưng)"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-purple-300 focus:outline-none focus:border-purple-500/50"
                  />
                </div>
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={npc.brief}
                    onChange={(e) => {
                      const updated = [...npcItems];
                      updated[idx].brief = e.target.value;
                      setNpcItems(updated);
                    }}
                    placeholder="Mô tả ngắn về NPC"
                    className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 text-xs text-slate-300 focus:outline-none focus:border-purple-500/50"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveNpc(idx)}
                    className="p-1.5 rounded-lg bg-red-950/50 hover:bg-red-900 text-red-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================ */}
        {/* [MỤC 8]: The links (Links_DB)                               */}
        {/* ============================================================ */}
        <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-rose-400" />
              <span>8. The links (Đẩy vào Links_DB) *</span>
            </label>
            <span className="text-[10px] font-mono text-rose-300">Links_DB.destination_url</span>
          </div>

          <input
            type="url"
            required
            value={destinationUrl}
            onChange={(e) => setDestinationUrl(e.target.value)}
            placeholder="https://c.ai/c/... (Link đích để người dùng bấm vào roleplay)"
            className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-red-500/50 font-mono"
          />
        </div>

        {/* Action Button: SUBMIT TO ALL 5 RELATIONAL DATABASES */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            * Hệ thống sẽ tự động tạo <span className="text-rose-400 font-mono">character_id</span> và đẩy dữ liệu đồng thời lên cả 5 bảng con.
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-10 py-4 rounded-2xl text-sm sm:text-base font-bold tracking-widest uppercase text-white bg-gradient-to-r from-red-600 via-rose-700 to-purple-800 border-2 border-red-400/50 neon-glow-red hover:neon-glow-purple transition-all duration-300 shadow-[0_0_25px_rgba(220,38,38,0.5)] hover:scale-105 active:scale-95 cursor-pointer font-gothic-title flex items-center justify-center gap-3"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-5 h-5 text-rose-300 animate-spin" />
                <span>Đang đẩy dữ liệu lên 5 database...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-rose-200" />
                <span>LƯU & ĐẨY ĐỒNG THỜI LÊN 5 DATABASE CON</span>
              </>
            )}
          </button>
        </div>

      </form>

      {/* Database Management & Overview Table */}
      <div className="p-6 sm:p-8 rounded-3xl bg-black/45 backdrop-blur-xl border border-purple-500/30 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-bold text-rose-100 font-gothic-title">
              DANH SÁCH NHÂN VẬT HIỆN TẠI TRONG CƠ SỞ DỮ LIỆU
            </h3>
            <p className="text-xs text-slate-400">
              Tổng số nhân vật: <strong className="text-rose-300">{characters.length}</strong>
            </p>
          </div>
        </div>

        {characters.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-white/5 text-purple-300 font-mono uppercase text-[11px] border-b border-white/10">
                <tr>
                  <th className="py-3 px-4">Ảnh</th>
                  <th className="py-3 px-4">Tên & ID</th>
                  <th className="py-3 px-4">Thể loại</th>
                  <th className="py-3 px-4">Slogan</th>
                  <th className="py-3 px-4">Liên kết Relational</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-light">
                {characters.map((char) => {
                  const cat = categories.find((c) => c.id === char.category_id);
                  const hasStory = stories.some((s) => s.character_id === char.id);
                  const hasInfo = infos.some((i) => i.character_id === char.id);
                  const hasNpc = npcs.some((n) => n.character_id === char.id);
                  const hasLink = links.some((l) => l.character_id === char.id);

                  return (
                    <tr key={char.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <img
                          src={char.image_url}
                          alt={char.name}
                          className="w-10 h-10 object-contain rounded-lg bg-black/60 border border-white/10"
                        />
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-100">
                        <div>{char.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{char.id}</div>
                      </td>
                      <td className="py-3 px-4 text-purple-300">
                        {cat?.name || char.category_id}
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate font-times-italic text-slate-300">
                        "{char.slogan}"
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px]">
                        <div className="flex gap-1.5 flex-wrap">
                          <span className={hasStory ? 'text-emerald-400' : 'text-slate-600'}>Story:✓</span>
                          <span className={hasInfo ? 'text-emerald-400' : 'text-slate-600'}>Info:✓</span>
                          <span className={hasNpc ? 'text-emerald-400' : 'text-slate-600'}>NPCs:✓</span>
                          <span className={hasLink ? 'text-emerald-400' : 'text-slate-600'}>Link:✓</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {confirmDeleteId === char.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === char.id}
                              onClick={async () => {
                                setDeletingId(char.id);
                                setFormError(null);
                                try {
                                  await onDeleteCharacterRelational(char.id);
                                  setConfirmDeleteId(null);
                                } catch (err: unknown) {
                                  setFormError(
                                    err instanceof Error ? err.message : 'Không thể xóa nhân vật.'
                                  );
                                } finally {
                                  setDeletingId(null);
                                }
                              }}
                              className="px-2 py-1 rounded bg-red-700 hover:bg-red-600 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              {deletingId === char.id ? 'Đang xóa...' : 'Xác nhận'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(char.id)}
                            className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-800 text-red-400 hover:text-white transition-colors cursor-pointer"
                            title="Xóa nhân vật"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-white/10 rounded-2xl">
            Chưa có nhân vật nào trong database. Hãy điền form phía trên để thêm nhân vật đầu tiên!
          </div>
        )}
      </div>

    </div>
  );
};
