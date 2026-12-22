import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled app error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 text-center flex flex-col items-center gap-4 shadow-sm">
            <span className="w-12 h-12 rounded-full bg-light-secondary-container text-light-secondary flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </span>
            <h1 className="font-headline text-[24px] font-bold text-light-primary">
              Something went wrong
            </h1>
            <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
              We hit an unexpected issue while loading this view. Reloading usually resolves it right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold cursor-pointer hover:opacity-95"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
