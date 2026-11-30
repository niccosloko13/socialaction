import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Social Acting — A gente entra em cena",
  description: "Experiências sociais interpretadas por atores reais. Escolha uma história, agende sua ligação e entre em cena.",
  applicationName: "Social Acting"
};

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Social Acting, página inicial">
      <span className="brand-mark">sa<span>✳</span></span>
      <span className="brand-name">social acting<span>.</span></span>
    </Link>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className="main-nav" aria-label="Navegação principal">
          <Link href="/experiencias">Experiências</Link>
          <Link href="/como-funciona">Como funciona</Link>
          <Link href="/elenco">Nosso elenco</Link>
        </nav>
        <Link className="nav-cta" href="/experiencias">Escolher experiência <span>↗</span></Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <Brand />
          <p className="footer-tagline">A gente entra em cena.<br />Você vive a história.</p>
        </div>
        <div className="footer-links">
          <div><span className="footer-label">EXPLORE</span><Link href="/experiencias">Experiências</Link><Link href="/como-funciona">Como funciona</Link><Link href="/elenco">Nosso elenco</Link></div>
          <div><span className="footer-label">SOCIAL ACTING</span><Link href="/como-funciona#presentes">Presentear alguém</Link><Link href="/como-funciona#seguranca">Segurança e respeito</Link></div>
        </div>
      </div>
      <div className="footer-bottom"><span>© 2026 Social Acting. Uma ideia ganha vida.</span><span>Ficção interativa. Pessoas reais. Consentimento sempre.</span></div>
    </footer>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
