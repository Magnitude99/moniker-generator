import { useCallback } from "react";

const sparkleColors = [
  "#ff4ecd", "#37d5ff", "#7cffa9", "#ffdd57", "#a78bfa", "#ff7849",
];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useSparkle() {
  const sparkle = useCallback((anchorEl: HTMLElement) => {
    const rect = anchorEl.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const s = document.createElement("div");
      s.className = "sparkle";
      s.style.left = `${rect.left + rect.width / 2 + randInt(-40, 40)}px`;
      s.style.top = `${rect.top + 14 + randInt(-6, 12)}px`;
      s.style.background = pick(sparkleColors);
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 950);
    }
  }, []);

  return sparkle;
}
