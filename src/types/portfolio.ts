export type AssetPlaceholder = {
  id: string;
  label: string;
  aspectRatio: "16/10" | "4/3" | "16/9" | "3/4" | "1/1";
  caption: string;
  src: string | null;
  alt: string;
  objectPosition?: string;
};

export type SkillGroup = {
  id: string;
  category: string;
  summary: string;
  items: string[];
};

export type NavItem = {
  label: string;
  href: string;
};
