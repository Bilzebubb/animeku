export default function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mt-6 rounded-xl border border-red-900 bg-red-950/40 p-4"
    >
      <p className="text-sm text-red-200">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 rounded-lg bg-zinc-800 px-3 py-1.5 text-sm hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-violet-400"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
