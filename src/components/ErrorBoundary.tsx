import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyin.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.includes('Quota exceeded')) {
        readable =
          'Günlük veritabanı kullanım kotası doldu. Kota yarın (Pasifik gece yarısı) yenilenecektir.';
      } else if (parsed?.error?.includes('Missing or insufficient permissions')) {
        readable = 'Bu işlem için yetki doğrulanamadı. Lütfen oturumunuzu yenileyip tekrar deneyin.';
      }
    } catch {
      if (error.message && error.message.length < 180) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Uygulama hatası:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9F9F7] text-[#141413] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6E6E1] rounded-xl p-8 space-y-4">
            <h1 className="font-serif text-2xl font-semibold tracking-tight">
              Bir sorun oluştu
            </h1>
            <p className="text-sm leading-relaxed text-[#5C5C58]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-[#141413] text-white rounded-lg hover:bg-[#2A2A27] transition-colors cursor-pointer"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
