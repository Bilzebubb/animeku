import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// Keadaan kosong: menjelaskan kenapa kosong dan apa langkah berikutnya.
export default function EmptyState({
  icon: Icon,
  title,
  children,
  className = "",
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`panel flex flex-col items-center px-6 py-12 text-center ${className}`}>
      <span className="grid size-12 place-items-center rounded-xl border-2 border-line-strong text-muted">
        <Icon size={22} aria-hidden="true" />
      </span>
      <p className="mt-4 text-base font-semibold text-ink">{title}</p>
      {children && <div className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{children}</div>}
    </div>
  );
}
