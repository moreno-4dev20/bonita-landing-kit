import Link from 'next/link';
import { landingContent } from '@/content/landing';

export function Footer(): JSX.Element {
  return (
    <footer
      id="contato"
      className="border-t border-bonita-green-100 bg-bonita-green-900 text-bonita-white"
    >
      <div className="container mx-auto px-4 py-16 md:py-20">
        {/* Contact section */}
        <div className="mb-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Contact info */}
          <div>
            <h3 className="mb-4 text-lg font-bold">Contato</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-bonita-green-300">
                  {landingContent.contact.whatsapp.label}
                </p>
                <a
                  href={`https://wa.me/${landingContent.contact.whatsapp.e164}`}
                  className="transition-colors hover:text-bonita-green-300"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {landingContent.contact.whatsapp.number}
                </a>
              </div>
              <div>
                <p className="font-semibold text-bonita-green-300">
                  {landingContent.contact.instagram.label}
                </p>
                <a
                  href={landingContent.contact.instagram.url}
                  className="transition-colors hover:text-bonita-green-300"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {landingContent.contact.instagram.handle}
                </a>
              </div>
              <div>
                <p className="text-xs text-bonita-green-100">CNPJ: {landingContent.contact.cnpj}</p>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-4 text-lg font-bold">Rápidos</h3>
            <ul className="space-y-2 text-sm">
              {landingContent.header.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-bonita-green-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <h3 className="mb-4 text-lg font-bold">Legal</h3>
            <ul className="space-y-2 text-sm">
              {landingContent.footer.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-bonita-green-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="my-8 border-t border-bonita-green-700" />

        {/* Copyright */}
        <div className="text-center text-sm text-bonita-green-100">
          <p>{landingContent.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
