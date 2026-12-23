import { useCallback, useEffect, useState } from "react";

interface DocumentElementWithWebkit extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface DocumentWithWebkit extends Document {
  webkitFullscreenElement?: Element | null;
}

interface OrientationWithLock {
  lock?: (orientation: "landscape" | "portrait" | "any") => Promise<void>;
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function useMobileFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncViewportHeight = () => {
      const vh = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty("--app-height", `${Math.round(vh)}px`);
    };

    const syncFullscreenState = () => {
      const doc = document as DocumentWithWebkit;
      setIsFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
      syncViewportHeight();
    };

    syncViewportHeight();
    syncFullscreenState();

    window.addEventListener("resize", syncViewportHeight);
    window.addEventListener("orientationchange", syncViewportHeight);
    window.visualViewport?.addEventListener("resize", syncViewportHeight);
    window.visualViewport?.addEventListener("scroll", syncViewportHeight);
    document.addEventListener("fullscreenchange", syncFullscreenState);
    document.addEventListener("webkitfullscreenchange", syncFullscreenState);

    return () => {
      window.removeEventListener("resize", syncViewportHeight);
      window.removeEventListener("orientationchange", syncViewportHeight);
      window.visualViewport?.removeEventListener("resize", syncViewportHeight);
      window.visualViewport?.removeEventListener("scroll", syncViewportHeight);
      document.removeEventListener("fullscreenchange", syncFullscreenState);
      document.removeEventListener("webkitfullscreenchange", syncFullscreenState);
    };
  }, []);

  const requestGameFullscreen = useCallback(async (lockLandscape = false) => {
    try {
      const el = document.documentElement as DocumentElementWithWebkit;
      if (!document.fullscreenElement) {
        if (typeof el.requestFullscreen === "function") {
          await el.requestFullscreen();
        } else if (typeof el.webkitRequestFullscreen === "function") {
          await el.webkitRequestFullscreen();
        }
      }
      if (lockLandscape && "orientation" in screen) {
        const orientation = screen.orientation as unknown as OrientationWithLock;
        await orientation?.lock?.("landscape").catch(() => {});
      }
    } catch {
      // Ignore blocked fullscreen requests (e.g. desktop iframes or iOS Safari)
    }

    if (isIOS()) {
      window.setTimeout(() => {
        try {
          window.scrollTo(0, 1);
        } catch {
          // ignore
        }
      }, 60);
    }
  }, []);

  return { isFullscreen, requestGameFullscreen };
}
