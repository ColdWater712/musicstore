"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type User } from "@/lib/orders";

/** "Masuk" bila belum punya sesi, "Akun" bila sudah. */
export function AccountLink() {
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let stale = false;
    api<{ user: User | null }>("/auth/me").then((result) => {
      if (!stale && result.ok) setUser(result.data.user);
    });
    return () => {
      stale = true;
    };
  }, [path]);

  return (
    <Link
      href={user ? "/pesanan" : "/masuk"}
      prefetch={false}
      className="account-link"
      aria-current={path === "/masuk" || path?.startsWith("/pesanan") ? "page" : undefined}
      title={user ? `Akun ${user.name}` : "Masuk"}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
      </svg>
      <span className="account-link__text">{user ? "Akun" : "Masuk"}</span>
    </Link>
  );
}
