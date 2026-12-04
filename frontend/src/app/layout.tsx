import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import "./globals.css";
import "./shop.css";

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
    default: "Nadaloka Musik — gitar dan bass, atau rakit sendiri",
    template: "%s — Nadaloka",
  },
  description:
    "Toko gitar dan bass dengan studio 3D: pilih model jadi atau rakit bentuk, warna, senar, dan stikernya sendiri.",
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
              "document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('enter-fallback')},3500)",
          }}
        />
        <a href="#main" className="skip">Lewati ke konten</a>
        <Header />
        {children}
      </body>
    </html>
  );
}
