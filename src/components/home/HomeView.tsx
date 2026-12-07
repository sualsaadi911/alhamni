import { Programs, Why } from "@/components/pages/Org";
import { Page } from "@/components/site/ui";
import Hero from "./Hero";
import About from "./About";
import { Journey, Stats } from "./Impact";
import { Projects, Services } from "./Programs";
import Community from "./Voices";
import News from "./News";
import Join from "./Join";
import Spaces from "./Spaces";

export default function HomeView() {
  return (
    <Page>
      <Hero />
      <About />
      <Programs />
      <Spaces />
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
