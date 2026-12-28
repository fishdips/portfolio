// Everything the portfolio says about Jay-Z, in one place.
// Source: the two resumes (general + SAP BTP). Edit here, not in the components.
// Privacy: no phone number in this file. The public email below is the one on the
// resume; the contact form's inbox lives in the CONTACT_TO_EMAIL environment variable.

export const siteUrl = "https://jay-z-olimba.vercel.app";

export const profile = {
  name: "Jay-Z Repuesto Olimba",
  shortName: "Jay-Z Olimba",
  /** The headline ends with the words visitors can grab. */
  headline: { start: "I build the app, then I try to", grab: "break it." },
  intro:
    "I'm Jay-Z Olimba, a final-year IT student in Cebu, looking for an internship in software development, software testing or data analytics.",
  location: "Cebu, Philippines",
  email: "olimbajayz789@gmail.com",
  // Phone-free copy of the resume, served from public/.
  resume: "/Jay-Z-Olimba-Resume.pdf",
  lookingFor:
    "I graduate in June 2027 and I'm open to internships in software development, software testing and data analytics.",
  links: {
    github: "https://github.com/fishdips",
    linkedin: "https://linkedin.com/in/jay-z-repuesto-olimba-12448132b",
  },
} as const;

export type Picture = { src: string; width: number; height: number; alt: string; caption: string };

export type Project = {
  slug: string;
  name: string;
  fullName: string;
  kind: string;
  role: string;
  stack: string[];
  /** One or two sentences, on the home page and at the top of the project page. */
  summary: string;
  /** "What it does" on the project page. */
  about: string[];
  /** "My part" on the project page. */
  myRole: string;
  points: string[];
  /** The ground its page stands on. */
  field: "sky" | "navy" | "blue" | "mist";
  links: { label: string; href: string }[];
  pictures: Picture[];
};

/** The capstone's test results. Real totals; the list of individual cases is not published. */
export const aercsTests = { total: 162, passedFirst: 153, failedFirst: 9 } as const;

export const projects: Project[] = [
  {
    slug: "aercs",
    name: "AERCS",
    fullName: "Accreditation Evidence Repository & Coordination System",
    kind: "Capstone",
    role: "Lead Developer and Software QA",
    stack: ["React 19", "Spring Boot 3.2", "Java 17", "Supabase", "Render"],
    summary:
      "A cloud-hosted platform that centralizes CIT-U's accreditation evidence under AACCUP and PACUCOA standards.",
    about: [
      "AERCS is a web application for Cebu Institute of Technology – University. Departments and offices use it to keep their accreditation evidence for AACCUP and PACUCOA in one place, instead of scattered across folders and drives.",
      "Staff create activities and upload evidence (PDF, Word, Excel or images up to 10 MB) or link files from Google Drive. The repository lets them search, filter, preview and download evidence, and a file that is already stored can be reused in other activities without uploading it again.",
      "External accreditors get view-only access that expires on its own. Five roles (System Administrator, Chairperson, Department Staff, Institutional Staff and Accreditor) each see only what they are allowed to, and a dashboard shows totals, missing details and access that is about to expire.",
    ],
    myRole:
      "I designed the wireframes and built the MVP that the rest of the system grew from: the first React frontend and Spring Boot REST API, with sign-in, user roles and user management. I set up the database and file storage on Supabase and prepared the backend for hosting on Render. I validated the MVP with a GQM / ISO 9241-11 framework and a role-based survey.",
    points: [],
    field: "mist",
    links: [{ label: "See the code", href: "https://github.com/fishdips/AERCS" }],
    pictures: [
      {
        src: "/work/aercs/repository.webp",
        width: 2000,
        height: 1250,
        alt: "The AERCS repository in cream and blue: a table of evidence files with their activity, office, accreditation area and type, and filters on the left.",
        caption: "The repository, where staff search and reuse evidence. Sample data.",
      },
      {
        src: "/work/aercs/dashboard.webp",
        width: 1600,
        height: 1000,
        alt: "The AERCS dashboard with totals for activities and evidence, the most referenced files, and activities with missing details.",
        caption: "The dashboard points out missing details and access that is about to expire. Sample data.",
      },
      {
        src: "/work/aercs/activity.webp",
        width: 1600,
        height: 1000,
        alt: "The first of three steps for adding evidence: a form with the activity's title, type, date, accreditation area and academic year.",
        caption: "Adding evidence takes three steps, starting with the activity. Sample data.",
      },
      {
        src: "/work/aercs/notifications.webp",
        width: 1600,
        height: 1000,
        alt: "The AERCS notifications page: new files uploaded, a new version of a file, and evidence tagged for this office.",
        caption: "Notifications tell each office what happened to its evidence. Sample data.",
      },
      {
        src: "/work/aercs/activities.webp",
        width: 1600,
        height: 1000,
        alt: "The list of activities with a search box, five filters and a table of titles, types, offices and dates.",
        caption: "Every activity that evidence belongs to, with filters. Sample data.",
      },
    ],
  },
  {
    slug: "vaulttech",
    name: "VaultTech",
    fullName: "Document vaults with an expiry date",
    kind: "Solo project",
    role: "Built all of it",
    stack: ["Spring Boot", "Java 17", "React", "Kotlin", "PostgreSQL"],
    summary:
      "A vault for important documents. Put PDFs in it, set a date and choose who inherits them. When the date comes, the server emails them the files.",
    about: [
      "VaultTech keeps important PDFs, such as insurance papers or a land title, in vaults that each have their own password and expiry date. You add trusted contacts and choose which of them inherits each vault.",
      "Every night the server looks for vaults that have expired, emails their PDFs to the people chosen, and then deletes the vault. You can also release a vault yourself at any time.",
      "A React web app and a Kotlin Android app use the same Spring Boot API, so the rules live in one place. The data is in a PostgreSQL database on Supabase.",
    ],
    myRole:
      "I built all of it on my own: the Spring Boot backend, the React web app, the Kotlin Android app and the database, plus the architecture, activity and use-case diagrams and the technical presentation.",
    points: [
      "Built one Spring Boot API that serves both a React web app and a Kotlin Android app.",
      "Wrote the nightly job that finds expired vaults and emails their documents to the chosen contacts.",
      "Added sign-up and login with BCrypt-hashed passwords and JWT, plus Google sign-in on the web.",
      "Built an admin page with totals, users and a way to release a vault by hand.",
      "Designed the architecture, activity and use-case diagrams, and presented the full technical design.",
    ],
    field: "navy",
    links: [],
    pictures: [
      {
        src: "/work/vaulttech-vaults.webp",
        width: 1600,
        height: 1000,
        alt: "The VaultTech web app showing six document vaults, each with its expiry date and a bar for the days left.",
        caption: "Each vault counts down to its date. Sample data.",
      },
      {
        src: "/work/vaulttech-contents.webp",
        width: 1600,
        height: 1000,
        alt: "An open vault called Family documents with four PDF files in it.",
        caption: "An open vault. Sample data.",
      },
      {
        src: "/work/vaulttech-manage.webp",
        width: 1600,
        height: 1000,
        alt: "The window for managing a vault, with its expiry date and the list of people who inherit it.",
        caption: "Choosing the date and who inherits the documents. Sample data.",
      },
    ],
  },
  {
    slug: "discbar",
    name: "discbar",
    fullName: "discbar · Spotify controller for the Linux desktop",
    kind: "Personal project",
    role: "Designed and built all of it",
    stack: ["C++20", "Qt 6 / QML", "LayerShellQt", "Spotify Web API", "PipeWire", "CMake"],
    summary:
      "A tiny Spotify controller that floats on my desktop: the cover art spins as a picture disc while music plays.",
    about: [
      "discbar is a small Spotify remote control that floats on my Linux desktop. It shows the cover art as a picture disc that spins at 33⅓ rpm while music plays, with a dot-matrix progress bar and a live audio visualizer.",
      "It is a remote control, not a player: the audio comes from the Spotify desktop app, and discbar controls it through Spotify's official Web API. It sits on a Wayland layer-shell surface, so tiling window managers never move it or push other windows around.",
    ],
    myRole:
      "I designed and built it on my own, and use it every day: the Qt 6 / QML interface, the C++ code that talks to Spotify, the lyrics and the visualizer, and the CMake install.",
    points: [
      "Built with Qt 6 / QML and C++ on a Wayland layer-shell surface, so tiling window managers leave it alone.",
      "Controls the Spotify desktop app through the official Web API: play, pause, skip, seek, volume and shuffle.",
      "Browses saved albums and playlists, with search, and shows synced lyrics that follow the song line by line.",
      "Grows into a 32-band audio visualizer while music plays, fed from PipeWire / PulseAudio.",
      "Fixed a bug where QML objects reached C++ as QJSValue and every play request was sent without its body.",
    ],
    field: "sky",
    links: [],
    pictures: [
      {
        src: "/work/discbar-lyrics.webp",
        width: 1776,
        height: 534,
        alt: "discbar playing a song, with a card on its right that shows the lyrics and lights the line being sung.",
        caption: "The lyrics card follows the song line by line. Sample song and cover.",
      },
      {
        src: "/work/discbar-library.webp",
        width: 960,
        height: 1674,
        alt: "discbar with its library open: a list of albums, one of them unfolded to show its songs.",
        caption: "The library: open an album and pick a song. Sample albums.",
      },
    ],
  },
  {
    slug: "kape-kanto",
    name: "Kapé Kanto",
    fullName: "Online store and admin for a made-up coffee shop",
    kind: "Internship assessment",
    role: "Planned it, set the requirements and made the decisions",
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS 4", "Prisma", "Supabase"],
    summary:
      "An online store for a coffee shop that doesn't exist, with a working checkout and an admin side. You can visit it now.",
    about: [
      "Kapé Kanto is a demo store made for the CubeTech Innovations web development intern assessment. The shop, its products and its customers are fictional.",
      "Customers can search, filter and sort products, fill a cart and check out as a guest. The admin side manages products, categories, customers and orders.",
      "When someone orders, the server checks price and stock again and saves everything in one step. In a test with 6 items in stock, three orders for 3 at the same moment gave two orders and one refusal.",
    ],
    myRole:
      "I planned the store, set the requirements and made the decisions. An AI coding assistant wrote most of the code and tests; the README explains how that worked.",
    points: [
      "Planned the customer store and the admin side as one system with one database.",
      "Checkout checks price and stock on the server, so two people can't buy the last item.",
      "Cancelling an order returns its stock exactly once.",
      "Only admins can open admin pages, and sign-in and checkout are limited to 5 tries per 15 minutes.",
    ],
    field: "mist",
    links: [
      { label: "Visit the store", href: "https://cubetech-store.vercel.app" },
      { label: "See the code", href: "https://github.com/fishdips/cubetech-store" },
    ],
    pictures: [
      {
        src: "/work/kape-home.webp",
        width: 1600,
        height: 1000,
        alt: "The Kapé Kanto home page, styled like a corner store: a yellow sign, hanging category tags and four products on a shelf.",
        caption: "The front page, styled like a corner store.",
      },
      {
        src: "/work/kape-catalogue.webp",
        width: 1600,
        height: 1000,
        alt: "All 13 products, with a search box and menus for category and sorting.",
        caption: "All products, with search, categories and sorting.",
      },
      {
        src: "/work/kape-phone.webp",
        width: 780,
        height: 1688,
        alt: "The Kapé Kanto home page on a phone.",
        caption: "The same store on a phone.",
      },
    ],
  },
  {
    slug: "gym-management",
    name: "Gym Management",
    fullName: "Gym Management ServiceNow Application",
    kind: "Team project",
    role: "Team developer",
    stack: ["ServiceNow (Zurich)", "JavaScript"],
    summary: "Workout plans and payments for a gym, with a manager signing off on every transaction.",
    about: [
      "A ServiceNow application for running a gym: members' workout plans and their payment transactions, with a manager approving each transaction before it goes through.",
      "It runs on a shared ServiceNow instance (Zurich release) and uses the platform's own tables, forms and navigation instead of a custom codebase.",
    ],
    myRole:
      "I built the Workout Plan and Transaction tables, the app's navigation menu and the manager approval flow for transactions.",
    points: [
      "Built the Workout Plan and Transaction tables and the application navigation menu.",
      "Built the manager approval flow for transactions.",
      "Worked through ServiceNow developer labs: Business Rules, Client Scripts, Database Views, Update Sets, and a dashboard with scheduled PDF export.",
    ],
    field: "blue",
    links: [],
    pictures: [],
  },
];

export const skills: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Java", "JavaScript", "Kotlin", "C++", "C", "SQL"] },
  { label: "Frameworks", items: ["Spring Boot", "React", "REST APIs", "ServiceNow"] },
  {
    label: "Testing",
    items: [
      "Test case design and execution",
      "Test management",
      "Defect tracking",
      "Usability evaluation",
      "Testiny",
      "Bugasura",
    ],
  },
  { label: "Data", items: ["PostgreSQL", "Supabase", "MySQL", "Excel", "Data cleaning and reporting"] },
  { label: "Cloud", items: ["AWS RDS", "Auto Scaling", "Elastic Load Balancing", "Secrets Manager", "Render"] },
  { label: "Systems and security", items: ["Linux", "Windows", "VirtualBox", "Kali Linux", "Metasploit"] },
  { label: "Tools", items: ["Git", "GitHub", "IntelliJ IDEA", "VS Code", "draw.io"] },
];

export type Certification = { name: string; issuer: string; url: string };

export const certifications: Certification[] = [
  {
    name: "Cloud Architecting",
    issuer: "AWS Academy Graduate",
    url: "https://www.credly.com/badges/6537d3ae-3ace-4b7a-9646-425d976408a3/public_url",
  },
  {
    name: "Cloud Foundations",
    issuer: "AWS Academy Graduate",
    url: "https://www.credly.com/badges/6b6f54ac-922e-4d61-9bf8-b57deb81c04d/public_url",
  },
  {
    name: "Generative AI Foundations",
    issuer: "AWS Academy Graduate",
    url: "https://www.credly.com/badges/b343d256-08db-4d12-b294-ef934d00a96b/public_url",
  },
  {
    name: "Artificial Intelligence Fundamentals",
    issuer: "IBM SkillsBuild",
    url: "https://www.credly.com/badges/92fd0155-b182-45bd-8e96-72d7760fa9a4/public_url",
  },
  {
    name: "Cybersecurity Fundamentals",
    issuer: "IBM SkillsBuild",
    url: "https://www.credly.com/badges/44041a45-a49d-488c-bfc8-85e1306674bb/public_url",
  },
];

export type School = { name: string; level: string; years: string; note?: string };

export const education: School[] = [
  {
    name: "Cebu Institute of Technology – University",
    level: "BS Information Technology",
    years: "2023 – June 2027 (expected)",
    note: "Coursework: Information Security, Systems Integration & Architecture, Software Development, Software Testing",
  },
  { name: "Asian College of Technology", level: "Senior High School", years: "2021 – 2023" },
  { name: "Naga National High School", level: "High School", years: "2017 – 2021" },
];
