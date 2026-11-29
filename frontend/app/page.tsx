import { Catalogo } from "@/components/home/catalogo";
import { Chamada } from "@/components/home/chamada";
import { Hero } from "@/components/home/hero";
import { Recursos } from "@/components/home/recursos";
import { Roadmap } from "@/components/home/roadmap";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Roadmap />
        <Catalogo />
        <Recursos />
        <Chamada />
      </main>
    </>
  );
}
