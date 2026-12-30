export interface HubThemeClasses {
  pageBg: string;
  surface: string;
  surfaceBorder: string;
  divider: string;
  heading: string;
  body: string;
  muted: string;
  accentText: string;
  accentSoftBg: string;
  accentSoftBorder: string;
  accentSolidBg: string;
  accentSolidHover: string;
  accentSolidText: string;
  accentDot: string;
  accentHoverBorder: string;
  accentHoverBg: string;
  accentGroupText: string;
  pillBg: string;
  pillHover: string;
  spotlightBg: string;
  spotlightBorder: string;
  secondaryBtn: string;
  iconTileMuted: string;
  cardRadius: string;
  heroRadius: string;
  btnRadius: string;
  innerRadius: string;
}

interface PaletteTokens {
  pageBg: string;
  surface: string;
  surfaceBorder: string;
  divider: string;
  heading: string;
  body: string;
  muted: string;
  iconTileMuted: string;
}

interface StyleTokens {
  accentText: string;
  accentSoftBg: string;
  accentSoftBorder: string;
  accentSolidBg: string;
  accentSolidHover: string;
  accentSolidText: string;
  accentDot: string;
  accentHoverBorder: string;
  accentHoverBg: string;
  accentGroupText: string;
  pillBg: string;
  pillHover: string;
  spotlightBg: string;
  spotlightBorder: string;
  secondaryBtn: string;
  cardRadius: string;
  heroRadius: string;
  btnRadius: string;
  innerRadius: string;
}

const PALETTE_TOKENS: Record<string, PaletteTokens> = {
  default: {
    pageBg:
      "bg-gradient-to-br from-slate-50 via-white to-slate-100/80 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900",
    surface: "bg-white dark:bg-slate-900",
    surfaceBorder: "border-slate-200/80 dark:border-slate-800",
    divider: "border-slate-100 dark:border-slate-800",
    heading: "text-slate-900 dark:text-white",
    body: "text-slate-600 dark:text-slate-400",
    muted: "text-slate-500 dark:text-slate-400",
    iconTileMuted:
      "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
  },
  light: {
    pageBg:
      "bg-gradient-to-br from-white via-slate-50/70 to-zinc-50 dark:from-zinc-950 dark:via-slate-950 dark:to-zinc-950",
    surface: "bg-white dark:bg-zinc-900",
    surfaceBorder: "border-zinc-200/80 dark:border-zinc-800",
    divider: "border-zinc-100 dark:border-zinc-800",
    heading: "text-zinc-900 dark:text-zinc-50",
    body: "text-zinc-600 dark:text-zinc-400",
    muted: "text-zinc-500 dark:text-zinc-400",
    iconTileMuted:
      "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300",
  },
  dark: {
    pageBg:
      "bg-gradient-to-br from-slate-100 via-slate-200/60 to-slate-100 dark:from-slate-950 dark:via-indigo-950/20 dark:to-slate-950",
    surface: "bg-white/95 dark:bg-slate-900/95",
    surfaceBorder: "border-slate-300/70 dark:border-slate-700/70",
    divider: "border-slate-200/70 dark:border-slate-800",
    heading: "text-slate-900 dark:text-white",
    body: "text-slate-600 dark:text-slate-300",
    muted: "text-slate-500 dark:text-slate-400",
    iconTileMuted:
      "bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200",
  },
  bakery: {
    pageBg:
      "bg-gradient-to-br from-[#faf6f0] via-[#fdfbf7] to-[#f4ece0] dark:from-[#16120d] dark:via-[#120f0b] dark:to-[#1a140e]",
    surface: "bg-[#fffdf9] dark:bg-[#1c1712]",
    surfaceBorder: "border-[#e7dccb] dark:border-[#33291f]",
    divider: "border-[#efe6d8] dark:border-[#2a2219]",
    heading: "text-[#2c2117] dark:text-[#f6efe6]",
    body: "text-[#695543] dark:text-[#c7b6a4]",
    muted: "text-[#7a6552] dark:text-[#a69380]",
    iconTileMuted:
      "bg-[#f3eadc] dark:bg-[#2a2119] text-[#5c4632] dark:text-[#e2d2c0]",
  },
  vulcano: {
    pageBg:
      "bg-gradient-to-br from-stone-100 via-stone-50 to-orange-50/40 dark:from-[#120e0d] dark:via-[#0e0b0a] dark:to-[#1a100c]",
    surface: "bg-white dark:bg-[#181312]",
    surfaceBorder: "border-stone-200/90 dark:border-stone-800",
    divider: "border-stone-200/70 dark:border-stone-800/80",
    heading: "text-stone-900 dark:text-stone-50",
    body: "text-stone-600 dark:text-stone-400",
    muted: "text-stone-500 dark:text-stone-400",
    iconTileMuted:
      "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300",
  },
  barber: {
    pageBg:
      "bg-gradient-to-br from-[#f8f5f0] via-[#faf8f4] to-[#eee8dc] dark:from-[#12110e] dark:via-[#0f0e0c] dark:to-[#191610]",
    surface: "bg-[#fffefa] dark:bg-[#191713]",
    surfaceBorder: "border-[#e2dacb] dark:border-[#2f2b22]",
    divider: "border-[#ece6d9] dark:border-[#27231c]",
    heading: "text-[#1d1a14] dark:text-[#f4efe4]",
    body: "text-[#5e5648] dark:text-[#bdb3a1]",
    muted: "text-[#716859] dark:text-[#9c9281]",
    iconTileMuted:
      "bg-[#efe9dd] dark:bg-[#26221b] text-[#4e4637] dark:text-[#dcd2c0]",
  },
  sport: {
    pageBg:
      "bg-gradient-to-br from-slate-50 via-white to-zinc-100/90 dark:from-zinc-950 dark:via-slate-950 dark:to-zinc-900",
    surface: "bg-white dark:bg-zinc-900",
    surfaceBorder: "border-slate-300/80 dark:border-zinc-700/80",
    divider: "border-slate-200 dark:border-zinc-800",
    heading: "text-slate-950 dark:text-white",
    body: "text-slate-600 dark:text-zinc-300",
    muted: "text-slate-500 dark:text-zinc-400",
    iconTileMuted:
      "bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200",
  },
};

const STYLE_TOKENS: Record<string, StyleTokens> = {
  default: {
    accentText: "text-indigo-700 dark:text-indigo-300",
    accentSoftBg: "bg-indigo-50/80 dark:bg-indigo-950/35",
    accentSoftBorder: "border-indigo-200/80 dark:border-indigo-800/70",
    accentSolidBg: "bg-indigo-600",
    accentSolidHover: "hover:bg-indigo-700",
    accentSolidText: "text-white",
    accentDot: "bg-indigo-500",
    accentHoverBorder: "hover:border-indigo-400 dark:hover:border-indigo-600",
    accentHoverBg: "hover:bg-indigo-50/50 dark:hover:bg-indigo-950/25",
    accentGroupText: "group-hover:text-indigo-600 dark:group-hover:text-indigo-400",
    pillBg:
      "bg-indigo-50/90 dark:bg-indigo-950/45 border-indigo-200/70 dark:border-indigo-800/60 text-indigo-800 dark:text-indigo-200",
    pillHover: "hover:bg-indigo-600 hover:text-white hover:border-indigo-600",
    spotlightBg:
      "bg-gradient-to-r from-indigo-500/10 via-indigo-50/70 to-white dark:from-indigo-900/30 dark:via-slate-900 dark:to-slate-900",
    spotlightBorder: "border-indigo-200/90 dark:border-indigo-800/70",
    secondaryBtn:
      "border-indigo-200 dark:border-indigo-800/70 bg-white/90 dark:bg-slate-900/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-3xl",
    btnRadius: "rounded-xl",
    innerRadius: "rounded-xl",
  },
  spa: {
    accentText: "text-emerald-700 dark:text-emerald-300",
    accentSoftBg: "bg-emerald-50/80 dark:bg-emerald-950/35",
    accentSoftBorder: "border-emerald-200/80 dark:border-emerald-800/70",
    accentSolidBg: "bg-emerald-700",
    accentSolidHover: "hover:bg-emerald-800",
    accentSolidText: "text-white",
    accentDot: "bg-emerald-600",
    accentHoverBorder: "hover:border-emerald-400 dark:hover:border-emerald-600",
    accentHoverBg: "hover:bg-emerald-50/50 dark:hover:bg-emerald-950/25",
    accentGroupText:
      "group-hover:text-emerald-700 dark:group-hover:text-emerald-400",
    pillBg:
      "bg-emerald-50/90 dark:bg-emerald-950/45 border-emerald-200/70 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200",
    pillHover: "hover:bg-emerald-700 hover:text-white hover:border-emerald-700",
    spotlightBg:
      "bg-gradient-to-r from-emerald-500/10 via-emerald-50/70 to-white dark:from-emerald-900/30 dark:via-slate-900 dark:to-slate-900",
    spotlightBorder: "border-emerald-200/90 dark:border-emerald-800/70",
    secondaryBtn:
      "border-emerald-200 dark:border-emerald-800/70 bg-white/90 dark:bg-slate-900/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-3xl",
    btnRadius: "rounded-xl",
    innerRadius: "rounded-xl",
  },
  artisan: {
    accentText: "text-[#8b5a2b] dark:text-[#d9a973]",
    accentSoftBg: "bg-[#f8f1e7] dark:bg-[#2a1f15]",
    accentSoftBorder: "border-[#e2cfb5] dark:border-[#4c3926]",
    accentSolidBg: "bg-[#7c4d25]",
    accentSolidHover: "hover:bg-[#663e1c]",
    accentSolidText: "text-white",
    accentDot: "bg-[#9c6634]",
    accentHoverBorder: "hover:border-[#b98958] dark:hover:border-[#9c6f42]",
    accentHoverBg: "hover:bg-[#f6ede1] dark:hover:bg-[#261c13]",
    accentGroupText: "group-hover:text-[#8b5a2b] dark:group-hover:text-[#d9a973]",
    pillBg:
      "bg-[#f5ebdd] dark:bg-[#281e14] border-[#e0cbb0] dark:border-[#483624] text-[#6d4520] dark:text-[#e3bb8c]",
    pillHover:
      "hover:bg-[#7c4d25] hover:text-white hover:border-[#7c4d25]",
    spotlightBg:
      "bg-gradient-to-r from-[#d9a973]/20 via-[#faf4ec] to-white dark:from-[#332417] dark:via-[#1c1712] dark:to-[#1c1712]",
    spotlightBorder: "border-[#e2cfb5] dark:border-[#4c3926]",
    secondaryBtn:
      "border-[#e0cbb0] dark:border-[#483624] bg-white/90 dark:bg-[#1c1712] hover:bg-[#f5ebdd] dark:hover:bg-[#2a1f15] text-[#6d4520] dark:text-[#e3bb8c]",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-3xl",
    btnRadius: "rounded-xl",
    innerRadius: "rounded-xl",
  },
  retro: {
    accentText: "text-[#8c6b1f] dark:text-[#dfb85a]",
    accentSoftBg: "bg-[#faf5e8] dark:bg-[#262011]",
    accentSoftBorder: "border-[#e4d2a1] dark:border-[#4d3f1d]",
    accentSolidBg: "bg-[#9a7622]",
    accentSolidHover: "hover:bg-[#7f6019]",
    accentSolidText: "text-white",
    accentDot: "bg-[#b58d2d]",
    accentHoverBorder: "hover:border-[#b58d2d] dark:hover:border-[#c9a03d]",
    accentHoverBg: "hover:bg-[#f8f1df] dark:hover:bg-[#241d10]",
    accentGroupText: "group-hover:text-[#8c6b1f] dark:group-hover:text-[#dfb85a]",
    pillBg:
      "bg-[#f7f0de] dark:bg-[#241e10] border-[#dfcca0] dark:border-[#493c1c] text-[#735716] dark:text-[#e5c470]",
    pillHover:
      "hover:bg-[#9a7622] hover:text-white hover:border-[#9a7622]",
    spotlightBg:
      "bg-gradient-to-r from-[#d4af37]/15 via-[#fcf8ee] to-white dark:from-[#2c2412] dark:via-[#191713] dark:to-[#191713]",
    spotlightBorder: "border-[#e4d2a1] dark:border-[#4d3f1d]",
    secondaryBtn:
      "border-[#dfcca0] dark:border-[#493c1c] bg-white/90 dark:bg-[#191713] hover:bg-[#f7f0de] dark:hover:bg-[#262011] text-[#735716] dark:text-[#e5c470]",
    cardRadius: "rounded-xl",
    heroRadius: "rounded-2xl",
    btnRadius: "rounded-lg",
    innerRadius: "rounded-lg",
  },
  fiery: {
    accentText: "text-orange-700 dark:text-orange-300",
    accentSoftBg: "bg-orange-50/85 dark:bg-orange-950/35",
    accentSoftBorder: "border-orange-200/85 dark:border-orange-800/70",
    accentSolidBg: "bg-orange-600",
    accentSolidHover: "hover:bg-orange-700",
    accentSolidText: "text-white",
    accentDot: "bg-orange-500",
    accentHoverBorder: "hover:border-orange-400 dark:hover:border-orange-600",
    accentHoverBg: "hover:bg-orange-50/50 dark:hover:bg-orange-950/25",
    accentGroupText:
      "group-hover:text-orange-600 dark:group-hover:text-orange-400",
    pillBg:
      "bg-orange-50/90 dark:bg-orange-950/45 border-orange-200/80 dark:border-orange-800/60 text-orange-800 dark:text-orange-200",
    pillHover: "hover:bg-orange-600 hover:text-white hover:border-orange-600",
    spotlightBg:
      "bg-gradient-to-r from-orange-500/12 via-orange-50/75 to-white dark:from-orange-900/30 dark:via-[#181312] dark:to-[#181312]",
    spotlightBorder: "border-orange-200/90 dark:border-orange-800/70",
    secondaryBtn:
      "border-orange-200 dark:border-orange-800/70 bg-white/90 dark:bg-stone-900/80 hover:bg-orange-50 dark:hover:bg-orange-950/40 text-orange-900 dark:text-orange-200",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-3xl",
    btnRadius: "rounded-xl",
    innerRadius: "rounded-xl",
  },
  sport: {
    accentText: "text-lime-700 dark:text-lime-300",
    accentSoftBg: "bg-lime-50/85 dark:bg-lime-950/35",
    accentSoftBorder: "border-lime-300/80 dark:border-lime-800/70",
    accentSolidBg: "bg-lime-600",
    accentSolidHover: "hover:bg-lime-700",
    accentSolidText: "text-white",
    accentDot: "bg-lime-500",
    accentHoverBorder: "hover:border-lime-500 dark:hover:border-lime-600",
    accentHoverBg: "hover:bg-lime-50/50 dark:hover:bg-lime-950/25",
    accentGroupText: "group-hover:text-lime-700 dark:group-hover:text-lime-400",
    pillBg:
      "bg-lime-50/90 dark:bg-lime-950/45 border-lime-300/70 dark:border-lime-800/60 text-lime-800 dark:text-lime-200",
    pillHover: "hover:bg-lime-600 hover:text-white hover:border-lime-600",
    spotlightBg:
      "bg-gradient-to-r from-lime-500/15 via-lime-50/70 to-white dark:from-lime-900/30 dark:via-zinc-900 dark:to-zinc-900",
    spotlightBorder: "border-lime-300/80 dark:border-lime-800/70",
    secondaryBtn:
      "border-lime-300 dark:border-lime-800/70 bg-white/90 dark:bg-zinc-900/80 hover:bg-lime-50 dark:hover:bg-lime-950/40 text-lime-900 dark:text-lime-200",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-3xl",
    btnRadius: "rounded-xl",
    innerRadius: "rounded-xl",
  },
  modern: {
    accentText: "text-cyan-700 dark:text-cyan-300",
    accentSoftBg: "bg-cyan-50/85 dark:bg-cyan-950/35",
    accentSoftBorder: "border-cyan-200/85 dark:border-cyan-800/70",
    accentSolidBg: "bg-cyan-600",
    accentSolidHover: "hover:bg-cyan-700",
    accentSolidText: "text-white",
    accentDot: "bg-cyan-500",
    accentHoverBorder: "hover:border-cyan-400 dark:hover:border-cyan-600",
    accentHoverBg: "hover:bg-cyan-50/50 dark:hover:bg-cyan-950/25",
    accentGroupText: "group-hover:text-cyan-600 dark:group-hover:text-cyan-400",
    pillBg:
      "bg-cyan-50/90 dark:bg-cyan-950/45 border-cyan-200/80 dark:border-cyan-800/60 text-cyan-800 dark:text-cyan-200",
    pillHover: "hover:bg-cyan-600 hover:text-white hover:border-cyan-600",
    spotlightBg:
      "bg-gradient-to-r from-cyan-500/12 via-cyan-50/70 to-white dark:from-cyan-900/30 dark:via-slate-900 dark:to-slate-900",
    spotlightBorder: "border-cyan-200/90 dark:border-cyan-800/70",
    secondaryBtn:
      "border-cyan-200 dark:border-cyan-800/70 bg-white/90 dark:bg-slate-900/80 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-cyan-900 dark:text-cyan-200",
    cardRadius: "rounded-2xl",
    heroRadius: "rounded-3xl",
    btnRadius: "rounded-xl",
    innerRadius: "rounded-xl",
  },
};

export function resolveHubTheme(input: {
  palette?: string | null;
  style?: string | null;
  type?: string | null;
}): HubThemeClasses {
  const paletteKey = (input.palette || "default").trim().toLowerCase();
  const styleKey = (input.style || input.type || "default").trim().toLowerCase();

  const palette = PALETTE_TOKENS[paletteKey] || PALETTE_TOKENS.default;
  const style = STYLE_TOKENS[styleKey] || STYLE_TOKENS.default;

  return {
    ...palette,
    ...style,
  };
}
