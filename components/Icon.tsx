import { icons, type IconName } from "@/lib/icons";

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const { size, d } = icons[name];
  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
