import { Programs, Why } from "@/components/pages/Org";
import { Page } from "@/components/site/ui";
import Hero from "./Hero";
import About from "./About";
import { Journey, Stats } from "./Impact";
import { Projects, Services } from "./Programs";
import Community from "./Voices";
import News from "./News";
import Join from "./Join";

export default function HomeView() {
  return (
    <Page>
      <Hero />
      <About />
      <Programs />
      <Why />
      <Projects />
      <Journey />
      <News />
      <Stats />
      <Services />
      <Community />
      <Join />
    </Page>
  );
}
