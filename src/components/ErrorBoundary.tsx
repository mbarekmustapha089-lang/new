import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F1E7] text-[#4D4237] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FDFBF7] border border-[#DFD5C5] rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-semibold">
              Ein unerwarteter Fehler ist aufgetreten
            </h1>
            <p className="text-sm text-[#786B5D] break-words">
              {this.state.errorMessage || 'Bitte lade die Seite neu.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#64765F] text-[#FDFBF7] text-sm font-medium hover:bg-[#566752]"
            >
              Seite neu laden
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
