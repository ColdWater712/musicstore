import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./shop.css";
import "./account.css";

// diunduh saat build dan disajikan dari situs sendiri
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Nadaloka Musik — toko alat musik dan studio rakit gitar",
    template: "%s — Nadaloka",
  },
  description:
    "Gitar, bass, ukulele, keyboard, dan drum dengan model 3D. Gitar dan bass bisa dirakit sendiri.",
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={instrument.variable} suppressHydrationWarning>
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
