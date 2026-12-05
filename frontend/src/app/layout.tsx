import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./shop.css";
import "./account.css";

// TeX Gyre Heros: tiruan Helvetica berlisensi bebas (lihat src/fonts).
const heros = localFont({
  variable: "--font-heros",
  display: "swap",
  src: [
    { path: "../fonts/texgyreheros-regular.otf", weight: "400", style: "normal" },
    { path: "../fonts/texgyreheros-bold.otf", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: {
    default: "Nadaloka Musik — toko alat musik dan studio rakit gitar",
    template: "%s — Nadaloka",
  },
  description:
    "Gitar, bass, ukulele, keyboard, dan drum dengan model 3D. Gitar dan bass bisa dirakit sendiri.",
};

export const viewport: Viewport = {
  themeColor: "#14100c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={heros.variable} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{if(localStorage.getItem('nadaloka-motion')==='off')document.documentElement.dataset.motion='off'}catch(e){}setTimeout(function(){document.documentElement.classList.add('enter-fallback')},3500)",
          }}
        />
        <a href="#main" className="skip">Lewati ke konten</a>
        <SmoothScroll />
        <Header />
        {children}
      </body>
    </html>
  );
}
