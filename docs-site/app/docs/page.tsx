import Link from "next/link";
import { learnPaths } from "@/app/lib/learnPaths";
import { withCanonical } from "@/app/lib/pageMetadata";
import { PHOSPHOR_PATHS, type PhosphorIconName } from "@/app/lib/phosphorIcons";

export const metadata = withCanonical({}, "/docs");

type DocSection = {
  title: string;
  description: string;
  href: string;
  icon: PhosphorIconName;
};

const GETTING_STARTED: DocSection[] = [
  {
    title: "Your first query",
    description: "A real result in two minutes: in the browser, over OData, or in Python",
    href: "/docs/getting-started/first-query",
    icon: "lightning",
  },
  {
    title: "Logging in",
    description: "Set up your account and get access to the platform",
    href: "/docs/getting-started/registration",
    icon: "sign-in",
  },
  {
    title: "Site tour",
    description: "Learn your way around the interface and key features",
    href: "/docs/getting-started/quick-start",
    icon: "map-trifold",
  },
  {
    title: "Load and query data",
    description: "Import data and run your first query",
    href: "/docs/getting-started/reading-data",
    icon: "database",
  },
];

const CORE_CONCEPTS: DocSection[] = [
  {
    title: "Enterprise security",
    description: "Lock your people to your billing account with a verified email domain, and protect your data",
    href: "/docs/core-concepts/enterprise-security",
    icon: "lock",
  },
  {
    title: "Access and permissions",
    description: "Understand how access control works",
    href: "/docs/core-concepts/access-and-permissions",
    icon: "lock",
  },
  {
    title: "Cost model",
    description: "Learn how costs are calculated",
    href: "/docs/core-concepts/cost-model",
    icon: "coins",
  },
];

// Linked from the landing page rather than left at the bottom of the sidebar:
// what the engine does *not* do is the first thing an evaluator looks for.
const GUARANTEES: DocSection[] = [
  {
    title: "Compatibility",
    description: "Python versions, platforms and formats, verified against the current release",
    href: "/docs/roadmap-guarantees/compatibility",
    icon: "check-circle",
  },
  {
    title: "Known limits",
    description: "The architectural gaps worth knowing before you commit",
    href: "/docs/roadmap-guarantees/known-limits",
    icon: "barricade",
  },
  {
    title: "SQL conformance",
    description: "Which parts of standard SQL are supported, and which aren't",
    href: "/docs/reference/sql/conformance",
    icon: "ruler",
  },
];

const REFERENCE: DocSection[] = [
  {
    title: "API Reference",
    description: "Complete API documentation and examples",
    href: "/docs/reference/api/authentication-api",
    icon: "brackets-curly",
  },
  {
    title: "SQL Language Reference",
    description: "SQL functions, operators, and statements",
    href: "/docs/reference/sql-language-reference/data-types",
    icon: "file-sql",
  },
  {
    title: "Python Integration",
    description: "Use Opteryx with Python and SQLAlchemy",
    href: "/docs/reference/python-integration/sqlalchemy",
    icon: "file-py",
  },
];

function DocCard({ section }: { section: DocSection }) {
  return (
    <Link href={section.href} className="post-card">
      <div className="post-card-art tone-teal">
        <span className="art-glyph">
          <svg
            width="32"
            height="32"
            viewBox="0 0 256 256"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
            style={{ display: "block" }}
          >
            <path d={PHOSPHOR_PATHS[section.icon]} />
          </svg>
        </span>
      </div>
      <div className="post-card-body">
        <h3>{section.title}</h3>
        <p>{section.description}</p>
      </div>
    </Link>
  );
}

export default function Page() {
  return (
    <main className="page">
      {/* Hero section */}
      <section className="docs-hero">
        <div className="docs-hero-content">
          <h1>Opteryx Documentation</h1>
          <p className="docs-hero-lead">
            Fast, lightweight SQL analytics for your data. Run queries locally
            or in the cloud.
          </p>
          <div className="docs-hero-ctas">
            <Link
              href="/docs/getting-started/first-query"
              className="btn-primary"
            >
              Get Started
            </Link>
            <Link href="/blog" className="btn-secondary">
              Read the Blog
            </Link>
          </div>
        </div>
      </section>

      {/* Learning paths */}
      <section className="docs-section">
        <div className="docs-section-header">
          <h2>Learning paths</h2>
          <p>
            An ordered route through the docs for the job you are doing, ending
            in a hands-on exercise
          </p>
        </div>
        <div className="card-grid">
          {learnPaths.map((learnPath) => (
            <Link
              key={learnPath.slug}
              href={`/learn/${learnPath.slug}`}
              className="post-card"
            >
              <div className={`post-card-art tone-${learnPath.tone}`}>
                <span className="art-glyph">{learnPath.title.toUpperCase()}</span>
              </div>
              <div className="post-card-body">
                <div className="post-card-cat">
                  {learnPath.steps.length} steps · {learnPath.time}
                </div>
                <h3>{learnPath.headline}</h3>
                <p>{learnPath.persona}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Getting Started */}
      <section className="docs-section">
        <div className="docs-section-header">
          <h2>Getting Started</h2>
          <p>Set up Opteryx and learn the fundamentals in just a few minutes</p>
        </div>
        <div className="card-grid">
          {GETTING_STARTED.map((section) => (
            <DocCard key={section.href} section={section} />
          ))}
        </div>
      </section>

      {/* Core Concepts */}
      <section className="docs-section">
        <div className="docs-section-header">
          <h2>Core Concepts</h2>
          <p>Understand the key ideas behind Opteryx</p>
        </div>
        <div className="card-grid">
          {CORE_CONCEPTS.map((section) => (
            <DocCard key={section.href} section={section} />
          ))}
        </div>
      </section>

      {/* Guarantees */}
      <section className="docs-section">
        <div className="docs-section-header">
          <h2>What we guarantee</h2>
          <p>What Opteryx supports today, and where it stops</p>
        </div>
        <div className="card-grid">
          {GUARANTEES.map((section) => (
            <DocCard key={section.href} section={section} />
          ))}
        </div>
      </section>

      {/* Reference */}
      <section className="docs-section">
        <div className="docs-section-header">
          <h2>Reference</h2>
          <p>API and language documentation</p>
        </div>
        <div className="card-grid">
          {REFERENCE.map((section) => (
            <DocCard key={section.href} section={section} />
          ))}
        </div>
      </section>

      {/* Help section */}
      <section className="docs-section docs-help">
        <div className="docs-help-content">
          <h2>Can't find what you're looking for?</h2>
          <p>Check out our blog for in-depth guides and engineering updates.</p>
          <Link href="/blog" className="btn-link">
            Visit the Blog →
          </Link>
        </div>
      </section>
    </main>
  );
}
