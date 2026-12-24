/** The small machine that walks along the nav bar: the robot under the portrait, curls included. */
export function Bot({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 42" aria-hidden="true">
      <defs>
        <linearGradient id="bot-steel" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#d8d5e6" />
          <stop offset="1" stopColor="#8d87a8" />
        </linearGradient>
      </defs>
      <g data-bot="body">
        <path d="M16 35h12l3.5 7h-19z" fill="#8d87a8" />
        <rect x="3.5" y="20" width="5" height="9" rx="2.5" fill="#8d87a8" />
        <rect x="35.5" y="20" width="5" height="9" rx="2.5" fill="#8d87a8" />
        <rect x="6.5" y="10" width="31" height="27" rx="11.5" fill="url(#bot-steel)" />
        <g className="bot-hair">
          <circle cx="10.5" cy="13.5" r="4.6" />
          <circle cx="15" cy="8.8" r="5" />
          <circle cx="22" cy="6.8" r="5.6" />
          <circle cx="29" cy="8.8" r="5" />
          <circle cx="33.5" cy="13.5" r="4.6" />
          <circle cx="18" cy="12.6" r="4" />
          <circle cx="26" cy="12.6" r="4" />
        </g>
        <rect x="10.5" y="18" width="23" height="13" rx="6.5" fill="#17102e" />
        <g data-bot="eyes" className="bot-eyes">
          <rect x="15" y="21" width="4.2" height="7" rx="2.1" />
          <rect x="24.8" y="21" width="4.2" height="7" rx="2.1" />
        </g>
      </g>
    </svg>
  );
}
