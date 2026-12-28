"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Next skips history entries that it didn't make itself, such as the one a plain "#main" link
 * leaves behind. Going back to one from another page would change the address and nothing else,
 * so then the page is loaded again.
 */
export function BackGuard() {
  const path = usePathname();
  useEffect(() => {
    const check = (e: PopStateEvent) => {
      if (!e.state && location.pathname !== path) location.reload();
    };
    addEventListener("popstate", check);
    return () => removeEventListener("popstate", check);
  }, [path]);
  return null;
}
