import estateLinks from '../generated/estate-bar/links.json';
// Labels and hrefs come from the canonical estate bar (/estate-bar/links.json),
// so the footer can never name a property differently from the top strip.
// The company's own ways in for engineers and firms, and the two atlases, follow the
// properties so nobody needs to know their URLs.
const networkLinks = [
  ...estateLinks.links
    .filter((link) => link.site !== 'company')
    .map(({ label, href }) => ({ label, href })),
  { label: 'How it works', href: '/how-it-works/' },
  { label: 'Work with us', href: '/alliance/' },
  { label: 'The estate atlas', href: '/estate-blueprint.html' },
  { label: 'Financial atlas', href: '/estate/economics/' },
];

const companyLinks = [
  { label: 'Explore', href: '/projects/' },
  { label: 'The estate', href: '/estate/' },
  { label: 'Field notes', href: '/field-notes/' },
  { label: 'About', href: '/about/' },
  { label: 'Our team', href: '/about/#team' },
  { label: 'Contact', href: '/contact/' },
  { label: 'Support', href: '/support/' },
  { label: 'Site map', href: '/site-map/' },
  { label: 'GitHub', href: 'https://github.com/jeremylongshore' },
];

const legalLinks = [
  { label: 'Terms', href: '/terms/' },
  { label: 'Privacy', href: '/privacy/' },
  { label: 'Data retention', href: '/data-retention/' },
  { label: 'Acceptable use', href: '/acceptable-use/' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <a href="/" aria-label="Intent Solutions home">
            <img src="/images/logo-mark-yellow.png" alt="" width="30" height="30" />
            <span>Intent <strong>Solutions</strong></span>
          </a>
          <p>Applied AI engineering with a defined outcome, inspectable evidence, and knowledge your team can carry forward.</p>
          <small>Gulf Shores, Alabama</small>
          <a className="footer-email" href="mailto:support@intentsolutions.io">support@intentsolutions.io</a>
        </div>

        <div className="footer-desktop-links">
          <h2>Network</h2>
          {networkLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </div>

        <div className="footer-desktop-links">
          <h2>Company</h2>
          {companyLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </div>
        <div className="footer-mobile-links">
          {[
            { title: 'Network', links: networkLinks },
            { title: 'Company', links: companyLinks },
          ].map(({ title, links }) => (
            <details key={title}>
              <summary>{title}</summary>
              <nav aria-label={`Footer ${title.toLowerCase()}`}>
                {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
              </nav>
            </details>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Intent Solutions. Judge the receipts, not the résumé.</p>
        <div>
          {legalLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </div>
      </div>

      <style>{`
        .site-footer {
          /* The footer is the one black sign on the page: its tokens are re-pointed here only. */
          --intent-text: var(--stripe-white);
          --intent-muted: var(--sign-muted-on-black);
          --intent-brand: var(--stripe-white);
          --intent-accent-hi: var(--intent-stripe);
          --intent-line-soft: var(--stripe-white-16);
          padding: 4.5rem 1.25rem 2rem;
          background: var(--intent-sign);
          color: var(--intent-text);
          border-top: 2px solid var(--intent-sign);
        }
        .footer-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.8fr) repeat(2, minmax(9rem, 0.65fr));
          gap: 3rem;
          max-width: 72rem;
          margin: 0 auto 3.5rem;
        }
        .footer-brand > a:not(.footer-email) {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 1rem;
          color: var(--intent-text);
          font-family: var(--font-display);
          font-weight: 900;
          text-decoration: none;
        }
        .footer-brand strong { color: var(--intent-brand); }
        .footer-brand p {
          max-width: 31rem;
          margin: 0 0 1.2rem;
          color: var(--intent-muted);
          font-size: 0.9rem;
          line-height: 1.7;
        }
        .footer-brand small {
          display: block;
          color: var(--intent-muted);
          font-size: 0.82rem;
        }
        .footer-brand .footer-email {
          display: flex;
          align-items: center;
          min-height: 44px;
          width: fit-content;
          max-width: 100%;
          overflow-wrap: anywhere;
          color: var(--intent-muted);
          font-size: 0.875rem;
          text-underline-offset: 0.2em;
        }
        .footer-mobile-links { display: none; }
        .footer-grid h2 {
          margin: 0 0 1rem;
          color: var(--intent-accent-hi);
          font-family: var(--font-body);
          font-size: 0.82rem;
          font-weight: 700;
        }
        .footer-grid > div:not(.footer-brand) > a {
          display: flex;
          align-items: center;
          min-height: 44px;
          width: fit-content;
          max-width: 100%;
          overflow-wrap: anywhere;
          margin-bottom: 0.2rem;
          color: var(--intent-muted);
          font-size: 0.86rem;
          text-decoration: none;
        }
        .footer-grid a:hover,
        .footer-grid a:focus-visible,
        .footer-bottom a:hover,
        .footer-bottom a:focus-visible { color: var(--intent-text); }
        .footer-grid a:active,
        .footer-bottom a:active { color: var(--intent-accent-hi); }
        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          max-width: 72rem;
          margin: 0 auto;
          padding-top: 1.5rem;
          border-top: 1px solid var(--intent-line-soft);
        }
        .footer-bottom p { margin: 0; color: var(--intent-muted); font-size: 0.73rem; }
        .footer-bottom div { display: flex; flex-wrap: wrap; gap: 1.25rem; }
        .footer-bottom a { display: inline-flex; align-items: center; min-height: 44px; color: var(--intent-muted); font-size: 0.73rem; text-decoration: none; }
        a:focus-visible { outline: 2px solid var(--intent-accent-hi); outline-offset: 3px; }
        @media (max-width: 960px) {
          .footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .footer-brand { grid-column: 1 / -1; }
          .footer-bottom { align-items: flex-start; flex-direction: column; }
        }
        @media (max-width: 960px) {
          .site-footer { padding: 1.75rem 1.25rem 1.25rem; }
          .footer-grid { grid-template-columns: minmax(0, 1fr); gap: 1rem; margin-bottom: 1rem; }
          .footer-brand > a:not(.footer-email) { margin-bottom: 0.5rem; }
          .footer-brand p { margin-bottom: 0.5rem; font-size: 0.875rem; line-height: 1.5; }
          .footer-desktop-links { display: none; }
          .footer-mobile-links { display: block; min-width: 0; }
          .footer-mobile-links details { border-top: 1px solid var(--intent-line-soft); }
          .footer-mobile-links summary { cursor: pointer; min-height: 48px; padding-block: 0.75rem; color: var(--intent-text); font-size: 0.9375rem; }
          .footer-mobile-links summary:focus-visible { outline: 2px solid var(--intent-accent-hi); outline-offset: 3px; }
          .footer-mobile-links nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 1rem; padding-bottom: 0.75rem; }
          .footer-mobile-links nav a { display: flex; align-items: center; min-height: 44px; color: var(--intent-muted); font-size: 0.875rem; overflow-wrap: anywhere; }
          .footer-bottom { padding-top: 1rem; gap: 0.5rem; }
          .footer-bottom div { column-gap: 1rem; row-gap: 0; }
        }
      `}</style>
    </footer>
  );
}
