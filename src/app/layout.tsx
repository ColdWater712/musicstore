import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";
import "./shop.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

const body = Geist({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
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
    <html lang="id" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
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
