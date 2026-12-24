import type { CSSProperties } from "react";

export type Shot = { src: string; width: number; height: number; alt: string; caption?: string };

export type Project = {
  slug: string;
  title: string;
  kind: string;
  /** One or two sentences, used on the home page card. */
  summary: string;
  /** The first paragraph of the project page. */
  intro: string;
  stack: string[];
  code: string;
  live?: string;
  /** `true` gives it a full card on the home page. The others are listed under "More builds". */
  featured?: boolean;
  /** Colours of the card and the project page, taken from the project itself. `glow` is lent to the ground. `dark` says the background is a dark one. */
  look: { bg: string; fg: string; glow: string; dark: boolean };
  /** A short silent recording of the site, 1280x800. The poster is its first frame. */
  clip?: { src: string; poster: string; alt: string };
  shots: Shot[];
  did: string[];
};

export const projects: Project[] = [
  {
    slug: "lex",
    title: "LEX",
    kind: "Legal services API",
    summary:
      "A back end that connects people with lawyers. Customers send cases, lawyers accept or reject them, and an admin checks every lawyer’s papers first.",
    intro:
      "Anyone can say they are a lawyer. In LEX, a new lawyer uploads a passport, a law license and a syndicate card, and cannot sign in until an admin accepts them. If the admin says no, the lawyer sees the reason and can send the papers again.",
    stack: [".NET 8", "ASP.NET Core Web API", "Entity Framework Core", "SQL Server", "JWT"],
    code: "https://github.com/makariosfaiz123/LEX",
    featured: true,
    look: { bg: "#241a4d", fg: "#f4f1ff", glow: "#b7a2ff", dark: true },
    shots: [],
    did: [
      "Built the back end around three roles, with sign-in and user management for each one.",
      "Added JWT authentication, role-based authorization and email codes that confirm a new account.",
      "Split the code with Clean Architecture and dependency injection, on SQL Server through Entity Framework Core and LINQ.",
      "Documented the endpoints in Swagger and tested them with Postman.",
    ],
  },
  {
    slug: "hoodis3d",
    title: "Hoodis3D",
    kind: "3D product page",
    summary:
      "A hoodie store page you can play with. Turn the 3D hoodie, change its colour, and move the mouse to make the character look around.",
    intro:
      "Most clothes pages show you a photo and stop there. Here the hoodie is a 3D model you can drag around and recolour, and the character at the top of the page turns to follow your pointer.",
    stack: ["React 19", "Three.js", "React Three Fiber", "GSAP", "Lenis", "Tailwind CSS"],
    code: "https://github.com/makariosfaiz123/Hoodis3D",
    live: "https://hoodis3-d.vercel.app/",
    featured: true,
    look: { bg: "#8ed2e3", fg: "#0d2530", glow: "#a5dbe9", dark: false },
    clip: { src: "/work/hoodis3d-loop.mp4", poster: "/work/hoodis3d-loop.jpg", alt: "A 3D cartoon boy in a green hoodie turns his head to follow the pointer" },
    shots: [
      { src: "/work/hoodis3d-1.jpg", width: 2304, height: 1440, alt: "Opening screen of Hoodis3D: a 3D cartoon boy in a green hoodie next to the words Wear your vibe" },
      { src: "/work/hoodis3d-2.jpg", width: 1440, height: 790, alt: "A black 3D hoodie with colour buttons beside it", caption: "Drag the hoodie to turn it. The colour buttons repaint the model itself." },
      { src: "/work/hoodis3d-3.jpg", width: 2304, height: 1312, alt: "Three hoodie cards in cream, black and blue", caption: "The collection comes in with GSAP as you scroll." },
    ],
    did: [
      "Tied a video to the pointer: the page moves to the moment in the clip that matches where you point, so the character seems to look at you.",
      "Built the hoodie viewer with React Three Fiber, with three colours that fade into each other on the model.",
      "Changed the camera’s field of view by screen width, so the hoodie fits on a phone and on a wide monitor.",
      "Animated the cards and headings with GSAP ScrollTrigger.",
    ],
  },
  {
    slug: "makbook",
    title: "MakBook",
    kind: "3D landing page",
    summary: "An interactive MacBook Pro page inspired by Apple’s product sites. Scrolling drives the laptop, the images and the text.",
    intro:
      "The goal was to take the feeling of an Apple product page and rebuild it in React. The laptop is a real 3D model, and the scroll position decides what it does.",
    stack: ["React", "Three.js", "React Three Fiber", "GSAP", "Tailwind CSS"],
    code: "https://github.com/makariosfaiz123/gsap_macbook",
    live: "https://gsap-macbook-lovat.vercel.app",
    featured: true,
    look: { bg: "#0b0b10", fg: "#f5f5f7", glow: "#c3bfd2", dark: true },
    clip: { src: "/work/makbook-loop.mp4", poster: "/work/makbook-loop.jpg", alt: "Scrolling from a half open laptop glowing in blue, pink and orange to a 3D laptop you can turn" },
    shots: [
      { src: "/work/makbook-1.jpg", width: 1440, height: 690, alt: "MakBook opening screen: a half open laptop glowing in blue, pink and orange" },
      { src: "/work/makbook-2.jpg", width: 1440, height: 900, alt: "A dark 3D MacBook Pro facing the viewer with colour and size buttons below", caption: "The viewer: two colours, two sizes, one model you can turn." },
      { src: "/work/makbook-3.jpg", width: 1440, height: 900, alt: "The 3D laptop seen from the side with short feature texts around it", caption: "In the features part, the laptop turns as you scroll and each text waits for its moment." },
    ],
    did: [
      "Built an interactive 3D landing page from more than ten reusable React components.",
      "Drove the animations with GSAP and ScrollTrigger, so the page answers to the scroll wheel.",
      "Rendered and animated the 3D models in the browser with Three.js and React Three Fiber.",
      "Tuned the 3D rendering for desktop.",
    ],
  },
  {
    slug: "e-commerce",
    title: "E-Commerce Platform",
    kind: "Online shop",
    summary: "A full shop front. Browse by category or brand, fill a cart, keep a wishlist, check out and look back at past orders.",
    intro:
      "A shop front that talks to a REST API for everything: products, brands, cart, wishlist, checkout and orders. Signed-out visitors are sent to the login page, and a forgotten password can be reset with a code.",
    stack: ["React", "Axios", "Formik", "Yup", "Tailwind CSS"],
    code: "https://github.com/makariosfaiz123/E-commarce",
    live: "https://e-commarce-seven.vercel.app/",
    featured: true,
    look: { bg: "#12492f", fg: "#f1faf3", glow: "#a4d8ad", dark: true },
    shots: [
      { src: "/work/store-1.jpg", width: 2304, height: 1440, alt: "Product grid of the shop with scarves, shirts and hoodies, each with a price and a rating" },
      { src: "/work/store-2.jpg", width: 2304, height: 1440, alt: "Category page with large pictures for music, fashion, supermarket and home", caption: "Categories and brands each have their own page." },
    ],
    did: [
      "Connected the shop to a REST API, from the product list to the whole sign-in flow.",
      "Built register, login and password reset, and kept the private pages behind sign-in.",
      "Made forms that check the input before anything is sent.",
      "Built responsive components that are used again across the pages.",
    ],
  },
];

/** The project's colours as CSS variables, for an element with the class `look` (globals.css). */
export const lookOf = ({ look }: Project) => ({ "--bg": look.bg, "--fg": look.fg, "--accent": look.glow }) as CSSProperties;

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
