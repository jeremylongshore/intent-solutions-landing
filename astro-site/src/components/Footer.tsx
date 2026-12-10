import estateLinks from '../generated/estate-bar/links.json';
import { region, markFor } from '../data/surfaces';
// Labels and hrefs come from the canonical estate bar (/estate-bar/links.json),
// so the footer can never name a property differently from the top strip.
// The company's own ways in for engineers and firms, and the two atlases, follow the
// properties so nobody needs to know their URLs. Explore is this site's own page, so it is listed
// once, under Company, not again here.
const networkLinks = [
  ...estateLinks.links
    .filter((link) => link.site !== 'company' && link.site !== 'explore')
    .map(({ label, href }) => ({ label, href })),
  { label: 'How it works', href: '/how-it-works/' },
  { label: 'Work with us', href: '/alliance/' },
  { label: 'The estate atlas', href: '/estate-blueprint.html' },
  { label: 'Financial atlas', href: '/estate/economics/' },
];

const companyLinks = [
  { label: 'Services', href: '/services/' },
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
    <footer className="site-footer" {...region('footer')}>
      <div className="footer-grid">
        <div className="footer-brand">
          <a href="/" aria-label="Intent Solutions home">
            <img src={markFor('footer')} alt="" width="30" height="30" />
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
          /* The footer's surface (data-surface) paints its ground and resolves its tokens. */
          /* The footer follows a night closing block on the same ground: a soft rule and the
             padding part them, not a step in the ground. */
          padding: 4.5rem 1.25rem 2rem;
          border-top: 1px solid var(--divider);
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
          min-height: 44px;
          margin-bottom: 0.5rem;
          color: var(--text-primary);
          font-family: var(--font-display);
          font-weight: 900;
          text-decoration: none;
        }
        .footer-brand strong { color: var(--text-primary); }
        .footer-brand p {
          max-width: 31rem;
          margin: 0 0 1.2rem;
          color: var(--text-muted);
          font-size: 0.9rem;
          line-height: 1.7;
        }
        .footer-brand small {
          display: block;
          color: var(--text-muted);
          font-size: 0.82rem;
        }
        .footer-brand .footer-email {
          display: flex;
          align-items: center;
          min-height: 44px;
          width: fit-content;
          max-width: 100%;
          overflow-wrap: anywhere;
          font-size: 0.875rem;
        }
        .footer-mobile-links { display: none; }
        .footer-grid h2 {
          margin: 0 0 1rem;
          color: var(--text-primary);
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
          font-size: 0.86rem;
        }
        /* Links are underlined on every surface (DESIGN.md): the column, mobile, legal and email
           links read --link with an underline at rest; hover and focus brighten the colour and
           thicken the underline. The brand link above is the home mark, not a text link. */
        .footer-grid > div:not(.footer-brand) a,
        .footer-brand .footer-email,
        .footer-bottom a {
          color: var(--link);
          text-decoration: underline;
          text-decoration-thickness: 1px;
          text-underline-offset: 0.2em;
        }
        .footer-grid > div:not(.footer-brand) a:hover,
        .footer-grid > div:not(.footer-brand) a:focus-visible,
        .footer-brand .footer-email:hover,
        .footer-brand .footer-email:focus-visible,
        .footer-bottom a:hover,
        .footer-bottom a:focus-visible {
          color: var(--link-hover);
          text-decoration-thickness: 2px;
        }
        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          max-width: 72rem;
          margin: 0 auto;
          padding-top: 1.5rem;
          border-top: 1px solid var(--divider);
        }
        .footer-bottom p { margin: 0; color: var(--text-muted); font-size: 0.73rem; }
        .footer-bottom div { display: flex; flex-wrap: wrap; gap: 1.25rem; }
        .footer-bottom a { display: inline-flex; align-items: center; min-width: 44px; min-height: 44px; font-size: 0.73rem; }
        @media (max-width: 960px) {
          .footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .footer-brand { grid-column: 1 / -1; }
          .footer-bottom { align-items: flex-start; flex-direction: column; }
        }
        @media (max-width: 960px) {
          .site-footer { padding: 1.75rem 1.25rem 1.25rem; }
          .footer-grid { grid-template-columns: minmax(0, 1fr); gap: 1rem; margin-bottom: 1rem; }
          .footer-brand > a:not(.footer-email) { margin-bottom: 0.25rem; }
          .footer-brand p { margin-bottom: 0.5rem; font-size: 0.875rem; line-height: 1.5; }
          .footer-desktop-links { display: none; }
          .footer-mobile-links { display: block; min-width: 0; }
          .footer-mobile-links details { border-top: 1px solid var(--divider); }
          .footer-mobile-links summary { cursor: pointer; min-height: 48px; padding-block: 0.75rem; color: var(--text-primary); font-size: 0.9375rem; }
          .footer-mobile-links nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 1rem; padding-bottom: 0.75rem; }
          .footer-mobile-links nav a { display: flex; align-items: center; min-height: 44px; font-size: 0.875rem; overflow-wrap: anywhere; }
          .footer-bottom { padding-top: 1rem; gap: 0.5rem; }
          .footer-bottom div { column-gap: 1rem; row-gap: 0; }
        }
      `}</style>
    </footer>
  );
}
