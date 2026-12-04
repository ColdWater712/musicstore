import Link from "next/link";
import { Logo } from "./Header";
import { MotionToggle } from "./MotionToggle";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <Logo />
          <p>Toko alat musik dengan studio rakit gitar dan bass tiga dimensi.</p>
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
          <a href="mailto:halo@nadaloka.example">halo@nadaloka.example</a>
        </nav>
      </div>
      <div className="wrap site-footer__fine">
        <span>Katalog dan harga di situs ini adalah contoh.</span>
        <MotionToggle />
      </div>
    </footer>
  );
}
