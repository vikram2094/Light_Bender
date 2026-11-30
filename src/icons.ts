/* ============================================================
   LIGHT BENDER — ICON SET
   One stroke-based icon set (24×24, currentColor). Markup
   elements carry data-icon="name" and hydrateIcons() fills them.
   ============================================================ */

const PATHS: Record<string, string> = {
  home: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
  cart: '<path d="M3 4h2.2l2.3 11.2h10.4L20 7.5H6.4"/><circle cx="9.3" cy="19.3" r="1.5"/><circle cx="17" cy="19.3" r="1.5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.2a2.8 2.8 0 0 0 2.8 4.2M16 6h2.8A2.8 2.8 0 0 1 16 10.2"/><path d="M12 13.2V17M8.5 20.5h7M9.5 17h5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="7.8" stroke-dasharray="2.4 2.6"/><circle cx="12" cy="12" r="5.6"/>',
  pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>',
  play: '<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z" fill="currentColor"/>',
  restart: '<path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.3"/><path d="M4.4 4.6v4.4h4.4"/>',
  hint: '<path d="M9.5 18h5M10.3 21h3.4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  undo: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5h9.8a5.7 5.7 0 0 1 0 11.4H11"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2.2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  check: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
  star: '<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  back: '<path d="M14.8 5.5 8.3 12l6.5 6.5"/>',
  chevLeft: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  chevRight: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  music: '<path d="M9 17.8V5.2l10-2v12.6"/><circle cx="6.5" cy="17.8" r="2.7"/><circle cx="16.5" cy="15.8" r="2.7"/>',
  sound: '<path d="M4 9.5h3.6L12.5 5.5v13L7.6 14.5H4z"/><path d="M16 9a4.2 4.2 0 0 1 0 6M18.8 6.4a8 8 0 0 1 0 11.2"/>',
  vibrate: '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M3.5 8.5v7M20.5 8.5v7"/>',
  warning: '<path d="M12 3.6 21.2 19.8H2.8z"/><path d="M12 9.8v4.6"/><circle cx="12" cy="17.2" r=".9" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="9" fill="#FFD65A" stroke="#B87F00" stroke-width="1.4"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#FFF2B8" stroke-width="1.4"/>',
  sparkle: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" />',
  // Filled version used for the big trophy illustration.
  trophyBig: '<path d="M7.5 3.5h9v6.2a4.5 4.5 0 0 1-9 0z" fill="#FFD65A" stroke="#B87F00" stroke-width="1.2"/><path d="M7.5 5.8H4.2a3.3 3.3 0 0 0 3.3 4.8M16.5 5.8h3.3a3.3 3.3 0 0 1-3.3 4.8" fill="none" stroke="#B87F00" stroke-width="1.4"/><path d="M12 14.2v3.6" stroke="#B87F00" stroke-width="1.6"/><rect x="7.4" y="17.6" width="9.2" height="3" rx="1" fill="#8A4FFF"/>'
};

const FILLED = new Set(["pause", "play", "star", "trophyBig", "coin", "sparkle"]);

export function iconSvg(name: string, size?: number): string {
  const body = PATHS[name] ?? "";
  const sizeAttr = size ? ` width="${size}" height="${size}"` : "";
  const fill = FILLED.has(name) ? "" : ` fill="none"`;
  const stroke = name === "trophyBig" || name === "coin" ? "" : ` stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"${sizeAttr}${fill}${stroke}>${body}</svg>`;
}

/** Fills every element with data-icon="name". Optional data-icon-size="px". */
export function hydrateIcons(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-icon]").forEach(el => {
    const size = Number(el.dataset.iconSize || 0) || undefined;
    el.innerHTML = iconSvg(el.dataset.icon || "", size);
  });
}
