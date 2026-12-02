"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Tracks whether a form has been touched since it was loaded and warns before
 * the tab closes. Same-page navigation cannot be intercepted reliably in the App
 * Router, so the save bar also states plainly when there are unsaved changes.
 */
export function useDirty() {
  const [dirty, setDirty] = useState(false);

  const markDirty = useCallback(() => setDirty(true), []);
  const reset = useCallback(() => setDirty(false), []);

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);

  return { dirty, markDirty, reset };
}
