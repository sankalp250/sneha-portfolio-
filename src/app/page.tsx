import { HeroSection } from "@/components/sections/HeroSection";
import { IntroSection } from "@/components/sections/IntroSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getFeaturedProjects } from "@/sanity/lib/fetchers";

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects();

  return (
    <>
      <HeroSection />
      <IntroSection />
      <SelectedProjectsSection projects={featuredProjects} />
      <AboutSection />
      <SkillsSection />
      <ContactSection />
    </>
  );
}
