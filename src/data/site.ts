import type { AssetPlaceholder, NavItem, SkillGroup } from "@/types/portfolio";

export const SITE_CONFIG = {
  designerName: "Sneha",
  fullName: "Sneha Chakraborty",
  roleTitle: "UI/UX Designer",
  /**
   * Set to Sneha's verified email string (e.g. "hello@domain.com") to automatically
   * activate the functional mailto: CTA and copy-email control in the Contact section.
   */
  email: null as string | null,
  emailPendingLabel: "Email address coming soon",
  /**
   * Populate verified URLs only. Profiles with href: null are intentionally shown
   * as unlinked pending labels and never act as fake working links.
   */
  socialLinks: [
    { label: "LinkedIn", href: null as string | null },
    { label: "Dribbble", href: null as string | null },
    { label: "Behance", href: null as string | null },
    { label: "Figma Community", href: null as string | null },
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
    role: "UI/UX Designer",
    statement:
      "Designing digital products where thoughtful structure and quiet visual craft work together.",
    philosophy: {
      heading: "Design philosophy",
      body: "Good interface design rarely asks for attention—it removes friction quietly, respects the person using it, and lets clear hierarchy guide every action.",
    },
    approach: {
      heading: "Working approach",
      body: "I like to understand the problem first, map out simple user flows, explore layouts through wireframes, and refine reusable components and visual details inside Figma.",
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
        "Structuring ideas into clear journeys before moving into high-fidelity visual design.",
      items: [
        "Information architecture",
        "User flows",
        "Wireframing",
        "Competitive analysis",
        "Interaction design",
      ],
    },
    {
      id: "ui-systems",
      category: "UI Craft & Systems",
      summary:
        "Composing balanced interfaces backed by consistent hierarchy and reusable building blocks.",
      items: [
        "Visual hierarchy",
        "Typography & layout",
        "Responsive design",
        "Component libraries",
        "Design tokens",
      ],
    },
    {
      id: "tools",
      category: "Design & Prototyping Tools",
      summary:
        "Tools used day to day to map flows, construct UI systems, and test interactive concepts.",
      items: [
        "Figma",
        "FigJam",
        "Auto Layout",
        "Interactive prototyping",
        "Design handoff",
      ],
    },
  ] satisfies SkillGroup[],
  contact: {
    heading: "Let's connect",
    body: "Whether you'd like to discuss a design project, share feedback on Taskly or Auren, or talk about UI/UX craft, feel free to reach out once direct channels are live.",
    availabilityNote:
      "Direct contact email and social links are managed from the site configuration and will activate as soon as verified details are added.",
  },
};

export const PRIMARY_NAV: NavItem[] = [
  { label: "Work", href: "/projects" },
  { label: "About", href: "/#about" },
  { label: "Capabilities", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
];
