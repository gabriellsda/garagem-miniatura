type DiecastProps = {
  color: string;
  accent: string;
  silhouette?: string;
  rarity?: string;
  className?: string;
};

export function Diecast({
  color,
  accent,
  silhouette = "coupe",
  rarity = "mainline",
  className = "",
}: DiecastProps) {
  const bodyColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#d01212";
  const stripeColor = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : "#f5c400";
  const flame = rarity === "th" || rarity === "sth";
  const chrome = rarity === "rlc" || rarity === "sth";
  const body = bodyPath(silhouette);
  return (
    <svg
      viewBox="0 0 320 160"
      className={className}
      aria-hidden="true"
      role="img"
    >
      <defs>
        <linearGradient id={`shine-${cssId(bodyColor)}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="45%" stopColor={bodyColor} stopOpacity="1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="138" rx="118" ry="10" fill="#0c0c0e" opacity="0.18" />
      <g transform="translate(18,18)">
        <path d={body.shadow} fill="#0c0c0e" opacity="0.18" />
        <path d={body.shell} fill={`url(#shine-${cssId(bodyColor)})`} stroke="#0c0c0e" strokeWidth="1.4" />
        <path d={body.cabin} fill="#1c242c" opacity="0.88" />
        <path d={body.cabin} fill="#9ec5d8" opacity="0.35" />
        <path d={body.stripe} fill={stripeColor} />
        {flame ? (
          <path
            d="M78 78 c18-18 28-8 42-22 c8 14 22 16 34 10 c-10 16-28 22-48 24 c-12 1-20-4-28-12z"
            fill={stripeColor}
            opacity="0.9"
          />
        ) : null}
        {chrome ? (
          <rect x="54" y="92" width="168" height="5" rx="1" fill="#d7dbe2" opacity="0.85" />
        ) : null}
        <Wheel cx={body.wheelF} cy={108} />
        <Wheel cx={body.wheelR} cy={108} />
        {body.extra}
      </g>
    </svg>
  );
}

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="18" fill="#111114" />
      <circle cx={cx} cy={cy} r="11" fill="#c5c9d1" />
      <circle cx={cx} cy={cy} r="5" fill="#2b2d32" />
    </g>
  );
}

function cssId(color: string) {
  return color.replace(/[^a-zA-Z0-9]/g, "");
}

function bodyPath(silhouette: string) {
  if (silhouette === "bus") {
    return {
      shell: "M36 86 h210 v-44 h-28 l-18-22 h-130 l-16 22 h-18 z",
      cabin: "M52 42 h86 v22 h-86 z",
      stripe: "M36 64 h210 v8 h-210 z",
      shadow: "M40 118 h200",
      wheelF: 78,
      wheelR: 198,
      extra: <rect x="168" y="44" width="62" height="18" rx="2" fill="#1c242c" opacity="0.5" />,
    };
  }
  if (silhouette === "truck") {
    return {
      shell: "M28 90 h86 v-38 h48 l22-24 h72 v62 h-28 z",
      cabin: "M162 36 h58 v24 h-58 z",
      stripe: "M28 72 h226 v7 h-226 z",
      shadow: "M32 120 h220",
      wheelF: 70,
      wheelR: 208,
      extra: null,
    };
  }
  if (silhouette === "openwheel") {
    return {
      shell: "M70 86 l36-28 h86 l40 28 v18 h-28 l-18-12 h-70 l-16 12 h-30 z",
      cabin: "M128 58 h42 v18 h-42 z",
      stripe: "M96 78 h108 v6 h-108 z",
      shadow: "M60 120 h180",
      wheelF: 78,
      wheelR: 214,
      extra: <path d="M108 48 h86 l12 14 h-110 z" fill="#111114" opacity="0.45" />,
    };
  }
  if (silhouette === "muscle") {
    return {
      shell: "M24 92 l28-20 22-18 h118 l48 18 28 20 v16 h-32 l-14-10 h-140 l-18 10 h-40 z",
      cabin: "M92 54 h86 l18 18 h-122 z",
      stripe: "M78 80 h132 v8 h-132 z",
      shadow: "M28 122 h236",
      wheelF: 72,
      wheelR: 214,
      extra: <path d="M206 58 l38 16 v8 l-44-8 z" fill="#111114" opacity="0.25" />,
    };
  }
  return {
    shell: "M30 90 l26-16 30-20 h112 l44 18 32 18 v16 h-28 l-16-10 h-156 l-16 10 z",
    cabin: "M96 54 h92 l16 18 h-124 z",
    stripe: "M84 78 h128 v7 h-128 z",
    shadow: "M32 120 h228",
    wheelF: 74,
    wheelR: 210,
    extra: null,
  };
}
