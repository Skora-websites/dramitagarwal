"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

let hasCompletedInitialMount = false;

/**
 * Subtle optical page settle on client-side route changes.
 *
 * Skips the initial SSR hydration frame so LCP is never delayed, and skips
 * `/admin` routes so CMS workflows stay instantaneous. Removes its animation
 * class once settled so `position: sticky` descendants keep working cleanly.
 */
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [animate, setAnimate] = useState(
    () => hasCompletedInitialMount && !pathname?.startsWith("/admin"),
  );

  useEffect(() => {
    hasCompletedInitialMount = true;
  }, []);

  if (!animate) {
    return <>{children}</>;
  }

  return (
    <div
      className="page-transition-enter"
      onAnimationEnd={() => setAnimate(false)}
    >
      {children}
    </div>
  );
}
