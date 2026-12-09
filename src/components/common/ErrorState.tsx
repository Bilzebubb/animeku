import { RotateCw, TriangleAlert } from "lucide-react";

export default function ErrorState({
  message,
  onRetry,
  className = "mt-6",
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-2xl border border-danger/30 bg-danger-soft p-4 ${className}`}
    >
      <TriangleAlert size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-relaxed text-ink">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn btn-sm btn-secondary mt-3">
            <RotateCw size={14} aria-hidden="true" /> Coba lagi
          </button>
        )}
      </div>
    </div>
  );
}
