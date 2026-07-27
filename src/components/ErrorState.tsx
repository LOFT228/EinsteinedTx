"use client";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-2xl bg-error/5 border border-error/20 p-8 text-center">
      <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-error/10 border border-error/20 flex items-center justify-center">
        <svg
          className="w-6 h-6 text-error/70"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-error mb-2">{message}</h3>
      <p className="text-sm text-muted mb-4">
        The transaction exists, but the current rules do not recognize this
        failure pattern.
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-xl bg-error/10 border border-error/20 text-error text-sm hover:bg-error/20 transition-all"
        >
          Try again
        </button>
      )}
    </div>
  );
}
