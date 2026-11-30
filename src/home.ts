/* ============================================================
   LIGHT BENDER — HOME SCREEN CONTROLLER
   Runs on load. The puzzle (main.ts) renders behind the home
   screen; home hides itself when the player starts a level.

   Events (dispatched on document):
   - "lb:play-level"   (detail = level number)  -> main loads level
   - "lb:show-home"                              -> main asks us to show home
   ============================================================ */

import { walletBalance } from "./wallet";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const home = $("homeScreen");

function safeNumber(value: string | null, fallback = 0): number {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) ? Math.floor(parsed) : fallback;
}

function unlockedLevel(): number {
  return Math.max(1, Math.min(100, safeNumber(localStorage.getItem("lb-level"), 1)));
}

function campaignStars(): number {
  let stars = 0;
  for (let n = 1; n <= 100; n++) stars += safeNumber(localStorage.getItem(`lb-stars-${n}`), 0);
  return stars;
}

/** First level the player has not solved yet (within the unlocked range). */
function firstIncompleteLevel(): number {
  const unlocked = unlockedLevel();
  for (let n = 1; n <= unlocked; n++) {
    if (safeNumber(localStorage.getItem(`lb-stars-${n}`), 0) === 0) return n;
  }
  return unlocked;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/* ---------------- rendering ---------------- */

export function refreshHome(): void {
  const unlocked = unlockedLevel();

  $("homeGold").textContent = walletBalance().toLocaleString();
  $("homeContinueLabel").textContent = `CONTINUE — LEVEL ${pad(unlocked)}`;
  $("homeCampaignLevel").textContent = `${pad(unlocked)} / 100`;
  $("homeCampaignStars").textContent = `${campaignStars()} / 300`;
  $("homeCampaignBar").style.width = `${unlocked}%`;
}

export function showHome(): void {
  home.classList.remove("hidden");
  window.scrollTo(0, 0);
  refreshHome();
}

export function hideHome(): void {
  home.classList.add("hidden");
}

/* ---------------- navigation ---------------- */

function playLevel(n: number): void {
  hideHome();
  window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent("lb:play-level", { detail: n }));
}

$("homePlay").addEventListener("click", () => playLevel(firstIncompleteLevel()));
$("homeContinue").addEventListener("click", () => playLevel(unlockedLevel()));

document.addEventListener("lb:show-home", showHome);
document.addEventListener("lb:hide-home", hideHome);

refreshHome();
