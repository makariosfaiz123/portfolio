export const site = {
  name: "Makarios Faiz",
  fullName: "Makarios Faiz Fawzy",
  role: "Full stack developer",
  city: "Cairo, Egypt",
  email: "makariosfaiz2121@gmail.com",
  cv: "/Makarios-Faiz-CV.pdf",
  github: "https://github.com/makariosfaiz123",
  linkedin: "https://www.linkedin.com/in/makarios-faiz-157750278/",
  whatsapp: "https://wa.me/201208584569",
  telegram: "https://t.me/Makariosfaiz",
  instagram: "https://instagram.com/makarios.faiz_",
} as const;

export const nav = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "education", label: "Education" },
] as const;

export const facts = [
  { label: "Studied", value: "Computer Science, Sohag University" },
  { label: "Languages", value: "Arabic (native), English (intermediate professional)" },
  { label: "Looking for", value: "A junior developer role" },
] as const;

/**
 * Tools are keys of lib/icons.ts; skills without a logo of their own go in `also`.
 * `sheet` is the layer of the drawing beside the list that belongs to the group.
 */
export const skills = [
  {
    title: "Front end",
    line: "What people see and touch.",
    sheet: "page",
    tools: ["react", "nextjs", "typescript", "javascript", "redux", "three", "gsap", "tailwind", "sass", "mui", "bootstrap"],
    also: "HTML, CSS, React Three Fiber, Formik, Yup, responsive design",
    seen: ["hoodis3d", "makbook", "e-commerce"],
  },
  {
    title: "Back end",
    line: "The rules behind the page, and who is allowed in.",
    sheet: "api",
    tools: ["csharp", "dotnet", "jwt"],
    also: "ASP.NET MVC, RESTful APIs, role-based authorization, Clean Architecture, dependency injection, OOP, SOLID",
    seen: ["lex"],
  },
  {
    title: "Database",
    line: "Where everything is kept.",
    sheet: "data",
    tools: ["sqlserver"],
    also: "Entity Framework Core, LINQ",
    seen: ["lex"],
  },
  {
    title: "Tools",
    line: "How the layers go together and get online.",
    sheet: "all",
    tools: ["git", "github", "postman", "swagger", "axios", "vercel", "docker"],
    also: "Docker and CI/CD at a basic level",
    seen: [],
  },
] as const;

/** Degrees and diplomas get a large sheet each. `parts` draws the time they took, one block per year or month. */
export const education = [
  {
    kind: "Degree",
    title: "Computer Science",
    from: "Faculty of Computers and Artificial Intelligence, Sohag University",
    when: "2022 to 2026",
    parts: [{ label: "Four years", count: 4 }],
    points: [],
  },
  {
    kind: "Diploma",
    title: "Full Stack Web Development",
    from: "Route IT Training Center",
    when: "February to December 2025",
    parts: [
      { label: "Five months of front end", count: 5 },
      { label: "Five months of back end", count: 5 },
    ],
    points: ["Built an e-commerce API with ASP.NET Core Web API and SQL Server.", "Built more than four front-end projects with HTML, CSS, JavaScript and React."],
  },
] as const;

export type Certificate = {
  title: string;
  from: string;
  /** For example "March 2027". */
  when: string;
  /** A picture of the certificate in public/certificates, with its real size. It opens large when clicked. */
  image?: { src: string; width: number; height: number };
  /** The page where the certificate can be checked. */
  link?: string;
};

/** Newest first. The part of the page for them appears with the first one you add here. */
export const certificates: Certificate[] = [];

/** Listed under "More builds", after any project in lib/projects.ts that is not `featured`. */
export const smallBuilds = [
  { title: "Mealify", text: "A restaurant page with a menu, chefs and a gallery.", image: "/work/mealify.jpg", width: 1440, height: 700, href: "https://mealify-beta.vercel.app" },
  { title: "Daniels", text: "A one-page portfolio for a designer.", image: "/work/daniels.jpg", width: 1440, height: 900, href: "https://daniels-cyan.vercel.app" },
] as const;

/** Set NEXT_PUBLIC_SITE_URL once the site has its own domain. */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
);
