import { ComingSoonHero } from "~/components/coming-soon/ComingSoonHero";

export function meta() {
  return [
    { title: "Directing Machines: coming soon" },
    {
      name: "description",
      content: "Directing Machines is dedicated to making good AI films. Coming soon.",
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
