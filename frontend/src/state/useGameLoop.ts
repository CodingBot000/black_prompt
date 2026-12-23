import { useEffect } from "react";
import { BUBBLE_TICK_MS, FAST_DAY_DURATION_MS, NORMAL_DAY_DURATION_MS } from "../engine/constants";

interface UseGameLoopOptions {
  isRunning: boolean;
  isModalOpen: boolean;
  speed: 1 | 2;
  hasEnding: boolean;
  onTickDay: () => void;
  onTickBubbles: (deltaMs: number) => void;
}

export function useGameLoop({
  isRunning,
  isModalOpen,
  speed,
  hasEnding,
  onTickDay,
  onTickBubbles,
}: UseGameLoopOptions) {
  useEffect(() => {
    if (!isRunning || isModalOpen || hasEnding) return;
    const intervalMs = speed === 2 ? FAST_DAY_DURATION_MS : NORMAL_DAY_DURATION_MS;
    const timer = window.setInterval(onTickDay, intervalMs);
    return () => window.clearInterval(timer);
  }, [isRunning, isModalOpen, speed, hasEnding, onTickDay]);

  useEffect(() => {
    if (!isRunning || isModalOpen || hasEnding) return;
    const timer = window.setInterval(() => onTickBubbles(BUBBLE_TICK_MS), BUBBLE_TICK_MS);
    return () => window.clearInterval(timer);
  }, [isRunning, isModalOpen, hasEnding, onTickBubbles]);
}
