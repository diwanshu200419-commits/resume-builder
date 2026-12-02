import type { CanonicalCategorySlug } from "@/lib/blog/types";

export interface EditorialCategoryMeta {
  slug: CanonicalCategorySlug;
  name: string;
  tagline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  defaultImage: string;
}

export const EDITORIAL_CATEGORIES: Record<CanonicalCategorySlug, EditorialCategoryMeta> = {
  "ai-tools": {
    slug: "ai-tools",
    name: "AI Tools",
    tagline: "Workflows, evaluations & applied LLM tooling",
    description:
      "Independent analysis of AI tools, large language model workflows, automation assistants, and practical engineering productivity systems.",
    seoTitle: "AI Tools — Reviews, Workflows & Guides | VayloAI",
    seoDescription:
      "Explore practical evaluations of AI tools, LLM workflows, prompt engineering practices, and applied AI career systems.",
    defaultImage: "/images/blog/ai-tools.png",
  },
  software: {
    slug: "software",
    name: "Software",
    tagline: "Engineering craft, frameworks & backend systems",
    description:
      "Deep technical guides on modern software engineering, frontend architecture, backend concurrency, SQL performance, and developer craft.",
    seoTitle: "Software Engineering & Architecture Guides | VayloAI",
    seoDescription:
      "Read software engineering deep dives covering React, Node.js, TypeScript, SQL optimization, and modern application architecture.",
    defaultImage: "/images/blog/software.png",
  },
  technology: {
    slug: "technology",
    name: "Technology",
    tagline: "Cloud, distributed systems & industry shifts",
    description:
      "Analysis of distributed system design, cloud infrastructure, generative search (GEO), and global remote engineering trends.",
    seoTitle: "Technology — Systems, Cloud & Industry Analysis | VayloAI",
    seoDescription:
      "In-depth coverage of distributed systems, cloud architecture, generative engine optimization, and global technology trends.",
    defaultImage: "/images/blog/technology.png",
  },
  comparisons: {
    slug: "comparisons",
    name: "Comparisons",
    tagline: "Objective side-by-side platform breakdowns",
    description:
      "Structured side-by-side comparisons of software stacks, hiring pathways, and developer tools built on verifiable criteria.",
    seoTitle: "Software & Tech Comparisons | VayloAI",
    seoDescription:
      "Side-by-side comparisons of engineering career tracks, AI workflows, and software tools with clear decision frameworks.",
    defaultImage: "/images/blog/comparisons.png",
  },
  tutorials: {
    slug: "tutorials",
    name: "Tutorials",
    tagline: "Step-by-step technical & career playbooks",
    description:
      "Actionable step-by-step tutorials covering technical interview mastery, ATS resume engineering, and structured problem solving.",
    seoTitle: "Step-by-Step Engineering & Career Tutorials | VayloAI",
    seoDescription:
      "Practical step-by-step tutorials for technical interviews, system design preparation, and ATS-compliant resume building.",
    defaultImage: "/images/blog/tutorials.png",
  },
};

export const EDITORIAL_CATEGORY_LIST: EditorialCategoryMeta[] = [
  EDITORIAL_CATEGORIES["ai-tools"],
  EDITORIAL_CATEGORIES.software,
  EDITORIAL_CATEGORIES.technology,
  EDITORIAL_CATEGORIES.comparisons,
  EDITORIAL_CATEGORIES.tutorials,
];

export function getCategoryMeta(slug: string): EditorialCategoryMeta {
  return (
    EDITORIAL_CATEGORIES[slug as CanonicalCategorySlug] ||
    EDITORIAL_CATEGORIES.tutorials
  );
}
