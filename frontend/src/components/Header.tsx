"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getLenis } from "@/lib/scroll";
import { useCart } from "@/store/cart";
import { AccountLink } from "@/components/account/AccountLink";

const LINKS = [
  { href: "/instruments/guitar", label: "Gitar" },
  { href: "/instruments/bass", label: "Bass" },
  { href: "/instruments/ukulele", label: "Ukulele" },
  { href: "/instruments/keyboard", label: "Keyboard" },
  { href: "/instruments/drum", label: "Drum" },
  { href: "/build", label: "Rakit sendiri" },
];

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Nadaloka, beranda">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="20" height="20" rx="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 4v14M11 4v14M15 4v14" stroke="currentColor" strokeWidth="1" opacity=".55" />
        <path d="M3.5 8.5h15M3.5 13.5h15" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span>Nadaloka</span>
    </Link>
  );
}

export function Header() {
  const path = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === path;
  const { items, ready } = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (open) getLenis()?.stop();
    return () => {
      document.documentElement.classList.remove("menu-open");
      getLenis()?.start();
    };
  }, [open]);

  return (
    <header className="site-header" data-open={open}>
      <div className="site-header__row">
        <Logo />
        <nav className="site-nav" aria-label="Utama" id="site-nav">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="navlink"
              aria-current={path?.startsWith(l.href) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__tools">
          <AccountLink />
          <Link href="/cart" className="cart-link" aria-label={`Keranjang, ${ready ? count : 0} barang`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1.2 11H6.2L5 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {/* key: angka berdenyut sekali setiap kali isi keranjang berubah */}
            <motion.span
              key={ready ? count : 0}
              className="cart-link__count"
              data-n={ready ? count : 0}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {ready ? count : 0}
            </motion.span>
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpenFor(open ? null : path)}
          >
            <span className="sr-only">{open ? "Tutup menu" : "Buka menu"}</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
