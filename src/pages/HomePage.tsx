import { Hero } from "../components/Hero";
import { Notify } from "../components/Notify";
import { HomeFaq } from "../components/home/HomeFaq";
import { HomeIntro } from "../components/home/HomeIntro";
import { HomeInvolved } from "../components/home/HomeInvolved";
import { HomeTracks } from "../components/home/HomeTracks";
import { HomeWeekend } from "../components/home/HomeWeekend";

/** The landing page is just the hero plus six section components. */
export function HomePage() {
  return (
    <>
      <Hero />
      <HomeIntro />
      <HomeWeekend />
      <HomeTracks />
      <HomeInvolved />
      <HomeFaq />
      <Notify />
    </>
  );
}
