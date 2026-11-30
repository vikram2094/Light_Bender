/* ============================================================
   LIGHT BENDER — FULL-SCREEN VIEWS
   Shop (mirror skins), settings, and the shared view router for
   level select / shop / achievements / settings.
   Puzzle rules stay in main.ts; this file only presents menus.
   ============================================================ */

import { hydrateIcons, iconSvg } from "./icons";
import { walletBalance, spendCoins } from "./wallet";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/* ---------------- preferences ---------------- */

export function prefOn(key: string, fallback: boolean): boolean {
  const raw = localStorage.getItem(key);
  return raw === null ? fallback : raw === "on";
}

export function setPref(key: string, on: boolean): void {
  localStorage.setItem(key, on ? "on" : "off");
}

export type Graphics = "low" | "medium" | "high";

export function graphicsLevel(): Graphics {
  const raw = localStorage.getItem("lb-graphics");
  return raw === "low" || raw === "medium" ? raw : "high";
}

/** Glow strength multiplier used by the board renderer. */
export function glowStrength(): number {
  const level = graphicsLevel();
  return level === "low" ? 0 : level === "medium" ? 0.6 : 1;
}

/** Short haptic pulse when the player turns on vibration. */
export function vibrate(ms: number): void {
  if (prefOn("lb-vibrate", false) && "vibrate" in navigator) navigator.vibrate(ms);
}

/* ---------------- mirror skins ---------------- */

export type Skin = {
  id: string;
  name: string;
  price: number;
  frame: [string, string];
  stroke: string;
  bar: string;
};

export const SKINS: Skin[] = [
  { id: "classic", name: "Classic", price: 0, frame: ["#ffffff", "#d9e3ff"], stroke: "#7aa7ff", bar: "#39d9ff" },
  { id: "crystal", name: "Crystal", price: 500, frame: ["#eefcff", "#9fe8ff"], stroke: "#2bb8e8", bar: "#7ff4ff" },
  { id: "golden", name: "Golden", price: 1000, frame: ["#fff8d6", "#ffd45a"], stroke: "#c98a00", bar: "#ffd44a" },
  { id: "neon", name: "Neon", price: 1000, frame: ["#2a0c3d", "#5a1d7a"], stroke: "#ff4fd8", bar: "#ff4fd8" },
  { id: "diamond", name: "Diamond", price: 1500, frame: ["#ffffff", "#c8f3ff"], stroke: "#49d0ff", bar: "#ffffff" },
  { id: "galaxy", name: "Galaxy", price: 2000, frame: ["#3a2a8a", "#7a4bd6"], stroke: "#c9a6ff", bar: "#ffb3f0" }
];

function ownedSkins(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem("lb-skins-owned") || "[]");
    return Array.isArray(list) ? list.concat("classic") : ["classic"];
  } catch {
    return ["classic"];
  }
}

function saveOwned(list: string[]) {
  localStorage.setItem("lb-skins-owned", JSON.stringify([...new Set(list)]));
}

export function equippedSkin(): Skin {
  const id = localStorage.getItem("lb-skin") || "classic";
  return SKINS.find(s => s.id === id) ?? SKINS[0];
}

function gemSvg(s: Skin): string {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id="gem-${s.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s.frame[0]}"/><stop offset="1" stop-color="${s.frame[1]}"/>
    </linearGradient></defs>
    <rect x="12" y="12" width="40" height="40" rx="10" transform="rotate(45 32 32)"
      fill="url(#gem-${s.id})" stroke="${s.stroke}" stroke-width="3"/>
    <line x1="14" y1="32" x2="50" y2="32" stroke="${s.bar}" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 22 L32 32 L42 22" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" fill="none"/>
  </svg>`;
}

/* ---------------- view router ---------------- */

type ViewName = "levels" | "shop" | "achievements" | "settings";

const VIEW_IDS: Record<ViewName, string> = {
  levels: "levelsScreen",
  shop: "shopScreen",
  achievements: "achievementsScreen",
  settings: "settingsScreen"
};

export function openView(name: ViewName): void {
  for (const id of Object.values(VIEW_IDS)) $(id)?.classList.add("hidden");
  $(VIEW_IDS[name])?.classList.remove("hidden");
  window.scrollTo(0, 0);
}

export function closeView(name: ViewName): void {
  $(VIEW_IDS[name])?.classList.add("hidden");
  window.scrollTo(0, 0);
}

export function isViewOpen(name: ViewName): boolean {
  return !$(VIEW_IDS[name])?.classList.contains("hidden");
}

export function refreshGoldLabels(): void {
  const balance = walletBalance().toLocaleString();
  ["homeGold", "levelsGold", "shopGold"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = balance;
  });
}

/* ---------------- cosmetic shop ---------------- */

type ShopTab = { id: string; label: string; live: boolean };

const SHOP_TABS: ShopTab[] = [
  { id: "mirror", label: "Mirror", live: true },
  { id: "laser", label: "Laser", live: false },
  { id: "crystal", label: "Crystal", live: false },
  { id: "theme", label: "Theme", live: false },
  { id: "effects", label: "Effects", live: false }
];

let shopTab = "mirror";
let shopSelected = equippedSkin().id;

function renderShop(): void {
  const tabs = $("shopTabs");
  tabs.innerHTML = SHOP_TABS.map(t =>
    `<button type="button" class="shop-tab" data-tab="${t.id}" aria-selected="${t.id === shopTab}">${t.label}</button>`
  ).join("");

  const grid = $("shopGrid");
  const action = $("shopAction") as HTMLButtonElement;

  if (shopTab !== "mirror") {
    grid.innerHTML = `<div class="shop-soon">${SHOP_TABS.find(t => t.id === shopTab)?.label} skins are coming soon.</div>`;
    action.disabled = true;
    action.innerHTML = "<span>COMING SOON</span>";
    return;
  }

  const owned = ownedSkins();
  const equipped = equippedSkin().id;

  grid.innerHTML = SKINS.map(s => {
    const isOwned = owned.includes(s.id);
    const isEquipped = s.id === equipped;
    const status = isEquipped
      ? `<span class="owned-chip">EQUIPPED</span>`
      : isOwned
        ? `<span class="owned-chip">OWNED</span>`
        : `<span class="skin-price">${iconSvg("coin")}${s.price.toLocaleString()}</span>`;
    return `<button type="button" class="shop-card" data-skin="${s.id}" aria-pressed="${s.id === shopSelected}">
      <span class="gem">${gemSvg(s)}</span>
      <span class="skin-name">${s.name}</span>
      ${status}
    </button>`;
  }).join("");

  const pick = SKINS.find(s => s.id === shopSelected) ?? SKINS[0];
  const pickOwned = owned.includes(pick.id);
  const balance = walletBalance();

  if (pick.id === equipped) {
    action.disabled = true;
    action.innerHTML = "<span>EQUIPPED</span>";
  } else if (pickOwned) {
    action.disabled = false;
    action.innerHTML = "<span>EQUIP SELECTED</span>";
  } else if (balance < pick.price) {
    action.disabled = true;
    action.innerHTML = `<span>NEED ${(pick.price - balance).toLocaleString()} MORE</span>`;
  } else {
    action.disabled = false;
    action.innerHTML = `<span>BUY FOR ${pick.price.toLocaleString()}</span>`;
  }
  action.className = "btn btn-green";
  refreshGoldLabels();
}

export function openShop(): void {
  shopSelected = equippedSkin().id;
  renderShop();
  openView("shop");
}

function onShopAction(): void {
  const pick = SKINS.find(s => s.id === shopSelected) ?? SKINS[0];
  const owned = ownedSkins();

  if (!owned.includes(pick.id)) {
    if (!spendCoins(pick.price, `Mirror skin · ${pick.name}`)) return;
    saveOwned([...owned, pick.id]);
  }
  localStorage.setItem("lb-skin", pick.id);
  document.dispatchEvent(new CustomEvent("lb:skin-changed"));
  renderShop();
}

/* ---------------- settings ---------------- */

type SettingRow =
  | { kind: "switch"; key: string; label: string; icon: string; fallback: boolean; onChange?: (on: boolean) => void }
  | { kind: "graphics" };

function renderSettings(): void {
  const rows: SettingRow[] = [
    { kind: "switch", key: "lb-music", label: "Music", icon: "music", fallback: false },
    {
      kind: "switch", key: "lb-sound", label: "Sound Effects", icon: "sound", fallback: true,
      onChange: () => document.dispatchEvent(new CustomEvent("lb:sound-changed", { detail: prefOn("lb-sound", true) }))
    },
    { kind: "switch", key: "lb-vibrate", label: "Vibration", icon: "vibrate", fallback: false },
    { kind: "graphics" }
  ];

  const list = $("settingsList");
  list.innerHTML = rows.map(row => {
    if (row.kind === "graphics") {
      const current = graphicsLevel();
      const btn = (level: Graphics, text: string) =>
        `<button type="button" data-graphics="${level}" aria-pressed="${current === level}">${text}</button>`;
      return `<div class="setting-block">
        <div class="setting-block-head"><span class="setting-icon" data-icon="sparkle" data-icon-size="22"></span>Graphics Quality</div>
        <div class="seg">${btn("low", "Low")}${btn("medium", "Medium")}${btn("high", "High")}</div>
      </div>`;
    }
    const on = prefOn(row.key, row.fallback);
    return `<div class="setting-row">
      <span class="setting-icon" data-icon="${row.icon}" data-icon-size="22"></span>
      <span>${row.label}</span>
      <button type="button" class="switch" role="switch" data-switch="${row.key}" aria-checked="${on}" aria-label="${row.label}"></button>
    </div>`;
  }).join("");

  hydrateIcons(list);

  list.querySelectorAll<HTMLButtonElement>("[data-switch]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.switch!;
      const row = rows.find(r => r.kind === "switch" && r.key === key) as Extract<SettingRow, { kind: "switch" }>;
      const next = !prefOn(key, row.fallback);
      setPref(key, next);
      btn.setAttribute("aria-checked", String(next));
      row.onChange?.(next);
    });
  });

  list.querySelectorAll<HTMLButtonElement>("[data-graphics]").forEach(btn => {
    btn.addEventListener("click", () => {
      localStorage.setItem("lb-graphics", btn.dataset.graphics!);
      list.querySelectorAll<HTMLButtonElement>("[data-graphics]").forEach(b =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
    });
  });
}

export function openSettings(): void {
  renderSettings();
  openView("settings");
}

function resetAllProgress(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("lb-")) keys.push(key);
  }
  keys.forEach(key => localStorage.removeItem(key));
  window.location.reload();
}

/* ---------------- wiring ---------------- */

$("shopTabs").addEventListener("click", event => {
  const tab = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-tab]");
  if (!tab) return;
  shopTab = tab.dataset.tab!;
  renderShop();
});

$("shopGrid").addEventListener("click", event => {
  const card = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-skin]");
  if (!card) return;
  shopSelected = card.dataset.skin!;
  renderShop();
});

$("shopAction").addEventListener("click", onShopAction);

let resetArmed = false;
$("settingsReset").addEventListener("click", () => {
  const btn = $("settingsReset");
  if (!resetArmed) {
    resetArmed = true;
    btn.querySelector("span:last-child")!.textContent = "Tap again to confirm";
    return;
  }
  resetAllProgress();
});

$("settingsClose").addEventListener("click", () => {
  resetArmed = false;
  $("settingsReset").querySelector("span:last-child")!.textContent = "Reset Progress";
  closeView("settings");
});

["shopBack", "settingsBack", "achBack", "closeMapBtn"].forEach(id => {
  $(id).addEventListener("click", () => {
    const name = id === "shopBack" ? "shop" : id === "settingsBack" ? "settings" : id === "achBack" ? "achievements" : "levels";
    closeView(name as ViewName);
  });
});

$("homeShop").addEventListener("click", openShop);
$("homeSettings").addEventListener("click", openSettings);
$("homeLevels").addEventListener("click", () => document.dispatchEvent(new CustomEvent("lb:open-levels")));
$("homeAchievements").addEventListener("click", () => document.dispatchEvent(new CustomEvent("lb:open-achievements")));

document.addEventListener("lb:open-settings", openSettings);
document.addEventListener("lb:open-shop", openShop);

hydrateIcons();
refreshGoldLabels();
