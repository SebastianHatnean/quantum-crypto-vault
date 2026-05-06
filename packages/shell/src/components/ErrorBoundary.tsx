import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  // Optional custom fallback UI
  fallback?: ReactNode;
  // Shown in the default fallback message, e.g. "Vault App"
  remoteName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

// React requires a class component for error boundaries.
// One is placed around each Module Federation remote so a broken remote
// doesn't crash the entire shell.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // In production this would go to Sentry / DataDog
    console.error(
      `[ErrorBoundary${this.props.remoteName ? ` · ${this.props.remoteName}` : ""}]`,
      error,
      info,
    );
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <p className="text-lg font-medium mb-2">
          {this.props.remoteName
            ? `${this.props.remoteName} failed to load`
            : "Something went wrong"}
        </p>
        <p className="text-sm text-gray-500">
          {this.state.error?.message ?? "Unknown error"}
        </p>
      </div>
    );
  }
}
