import { HeroSection } from "@/components/sections/HeroSection";
import { ExplodedShowcase } from "@/components/sections/ExplodedShowcase";
import { IntroSection } from "@/components/sections/IntroSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getFeaturedProjects, getPublishedProjectBySlug } from "@/sanity/lib/fetchers";

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects();
  const leadProject = featuredProjects[0]
    ? await getPublishedProjectBySlug(featuredProjects[0].slug)
    : null;

  return (
    <>
      <HeroSection />
      {leadProject ? <ExplodedShowcase project={leadProject} /> : null}
      <IntroSection />
      <SelectedProjectsSection projects={featuredProjects} />
      <AboutSection />
      <SkillsSection />
      <ContactSection />
    </>
  );
}
