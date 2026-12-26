import { Component, ErrorInfo, ReactNode } from 'react';
import { FallbackBackdrop } from './FallbackBackdrop';

interface Props {
  children: ReactNode;
  onError?: () => void;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[CanvasErrorBoundary]', error, info);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return <FallbackBackdrop />;
    }
    return this.props.children;
  }
}
