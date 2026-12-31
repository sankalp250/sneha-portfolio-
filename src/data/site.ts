import type { AssetPlaceholder, NavItem, SkillGroup } from "@/types/portfolio";

export const SITE_CONFIG = {
  designerName: "Sneha",
  fullName: "Sneha Chakraborty",
  roleTitle: "UI/UX Designer",
  /**
   * Verified contact details sourced from Sneha's Auren & Taskly closing slides.
   */
  email: "sneha.2003chakraborty@gmail.com" as string | null,
  emailPendingLabel: "Email address coming soon",
  /**
   * Populate verified URLs only. Profiles with href: null are intentionally shown
   * as unlinked pending labels and never act as fake working links.
   */
  socialLinks: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sneha-chakraborty-465084322" as string | null },
    { label: "Behance", href: "https://www.behance.net/sneha_2003" as string | null },
  ],
  portrait: {
    id: "sneha-portrait",
    label: "Sneha Chakraborty",
    aspectRatio: "3/4",
    caption: "Sneha Chakraborty — UI/UX Designer",
    src: "/images/sneha/portrait.jpg",
    alt: "Studio portrait of UI/UX designer Sneha Chakraborty",
    objectPosition: "50% 15%",
  } satisfies AssetPlaceholder,
  hero: {
    eyebrow: "UI/UX DESIGNER — PORTFOLIO",
    headlineLines: ["Interfaces shaped", "with intent."] as const,
    subtext:
      "I'm Sneha Chakraborty, a UI/UX designer who enjoys turning ideas into thoughtful, intuitive and visually engaging digital experiences.",
    primaryCta: { label: "Explore Projects", href: "/projects" },
    secondaryCta: { label: "Get in touch", href: "#contact" },
    scrollCue: "SCROLL TO EXPLORE",
  },
  intro: {
    heading: "Design that makes complex ideas feel calm and natural.",
    statement:
      "I care deeply about the balance between clarity and character—how a layout guides the eye, how small interactions respond, and how every screen feels part of one thoughtful whole.",
    focusAreas: [
      { label: "Focus", value: "Mobile & Web Interfaces" },
      { label: "Strength", value: "Visual Hierarchy & Systems" },
      { label: "Approach", value: "User Flows to Final UI" },
    ],
  },
  about: {
    name: "Sneha Chakraborty",
    role: "UI/UX Designer · BCA, UEM Jaipur",
    statement:
      "Designing digital products where thoughtful structure and quiet visual craft work together.",
    bio: "I completed my Bachelor of Computer Applications (BCA) from the University of Engineering & Management (UEM), Jaipur. Studying computer applications gave me a strong foundation in how digital products are structured and built under the hood — from logical problem-solving to HTML, CSS, and JavaScript — while my curiosity for how people experience software drew me into UI/UX design. Today, I combine both perspectives to turn complex ideas into clear user flows, thoughtful wireframes, interactive prototypes, and clean, buildable interfaces.",
    philosophy: {
      heading: "Design philosophy",
      body: "Good interface design rarely asks for attention—it removes friction quietly, respects the person using it, and lets clear hierarchy guide every action.",
    },
    approach: {
      heading: "Working approach",
      body: "I like to understand the problem first, map out simple user flows, explore layouts through wireframes, and refine reusable components and visual details inside Figma before moving toward interactive prototypes.",
    },
    principles: [
      {
        index: "01",
        title: "Clarity before complexity.",
        body: "Start by simplifying the task and structuring information so people can orient themselves immediately.",
      },
      {
        index: "02",
        title: "Design around real user needs.",
        body: "Every flow, control, and state should answer a genuine goal rather than follow surface trends.",
      },
      {
        index: "03",
        title: "Visual details should serve usability.",
        body: "Spacing, typography, contrast, and subtle motion reinforce comprehension instead of distracting from it.",
      },
    ],
  },
  skills: [
    {
      id: "ux-process",
      category: "UX & Product Thinking",
      summary:
        "Structuring ideas into clear journeys, flows, and reusable interface systems before visual polish.",
      items: [
        "Wireframing",
        "Prototyping",
        "User Flows",
        "Information Architecture",
        "Competitive Analysis",
        "Design Systems",
      ],
    },
    {
      id: "tools",
      category: "Design & Prototyping Tools",
      summary:
        "Core tools used daily to sketch ideas, design high-fidelity interfaces, and build interactive prototypes.",
      items: [
        "Figma",
        "Framer",
        "Canva",
        "Google Stitch",
        "FigJam",
        "Excalidraw",
      ],
    },
    {
      id: "frontend",
      category: "Frontend Foundations",
      summary:
        "Practical web fundamentals grounded in my BCA studies that keep every design realistic and developer-friendly.",
      items: [
        "HTML",
        "CSS",
        "JavaScript",
        "Responsive Design",
        "Component Structure",
        "Design Handoff",
      ],
    },
  ] satisfies SkillGroup[],
  contact: {
    heading: "Let's connect",
    body: "Whether you'd like to discuss a UI/UX project, share feedback on Auren or Taskly, or connect about design opportunities, I'd love to hear from you.",
    availabilityNote:
      "Reach out directly by email or connect on LinkedIn and Behance.",
  },
};

export const PRIMARY_NAV: NavItem[] = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
];
