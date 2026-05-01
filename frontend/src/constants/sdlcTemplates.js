export const SDLC_MODELS = {
    CUSTOM: {
    name: "Custom Workflow",
    description: "Build a pipeline from scratch.",
    stages: [{ name: "", requiredRole: "", description: "" }]
  },
  WATERFALL: {
    name: "Waterfall",
    description: "A linear and sequential approach where each phase must be completed before the next begins. Best for strict regulatory projects.",
    stages: [
      { name: "Requirements", requiredRole: "Manager", description: "Documenting functional and non-functional requirements (BRD)." },
      { name: "System Design", requiredRole: "Designer", description: "Architecture and UI/UX mockup creation." },
      { name: "Implementation", requiredRole: "Developer", description: "Actual coding and unit testing." },
      { name: "Testing/QA", requiredRole: "QA", description: "System testing and bug reporting." },
      { name: "Deployment", requiredRole: "Admin", description: "Production release and environment setup." }
    ]
  },
  AGILE_SCRUM: {
    name: "Agile Scrum",
    description: "An iterative approach focused on continuous delivery and cross-functional collaboration in time-boxed sprints.",
    stages: [
      { name: "Sprint Planning", requiredRole: "Manager", description: "Defining the sprint backlog and goals." },
      { name: "Development", requiredRole: "Developer", description: "Parallel design and coding tasks." },
      { name: "QA Review", requiredRole: "QA", description: "Demonstrating the increment and finding bugs." },
      { name: "Retrospective", requiredRole: "Manager", description: "Reviewing process improvements for the next sprint." }
    ]
  },
  DEVOPS: {
    name: "DevOps CI/CD",
    description: "Blends development and operations for continuous integration, continuous delivery, and automation.",
    stages: [
      { name: "Plan", requiredRole: "Manager", description: "Define features and track issues." },
      { name: "Code & Build", requiredRole: "Developer", description: "Write code and trigger CI pipelines." },
      { name: "Automated Test", requiredRole: "QA", description: "Run integration and security testing." },
      { name: "Release & Deploy", requiredRole: "Admin", description: "Push Docker containers or builds to staging/prod." },
      { name: "Operate & Monitor", requiredRole: "Admin", description: "Watch system health and gather telemetry." }
    ]
  },
  V_MODEL: {
    name: "V-Model (Validation & Verification)",
    description: "Highly disciplined model where every development phase has a corresponding testing phase.",
    stages: [
      { name: "Requirements Analysis", requiredRole: "Manager", description: "Gathering requirements." },
      { name: "System Architecture", requiredRole: "Architect", description: "High-level design and specs." },
      { name: "Coding", requiredRole: "Developer", description: "Source code implementation." },
      { name: "Unit & Integration Test", requiredRole: "Developer", description: "Testing individual components." },
      { name: "System & Acceptance Test", requiredRole: "QA", description: "Final validation against requirements." }
    ]
  },
  SPIRAL: {
    name: "Spiral Model",
    description: "Risk-driven, iterative model combining elements of both design and prototyping in stages.",
    stages: [
      { name: "Objectives Determination", requiredRole: "Manager", description: "Identify targets, alternatives, and constraints." },
      { name: "Risk Assessment", requiredRole: "Architect", description: "Evaluate alternatives, identify and resolve risks." },
      { name: "Development & Test", requiredRole: "Developer", description: "Develop and verify the next-level product." },
      { name: "Review & Planning", requiredRole: "Manager", description: "Review results and plan the next iteration." }
    ]
  },
  KANBAN: {
    name: "Kanban Flow",
    description: "Continuous flow model optimizing for Work-In-Progress (WIP) limits and immediate delivery.",
    stages: [
      { name: "Backlog / To Do", requiredRole: "Manager", description: "Prioritized list of user stories." },
      { name: "In Progress (Dev)", requiredRole: "Developer", description: "Active coding and implementation." },
      { name: "Peer Review", requiredRole: "Developer", description: "Code review by another developer." },
      { name: "QA Testing", requiredRole: "QA", description: "Validating the specific feature." },
      { name: "Done / Deployed", requiredRole: "Admin", description: "Feature is live for users." }
    ]
  }
};

export const AVAILABLE_TEAMS = [
  "Design-Alpha",
  "Dev-Beta",
  "QA-Gamma",
  "Ops-Delta",
  "Management-X"
];