import { projects } from "./portfolio-data";

type Study = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  stack: string[];
  role: string;
  problem: string;
  challenge: string;
  architecture: string;
  decision?: string;
  features: string;
  result?: string;
  screen?: { src: string; width: number; height: number; alt: string };
  website?: string;
};

const studies: Study[] = [
  {
    slug: "quantum-med",
    website: "https://quantummed.net/",
    name: "QuantumMed",
    category: "Healthcare technology",
    summary:
      "A healthcare platform that connects people with the services they need to manage their care.",
    stack: projects[0].stack,
    role: "Full-stack software engineer working across frontend and backend architecture, database design and third-party API integrations.",
    problem:
      "A single healthcare task can involve several systems. People need to know what happened and what to do next, even when an external service takes time to respond.",
    challenge:
      "How can an interface communicate the difference between a pending request and a failure without revealing sensitive information?",
    architecture:
      "My work spans the interface, application services and data storage. Internal system diagrams and integration details are private.",
    features: "Healthcare API integrations and secure application workflows.",
  },
  {
    slug: "menoviq",
    name: "Menoviq",
    category: "Restaurant management SaaS",
    summary:
      "A multi-tenant platform for building restaurant websites, scheduling staff, and managing private events.",
    stack: projects[1].stack.slice(0, 6),
    role: "Product engineer responsible for the website editor, frontend design and restaurant data modeling.",
    problem:
      "Restaurant teams need to change menus and event information frequently while keeping a distinctive public website.",
    challenge:
      "Each restaurant needs its own content, domain and publishing history. Changes in the editor must stay separate from what guests see until publication.",
    architecture:
      "A shared Next.js editor connects restaurant-specific content, themes and domain settings to PostgreSQL through Prisma.",
    decision:
      "Configurable page sections limit freeform layout options. In return, a manager can update the menu without rebuilding the page or disturbing the restaurant’s typography.",
    features:
      "Visual website builder, menu editing, draft previews and versioned publishing.",
    screen: {
      src: "/menoviq/website-builder.png",
      width: 3022,
      height: 1606,
      alt: "Menoviq website builder with section controls and restaurant preview",
    },
    result:
      "The editor brings section controls and a restaurant preview into one workspace. Seeing both together makes it easier to tell which part of the guest experience a setting affects.",
  },
  {
    slug: "marbeska",
    website: "https://marbeskacosmetics.com/",
    screen: {
      src: "/covers/marbeska-hero.webp",
      width: 2160,
      height: 1350,
      alt: "Marbeska Cosmetics homepage featuring a portrait and the headline Your skin today. Your glow tomorrow.",
    },
    name: "Marbeska Cosmetics",
    category: "Cosmetics and e-commerce",
    summary:
      "An interactive cosmetics storefront for exploring skincare products through motion and imagery.",
    stack: [],
    role: "Brand development, creative development and e-commerce engineering.",
    problem:
      "Skincare shoppers need to understand what a product does as well as get a sense of its texture and character.",
    challenge:
      "Detailed imagery and animation compete with page speed, particularly on mobile connections.",
    architecture:
      "An architectural question is how to keep product information and purchase controls available while the visual experience loads.",
    decision:
      "Motion can draw attention to texture, but delaying product details until an animation finishes creates friction. A static presentation also gives motion-sensitive visitors a direct path to the information.",
    features: "Interactive product storytelling and shopping experiences.",
  },
  {
    slug: "slice",
    name: "Slice",
    category: "Consumer application",
    summary:
      "A meal planner for organizing a week of cooking around changing schedules.",
    stack: [],
    role: "Product development for a consumer meal planner.",
    problem:
      "Deciding what to cook is only part of planning a week. A late meeting or a change in plans can undo a carefully organized menu.",
    challenge:
      "How can someone move a meal without re-entering their choices or losing the original plan?",
    architecture:
      "A key modeling question is whether to link a plan to the current recipe or save a copy at the time of planning.",
    decision:
      "A reference keeps edits synchronized across the week. A snapshot preserves the exact ingredients someone planned to buy, at the cost of keeping multiple versions.",
    features: "Meal planning.",
  },
];
export const work = studies.map((item, i) => ({
  ...item,
  number: "0" + (i + 1),
  image: item.screen?.src ?? "/covers/" + item.slug + ".webp",
  href: "/work/" + item.slug,
}));
