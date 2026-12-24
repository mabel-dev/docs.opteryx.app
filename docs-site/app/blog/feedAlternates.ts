// Lets feed readers and cross-posting services find /blog/feed.xml from any blog
// page. Next replaces `alternates` whole rather than merging it, so a page that
// sets a canonical must repeat this or lose the feed link.
export const feedAlternates = {
  types: {
    "application/rss+xml": [
      { url: "https://docs.opteryx.app/blog/feed.xml", title: "Opteryx Engineering Blog" },
    ],
  },
};
