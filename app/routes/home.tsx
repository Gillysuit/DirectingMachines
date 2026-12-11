import { ComingSoonHero } from "~/components/coming-soon/ComingSoonHero";

export function meta() {
  return [
    { title: "Directing Machines: coming soon" },
    {
      name: "description",
      content: "Posting and scheduling apps for people who direct agents. Coming soon.",
    },
  ];
}

export default function Home() {
  return (
    <main className="flex-1" id="main-content" tabIndex={-1}>
      <ComingSoonHero />
    </main>
  );
}
