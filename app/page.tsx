import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";
import { Education } from "@/components/home/Education";
import { Hero } from "@/components/home/Hero";
import { Loader } from "@/components/home/Loader";
import { Projects } from "@/components/home/Projects";
import { Skills } from "@/components/home/Skills";
import { WorkTurn } from "@/components/home/WorkTurn";

export default function Home() {
  return (
    <>
      <Loader />
      <main id="main">
        <Hero />
        <div data-tone="night">
          <About />
          <Skills />
        </div>
        <WorkTurn />
        <Projects />
        <Education />
      </main>
      <Contact />
    </>
  );
}
