import { Hero } from "@/components/landing/Hero";
import { FieldGuide } from "@/components/landing/Sections";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <FieldGuide />
    </main>
  );
}
