import { COLS, ROWS, markPath } from "@/lib/mark";

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${COLS} ${ROWS}`} fill="currentColor" aria-hidden="true">
      <path d={markPath} />
    </svg>
  );
}
