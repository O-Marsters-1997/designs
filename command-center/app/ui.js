window.UI = (() => {
  const PATHS = {
    chev: '<path d="m9 6 6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    broom: '<path d="M19 3 11 11"/><path d="M8.5 10.5 13.5 15.5"/><path d="M8.5 10.5c-2 0-4 1.5-5 4.5L9 21c3-1 4.5-3 4.5-5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    term: '<path d="m5 17 5-5-5-5"/><path d="M12 19h7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6l2-8Z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-6"/>',
    repo: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h12"/>',
  };
  const icon = (name, cls = "") =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" class="flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5] [:where(&)]:size-4 ${cls}">${PATHS[name]}</svg>`;

  const glyph = (word, { pulse = false, title = "", label = "" } = {}) =>
    `<span class="glyph glyph-${word}${pulse ? " glyph-pulse" : ""}" data-glyph="${word}"${title ? ` title="${title}"` : ""}>${label}</span>`;

  const avatar = (p) =>
    `<span aria-hidden="true" class="inline-grid flex-none place-items-center size-4 rounded-[3px] bg-surface-3 text-fg-2 text-2xs font-semibold leading-none data-[hue=1]:bg-hue-1 data-[hue=1]:text-hue-1-ink data-[hue=2]:bg-hue-2 data-[hue=2]:text-hue-2-ink data-[hue=3]:bg-hue-3 data-[hue=3]:text-hue-3-ink" data-hue="${p.hue}" title="${p.name}">${p.name[0].toUpperCase()}</span>`;

  const BUTTON = {
    default: "inline-flex items-center justify-center gap-1.5 h-7 px-2.5 border border-border rounded-sm bg-surface text-fg text-sm font-medium no-underline whitespace-nowrap shadow-[0_1px_0_var(--color-shadow-hairline)] transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:bg-surface-2 hover:no-underline active:bg-surface-3 focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min)",
    small: "inline-flex items-center justify-center gap-1.5 border border-border rounded-sm bg-surface text-fg font-medium no-underline whitespace-nowrap shadow-[0_1px_0_var(--color-shadow-hairline)] transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:bg-surface-2 hover:no-underline active:bg-surface-3 focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min) h-6 px-2 text-xs",
    primary: "inline-flex items-center justify-center gap-1.5 h-7 px-2.5 border rounded-sm text-sm font-medium no-underline whitespace-nowrap transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:no-underline focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min) border-transparent bg-accent text-accent-on shadow-[inset_0_1px_0_var(--color-sheen)] hover:bg-accent-hover active:bg-accent-hover [&_kbd]:border-transparent [&_kbd]:bg-sheen-strong [&_kbd]:text-inherit",
    ghost: "inline-flex items-center justify-center gap-1.5 h-7 px-2.5 border rounded-sm text-sm font-medium no-underline whitespace-nowrap transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:no-underline active:bg-surface-3 focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min) border-transparent bg-transparent text-muted shadow-none hover:bg-surface-2 hover:text-fg",
    ghostSmall: "inline-flex items-center justify-center gap-1.5 border rounded-sm font-medium no-underline whitespace-nowrap transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:no-underline active:bg-surface-3 focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min) border-transparent bg-transparent text-muted shadow-none hover:bg-surface-2 hover:text-fg h-6 px-2 text-xs",
    danger: "inline-flex items-center justify-center gap-1.5 h-7 px-2.5 border border-border rounded-sm bg-surface text-fg text-sm font-medium no-underline whitespace-nowrap shadow-[0_1px_0_var(--color-shadow-hairline)] transition-[background,border-color,color] duration-(--motion-fast) ease-(--ease-out) hover:no-underline active:bg-surface-3 focus-visible:shadow-focus data-disabled:opacity-45 data-disabled:pointer-events-none aria-disabled:opacity-55 aria-disabled:cursor-not-allowed max-[759px]:h-auto max-[759px]:min-h-(--hit-min) hover:border-[color-mix(in_oklab,var(--color-s-failed),var(--color-surface)_60%)] hover:bg-[color-mix(in_oklab,var(--color-s-failed),var(--color-surface)_90%)] hover:text-[color-mix(in_oklab,var(--color-s-failed),var(--color-ink)_22%)]",
  };
  const button = (variant = "default") => BUTTON[variant];

  const meter = (pct, label, { stale = false } = {}) =>
    `<span class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-label="${label}" aria-valuenow="${pct}"${stale ? " data-stale" : ""}><span class="meter-fill" style="width: ${pct}%;"></span></span>`;

  return { icon, glyph, avatar, button, meter };
})();
