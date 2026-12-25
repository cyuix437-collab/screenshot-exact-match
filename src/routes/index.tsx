import { createFileRoute } from "@tanstack/react-router";

import { Experience } from "@/components/christmas/Experience";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "our christmas ♡" },
      { name: "description", content: "A little Christmas surprise, made just for you." },
      { property: "og:title", content: "our christmas ♡" },
      { property: "og:description", content: "A little Christmas surprise, made just for you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Experience />;
}
