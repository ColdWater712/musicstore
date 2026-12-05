import Link from "next/link";
import { Logo } from "./Header";
import { MotionToggle } from "./MotionToggle";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <Logo />
          <p>Toko alat musik. Gitar dan bass bisa kamu rakit sendiri di studio 3D.</p>
        </div>
        <nav aria-label="Toko">
          <h2>Toko</h2>
          <Link href="/instruments/guitar">Gitar</Link>
          <Link href="/instruments/bass">Bass</Link>
          <Link href="/instruments/ukulele">Ukulele</Link>
          <Link href="/instruments/keyboard">Keyboard</Link>
          <Link href="/instruments/drum">Drum</Link>
          <Link href="/build">Rakit sendiri</Link>
        </nav>
        <nav aria-label="Bantuan">
          <h2>Bantuan</h2>
          <Link href="/cart">Keranjang</Link>
          <Link href="/pesanan" prefetch={false}>
            Pesanan saya
          </Link>
          <a href="mailto:halo@nadaloka.example">halo@nadaloka.example</a>
        </nav>
      </div>
      <div className="wrap site-footer__fine">
        <span>Katalog dan harga di situs ini adalah contoh. Pembayaran hanya simulasi.</span>
        <MotionToggle />
      </div>
    </footer>
  );
}
