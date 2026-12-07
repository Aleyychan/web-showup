import React, { useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { Lock, ShieldCheck, AlertCircle, LogIn } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { RelationalDatabaseService } from '../services/dbService';

interface AdminLoginModalProps {
  onSuccessLogin: (adminEmail: string) => void;
  onCancel: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  onSuccessLogin,
  onCancel,
}) => {
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleAdminLogin = async () => {
    setErrorMsg('');
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const isAdmin = await RelationalDatabaseService.checkIsCurrentUserAdmin();
      if (!isAdmin) {
        await signOut(auth);
        setErrorMsg(
          'Tài khoản Google này không có quyền Quản trị viên. Vui lòng đăng nhập bằng tài khoản quản trị đã được cấp quyền.'
        );
        return;
      }

      onSuccessLogin(user.email || 'Admin');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('popup-closed-by-user') || message.includes('cancelled-popup-request')) {
        setErrorMsg('Bạn đã đóng cửa sổ đăng nhập Google. Vui lòng thử lại.');
      } else if (message.includes('popup-blocked')) {
        setErrorMsg('Trình duyệt đã chặn cửa sổ popup. Vui lòng cho phép popup rồi thử lại.');
      } else {
        setErrorMsg('Không thể xác thực tài khoản quản trị với Firebase. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-2xl bg-black/85 animate-in fade-in duration-200">
      <div className="fixed inset-0 -z-10" onClick={onCancel} />

      <div className="relative w-full max-w-md rounded-3xl bg-[#09030f]/95 border border-red-500/40 p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.95)] overflow-hidden">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-32 bg-red-600/25 blur-3xl rounded-full pointer-events-none" />

        <div className="text-center space-y-2 mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-950/70 border border-red-500/50 flex items-center justify-center text-rose-300 shadow-[0_0_20px_rgba(225,29,72,0.4)]">
            <Lock className="w-7 h-7 animate-pulse" />
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-wider text-rose-100 font-gothic-title pt-1">
            CỔNG QUẢN TRỊ ADMIN
          </h2>

          <p className="text-xs text-purple-200/80 font-times-italic">
            "Xác thực danh tính quản trị viên qua Firebase để quản lý cơ sở dữ liệu."
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-xs text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 leading-relaxed">
            Người xem công khai <strong className="text-rose-200">không cần đăng nhập</strong> để xem nhân vật. Chỉ quản trị viên cần xác thực Google để thêm hoặc xóa nhân vật trên Cloud Firestore.
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleAdminLogin}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-red-700 via-rose-700 to-purple-800 border border-red-400/40 neon-glow-red hover:neon-glow-purple transition-all duration-300 shadow-lg cursor-pointer flex items-center justify-center gap-2 font-gothic-title disabled:opacity-60"
          >
            {isLoading ? (
              <span>Đang xác thực Firebase...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-rose-200" />
                <span>Đăng Nhập Google Quản Trị</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2.5 rounded-xl text-xs font-medium bg-slate-900/60 border border-slate-700/60 text-slate-400 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Quay lại giao diện người xem</span>
          </button>
        </div>
      </div>
    </div>
  );
};
