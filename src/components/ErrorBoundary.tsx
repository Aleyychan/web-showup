import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Đã xảy ra lỗi kết nối dữ liệu.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayMessage = 'Đã xảy ra lỗi không mong muốn. Vui lòng tải lại trang.';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        displayMessage =
          'Hệ thống Firebase Firestore đã tạm thời đạt giới hạn đọc/ghi miễn phí trong ngày. Hạn mức sẽ tự động đặt lại vào ngày mai.';
      } else if (this.state.errorMessage.includes('permission')) {
        displayMessage =
          'Không đủ quyền thực hiện thao tác trên Firebase Firestore. Vui lòng đăng nhập đúng tài khoản Quản trị viên.';
      }

      return (
        <div className="min-h-screen w-full gothic-transfer-bg flex items-center justify-center p-6 text-slate-100">
          <div className="max-w-md w-full rounded-3xl bg-[#09030f]/95 border border-red-500/40 p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-950/70 border border-red-500/50 flex items-center justify-center text-rose-300">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-rose-100 font-gothic-title">
              GIÁN ĐOẠN KẾT NỐI HỆ THỐNG
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {displayMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-red-700 to-purple-800 border border-red-400/40 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tải lại trang</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
