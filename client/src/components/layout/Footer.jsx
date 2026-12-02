import { Link } from "react-router-dom";
import Container from "../ui/Container.jsx";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-charcoal text-white/80">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-medium text-white">Ochre &amp; Ash</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            A Providence-based gallery representing independent painters, photographers,
            sculptors, and illustrators, and connecting their work with collectors.
          </p>
          <div className="mt-6 flex gap-4 text-sm">
            <a href="https://instagram.com/ochreandash" className="hover:text-brass">
              Instagram
            </a>
            <a href="https://linkedin.com/company/ochreandash" className="hover:text-brass">
              LinkedIn
            </a>
            <a href="https://pinterest.com/ochreandash" className="hover:text-brass">
              Pinterest
            </a>
          </div>
        </div>

        <FooterColumn
          title="Gallery"
          links={[
            { to: "/about", label: "About us" },
            { to: "/artists", label: "Artists" },
            { to: "/gallery", label: "Gallery" },
            { to: "/collections", label: "Collections" },
            { to: "/blog", label: "Journal" },
          ]}
        />

        <FooterColumn
          title="Commissions"
          links={[
            { to: "/commissions", label: "Portrait commissions" },
            { to: "/commissions", label: "Illustration commissions" },
            { to: "/commissions", label: "Art consultation" },
            { to: "/contact", label: "Make an enquiry" },
          ]}
        />

        <div>
          <p className="text-sm font-medium text-white">Get in touch</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>42 Foundry Lane, Providence, RI 02903</li>
            <li>
              <a href="tel:+14015550173" className="hover:text-brass">
                +1 (401) 555-0173
              </a>
            </li>
            <li>
              <a href="mailto:hello@ochreandash.gallery" className="hover:text-brass">
                hello@ochreandash.gallery
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10 py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-white/50 sm:flex-row">
          <p>© {year} Ochre & Ash Fine Art. All rights reserved.</p>
          <p>Design inspired by the Blockskit Interior Design theme.</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <p className="text-sm font-medium text-white">{title}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {links.map((link, i) => (
          <li key={`${link.to}-${i}`}>
            <Link to={link.to} className="hover:text-brass">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
