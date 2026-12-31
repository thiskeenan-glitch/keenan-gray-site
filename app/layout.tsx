import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "./components/JsonLd";
import { MobileNav } from "./components/MobileNav";
import { ScrollReveal } from "./components/ScrollReveal";
import { site, socialLinks } from "./data";
import { getImageDimensions } from "./media";
import {
  defaultOgImage,
  filmshowOrganizationSchema,
  personSchema,
  siteDescription,
  siteTitle,
  websiteSchema,
  withContext,
} from "./seo";
import "./globals.css";

const defaultOgDimensions = getImageDimensions(defaultOgImage);
const brandMarkDimensions = getImageDimensions("/bluebird-cowboy.png");
const faviconHref = "/favicon-cowboy.ico?v=20261030";
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: siteTitle,
    template: "%s | Keenan Gray",
  },
  description: siteDescription,
  applicationName: "Keenan Gray",
  category: "film portfolio",
  creator: "Keenan Gray",
  publisher: "Keenan Gray",
  keywords: [
    "Keenan Gray",
    "film director",
    "commercial director",
    "Brooklyn director",
    "New York filmmaker",
    "narrative director",
    "cinematic commercials",
    "branded films",
    "Filmshow",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: googleVerification
    ? {
        google: googleVerification,
      }
    : undefined,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: site.url,
    siteName: "Keenan Gray",
    images: [
      {
        url: defaultOgImage,
        ...defaultOgDimensions,
        alt: "A cinematic still from Keenan Gray's film work.",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [defaultOgImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const navItems = [
    { label: "Projects", href: "/work" },
    { label: "Filmshow", href: "/work/filmshow" },
    { label: "Me", href: "/about" },
  ];

  return (
    <html lang="en">
      <head>
        <link rel="icon" href={faviconHref} type="image/x-icon" sizes="16x16 32x32 48x48 64x64" />
        <link rel="shortcut icon" href={faviconHref} />
        {gaMeasurementId ? (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaMeasurementId)});
(function () {
  if (window.__kgTracking) return;
  window.__kgTracking = true;
  function track(name, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, Object.assign({ page_path: window.location.pathname }, params || {}));
    }
  }
  document.addEventListener('click', function (event) {
    var link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    try {
      var url = new URL(link.href, location.href);
      var host = url.hostname.replace(/^www\\./, '');
      if (url.protocol === 'mailto:') track('contact_email_click');
      else if (url.origin === location.origin && url.pathname.replace(/\\/$/, '') === '/contact') track('contact_cta_click');
      else if (host === 'bydenne.com') track('denne_referral_click');
      else if (host === 'filmshow.org') track('filmshow_referral_click');
      else if (host === 'canva.link' && link.classList.contains('personal-deck-link')) track('director_deck_click');
      else if (url.origin === location.origin && url.pathname.startsWith('/work/')) track('project_click', { project_path: url.pathname });
    } catch (_) { /* Analytics must never interrupt navigation. */ }
  }, true);
  var started = new WeakSet();
  document.addEventListener('focusin', function (event) {
    var form = event.target instanceof Element ? event.target.closest('form.contact-form') : null;
    if (form && !started.has(form)) {
      started.add(form);
      track('inquiry_form_start');
    }
  }, true);
  document.addEventListener('submit', function (event) {
    if (event.target instanceof HTMLFormElement && event.target.matches('form.contact-form')) track('inquiry_submit_attempt');
  }, true);
})();

`,
              }}
            />
            <script defer src="/video-telemetry.js" />
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
                gaMeasurementId,
              )}`}
            />
          </>
        ) : null}
      </head>
      <body>
        <JsonLd
          data={withContext([
            personSchema(),
            websiteSchema(),
            filmshowOrganizationSchema(),
          ])}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header" aria-label="Site header">
          <Link className="wordmark" href="/" aria-label="Keenan Gray home">
            <span>Keenan Gray</span>
          </Link>
          <Link className="header-cowboy-link" href="/" aria-label="Keenan Gray home">
            <img
              className="brand-mark"
              src="/bluebird-cowboy.png"
              alt=""
              width={brandMarkDimensions?.width}
              height={brandMarkDimensions?.height}
              aria-hidden="true"
            />
          </Link>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <MobileNav navItems={navItems} socialLinks={socialLinks} />
        </header>
        <ScrollReveal />
        {children}
        <footer className="site-footer">
          <Link className="footer-wordmark" href="/" aria-label="Keenan Gray home">
            <img
              className="brand-mark"
              src="/bluebird-cowboy.png"
              alt=""
              width={brandMarkDimensions?.width}
              height={brandMarkDimensions?.height}
              aria-hidden="true"
            />
            <span>Keenan Gray</span>
          </Link>
          <div>
            {socialLinks.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        </footer>
      </body>
    </html>
  );
}
