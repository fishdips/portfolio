// Everything the portfolio says about Jay-Z, in one place.
// Source: the two resumes (general + SAP BTP). Edit here, not in the components.
// Privacy: no phone number in this file. The public email below is the one on the
// resume; the contact form's inbox lives in the CONTACT_TO_EMAIL environment variable.

export const profile = {
  name: "Jay-Z Repuesto Olimba",
  shortName: "Jay-Z Olimba",
  headline: "I build the app, then I try to break it.",
  intro:
    "Final-year IT student who builds Java and Spring Boot APIs, React web apps and ServiceNow workflows, and does QA testing: designing test cases, running them and tracking defects.",
  location: "Cebu, Philippines",
  email: "olimbajayz789@gmail.com",
  // Phone-free copy of the resume, served from public/.
  resume: "/Jay-Z-Olimba-Resume.pdf",
  lookingFor: "Open to internships as a software developer, software test engineer or in data analytics.",
  links: {
    github: "https://github.com/fishdips",
    linkedin: "https://linkedin.com/in/jay-z-repuesto-olimba-12448132b",
  },
} as const;

export type ProjectVisual = "test-run" | "layers" | "disc" | "aws" | "tables";

export type Project = {
  slug: string;
  name: string;
  fullName: string;
  kind: string;
  role: string;
  stack: string[];
  /** One line for the card. */
  summary: string;
  /** "About the project" paragraphs in the detail view. */
  about: string[];
  /** "My role" paragraph in the detail view. */
  myRole: string;
  points: string[];
  visual: ProjectVisual;
};

export const projects: Project[] = [
  {
    slug: "aercs",
    name: "AERCS",
    fullName: "Accreditation Evidence Repository & Coordination System",
    kind: "Capstone",
    role: "Lead Developer and Software QA",
    stack: ["React 19", "Spring Boot 3.2", "Java 17", "Supabase", "Brevo", "Render"],
    summary:
      "A cloud-hosted platform that centralizes CIT-U's accreditation evidence under AACCUP and PACUCOA standards.",
    about: [
      "AERCS is a web application for Cebu Institute of Technology – University. Departments and offices use it to keep their accreditation evidence for AACCUP and PACUCOA in one place, instead of scattered across folders and drives.",
      "Staff create activities and upload evidence (PDF, Word, Excel or images up to 10 MB) or link files from Google Drive. The repository lets them search, filter, preview and download evidence, and a file that is already stored can be reused in other activities without uploading it again.",
      "External accreditors get view-only access that expires on its own. Five roles (System Administrator, Chairperson, Department Staff, Institutional Staff and Accreditor) each see only what they are allowed to, and a dashboard shows totals, missing details and access that is about to expire.",
    ],
    myRole:
      "I led the development of the system: I built the React frontend and the Spring Boot REST API, including sign-in and role-based access. As the team's software QA, I wrote the test cases for the Reference Evidence module and ran about half of the team's 162 test cases.",
    points: [
      "Built the React 19 frontend and a Spring Boot 3.2 (Java 17) REST API with JWT role-based login.",
      "Integrated Supabase (PostgreSQL and file storage), Brevo for email and Render for hosting.",
      "Ran about half of the team's 162 test cases: 153 passed in round one, and all 162 after retesting.",
      "Validated the MVP with a GQM / ISO 9241-11 framework and a role-based survey.",
      "Turned the wireframe source into an interactive process-flow visualization of the platform's workflows.",
    ],
    visual: "test-run",
  },
  {
    slug: "vaulttech",
    name: "VaultTech",
    fullName: "Multi-Platform Credential Management System",
    kind: "Solo full-stack project",
    role: "Solo project",
    stack: ["Spring Boot", "React", "Kotlin", "PostgreSQL"],
    summary:
      "One credential vault, three clients' worth of work: a single backend serving both a web app and an Android app.",
    about: [
      "VaultTech is a credential manager: one secure place to keep account credentials, usable from a web browser and from an Android phone.",
      "It is built in three layers that share one database: a Spring Boot backend, a React web client and a Kotlin Android app, all backed by Supabase PostgreSQL. Both clients talk to the same API, so the rules live in one place.",
    ],
    myRole:
      "I built all of it on my own: the Spring Boot backend, the React web client, the Kotlin Android app and the database, plus the architecture, activity and use-case diagrams and the technical presentation.",
    points: [
      "Built all three layers myself: one Spring Boot backend serving both a React web client and a Kotlin Android app.",
      "All three layers share a Supabase PostgreSQL database.",
      "Designed the architecture, activity and use-case diagrams, and presented the full technical design.",
    ],
    visual: "layers",
  },
  {
    slug: "discbar",
    name: "discbar",
    fullName: "discbar · Spotify controller for the Linux desktop",
    kind: "Personal project",
    role: "Solo project",
    stack: ["C++20", "Qt 6 / QML", "LayerShellQt", "Spotify Web API", "PipeWire", "CMake"],
    summary:
      "A tiny Spotify controller that floats on my desktop: the cover art spins as a picture disc while music plays.",
    about: [
      "discbar is a small Spotify remote control that floats on my Linux desktop. It shows the cover art as a picture disc that spins at 33⅓ rpm while music plays, with a dot-matrix progress bar and a live audio visualizer.",
      "It is a remote control, not a player: the audio comes from the Spotify desktop app, and discbar controls it through Spotify's official Web API. It sits on a Wayland layer-shell surface, so tiling window managers never move it or push other windows around.",
    ],
    myRole:
      "I designed and built it on my own, and use it every day: the Qt 6 / QML interface, the C++ code that talks to Spotify, the lyrics and the visualizer, and the CMake install.",
    points: [
      "Built with Qt 6 / QML and C++ on a Wayland layer-shell surface, so tiling window managers leave it alone.",
      "Controls the Spotify desktop app through the official Web API: play, pause, skip, seek, volume and shuffle.",
      "Browses saved albums and playlists, with search, and shows synced lyrics that follow the song line by line.",
      "Grows into a 32-band audio visualizer while music plays, fed from PipeWire / PulseAudio.",
      "Fixed a bug where QML objects reached C++ as QJSValue and every play request was sent without its body.",
    ],
    visual: "disc",
  },
  {
    slug: "aws-capstone",
    name: "AWS Cloud Architecting",
    fullName: "AWS Cloud Architecting Capstone Lab",
    kind: "Cloud lab",
    role: "Individual lab",
    stack: ["RDS", "Load Balancer", "Auto Scaling", "Secrets Manager"],
    summary:
      "A PHP web app deployed the way production apps should be: private, scaled and without hard-coded secrets.",
    about: [
      "The capstone lab of the AWS Academy Cloud Architecting course: take a simple PHP web app and deploy it on AWS the way a production system should run.",
      "The app servers run in private subnets that the internet can't reach directly. A load balancer spreads traffic across them, Auto Scaling adds or removes servers as demand changes, and the data lives in an Amazon RDS for MySQL database.",
    ],
    myRole:
      "I did the whole lab on my own: I set up the network, the load balancer, the Auto Scaling group and the RDS database, and moved the database credentials into Secrets Manager so they never sit in the code.",
    points: [
      "Deployed a PHP web app in private subnets behind a load balancer with Auto Scaling.",
      "Connected it to an RDS MySQL database.",
      "Kept the database credentials in Secrets Manager instead of in the code.",
    ],
    visual: "aws",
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
    visual: "tables",
  },
];

export type SkillGroup = { id: string; label: string; items: string[] };

export const skillGroups: SkillGroup[] = [
  { id: "languages", label: "Languages", items: ["Java", "Kotlin", "JavaScript", "SQL", "C", "C++"] },
  {
    id: "frameworks",
    label: "Frameworks & platforms",
    items: ["Spring Boot", "React", "REST APIs", "ServiceNow", "Qt 6 / QML", "PostgreSQL", "MySQL", "Supabase"],
  },
  {
    id: "cloud",
    label: "Cloud",
    items: ["AWS RDS", "AWS Auto Scaling", "AWS Elastic Load Balancing", "AWS Secrets Manager", "Supabase", "Render"],
  },
  {
    id: "testing",
    label: "Testing & QA",
    items: [
      "Test case design and execution",
      "Test management",
      "Defect tracking",
      "Testiny",
      "Bugasura",
      "GQM / ISO 9241-11 evaluation",
    ],
  },
  {
    id: "security",
    label: "Security & systems",
    items: ["Linux (Arch-based, CLI, pacman/paru)", "Windows", "VirtualBox", "Kali Linux", "Metasploit"],
  },
  {
    id: "tools",
    label: "Tools & data",
    items: ["Git", "GitHub", "IntelliJ IDEA", "VS Code", "draw.io", "Excel", "Data cleaning and reporting"],
  },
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
