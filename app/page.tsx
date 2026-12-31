import type { Metadata } from "next";
import Link from "next/link";
import { HeroVideo } from "./components/HeroVideo";
import { JsonLd } from "./components/JsonLd";
import { ProjectLink } from "./components/ProjectLink";
import { projects, site } from "./data";
import { getImageDimensions } from "./media";
import {
  breadcrumbSchema,
  defaultOgImage,
  projectItemListSchema,
  siteDescription,
  siteTitle,
  webPageSchema,
  withContext,
} from "./seo";

const headshotDimensions = getImageDimensions("/media/optimized/about-headshot.jpg");
const ogDimensions = getImageDimensions(defaultOgImage);
const heroLaurels = [
  {
    src: "/media/optimized/toy-gun-laurel-hollyshorts.png",
    alt: "HollyShorts Film Festival official selection 2026.",
  },
  {
    src: "/media/optimized/toy-gun-laurel-riiff.png",
    alt: "Flickers Rhode Island International Film Festival official competition 2026.",
  },
  {
    src: "/media/optimized/toy-gun-laurel-bushwick.png",
    alt: "Bushwick Film Festival official selection 2026.",
  },
];

export const metadata: Metadata = {
  title: {
    absolute: siteTitle,
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Keenan Gray",
    "Brooklyn film director",
    "New York filmmaker",
    "commercial director",
    "narrative director",
    "branded films",
    "Filmshow founder",
  ],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: site.url,
    images: [
      {
        url: defaultOgImage,
        ...ogDimensions,
        alt: "A cinematic still from Keenan Gray's film work.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [defaultOgImage],
  },
};

export default function Home() {
  const selected = projects;

  return (
    <main id="main">
      <JsonLd
        data={withContext([
          webPageSchema({
            path: "/",
            name: siteTitle,
            description: siteDescription,
            primaryImage: defaultOgImage,
          }),
          breadcrumbSchema([{ name: "Home", path: "/" }]),
          projectItemListSchema(selected),
        ])}
      />
      <section className="hero">
        <HeroVideo />
        <div className="hero-copy">
          <p className="hero-role">Film Director</p>
          <h1>Keenan Gray</h1>
          <div className="hero-laurels" aria-label="Toy Gun festival selections">
            {heroLaurels.map((laurel) => {
              const dimensions = getImageDimensions(laurel.src);

              return (
                <img
                  key={laurel.src}
                  src={laurel.src}
                  alt={laurel.alt}
                  width={dimensions?.width}
                  height={dimensions?.height}
                  loading="eager"
                  decoding="async"
                />
              );
            })}
          </div>
        </div>
      </section>

      <section className="section selected-work">
        <div className="section-heading split">
          <div>
            <p className="scarlet">Projects</p>
            <h2>Projects</h2>
          </div>
          <Link className="button" href="/work">
            Projects
          </Link>
        </div>
        <div className="selected-grid">
          {selected.map((project, index) => (
            <ProjectLink
              key={project.slug}
              project={project}
              priority={index < 2}
            />
          ))}
        </div>
      </section>

      <section className="section personal-statement">
        <h2>
          <Link href="/about">Me</Link>
        </h2>
        <Link className="personal-photo-link" href="/about" aria-label="Read more about Keenan Gray">
          <img
            src="/media/optimized/about-headshot.jpg"
            alt="Portrait of Keenan Gray."
            width={headshotDimensions?.width}
            height={headshotDimensions?.height}
            sizes="(max-width: 720px) 58vw, 320px"
            loading="lazy"
            decoding="async"
          />
        </Link>
        <div>
          <p>
            Brooklyn-based film director working across narrative films, commercials and comedy.
            Mountain-born, Keenan Gray combines the physicality of his twelve years as a circus
            performer with the sharp comedic instincts he developed at{" "}
            <em>Saturday Night Live</em>. He explores outlandish concepts with
            emotional authenticity, directing loosely enough for performances to
            feel natural and unscripted, then editing like it&apos;s surgery.
          </p>
          <a className="button personal-deck-link" href={site.deck} target="_blank" rel="noreferrer">
            Director&apos;s Deck
          </a>
        </div>
      </section>

      <section className="section contact-close">
        <p className="scarlet">Contact</p>
        <h2>Contact</h2>
        <p className="contact-dare">Say hi, I dare you.</p>
        <div className="contact-actions">
          <a className="button button-solid" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          <Link className="button" href="/contact">
            Start an Inquiry
          </Link>
        </div>
      </section>
    </main>
  );
}
