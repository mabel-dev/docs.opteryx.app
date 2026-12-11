import React from "react";
import Link from "next/link";
import SiteHeader from "@/app/components/SiteHeader";

export const metadata = {
  title: { default: "Engineering Blog — Opteryx", template: "%s — Opteryx Blog" },
  // Lets feed readers and cross-posting services find /blog/feed.xml from any
  // blog page.
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "https://docs.opteryx.app/blog/feed.xml", title: "Opteryx Engineering Blog" },
      ],
    },
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      {children}
      <footer className="blog-footer-simple">
        <div className="blog-footer-simple-inner">
          <span>
            © {new Date().getFullYear()} Opteryx · Written by Justin Joyce
          </span>
          <span className="links">
            <Link href="https://opteryx.app">Product</Link>
            <Link href="/docs">Docs</Link>
            <Link href="/releases">Changelog</Link>
            <a href="/blog/feed.xml">RSS</a>
          </span>
        </div>
      </footer>
    </>
  );
}
