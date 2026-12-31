import { HeroSection } from "@/components/sections/HeroSection";
import { ExplodedShowcase } from "@/components/sections/ExplodedShowcase";
import { IntroSection } from "@/components/sections/IntroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { PageTransition } from "@/components/motion/PageTransition";
import { getFeaturedProjects, getPublishedProjectBySlug } from "@/sanity/lib/fetchers";
import type { SanityProjectDetail } from "@/sanity/types";

export default async function HomePage() {
  const featuredProjects = await getFeaturedProjects();
  const detailedProjects = (
    await Promise.all(
      featuredProjects.map((project) => getPublishedProjectBySlug(project.slug)),
    )
  ).filter((project): project is SanityProjectDetail => Boolean(project));

  return (
    <PageTransition>
      <HeroSection />
      <IntroSection />
      {detailedProjects.length > 0 ? (
        <div id="selected-projects" className="scroll-mt-20 bg-[#08080a]">
          {detailedProjects.map((project, idx) => (
            <ExplodedShowcase key={project._id} project={project} index={idx} />
          ))}
        </div>
      ) : null}
      <AboutSection />
      <SkillsSection />
      <ContactSection />
    </PageTransition>
  );
}
