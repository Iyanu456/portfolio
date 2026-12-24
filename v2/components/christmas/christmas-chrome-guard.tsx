"use client";

import { usePathname } from "next/navigation";

export function isChristmasRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return /^\/christmas\/?$/.test(pathname) || /^\/[^/]+\/christmas\/?$/.test(pathname);
}

export default function ChristmasRouteChromeGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (isChristmasRoute(pathname)) return null;
  return <>{children}</>;
}
