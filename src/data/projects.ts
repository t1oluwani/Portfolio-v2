import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "football-backline-analysis",
    code: "CS-13",
    title: "Football Backline Analysis",
    subtitle:
      "Detecting defensive formational breakdowns in goals from tactical-camera video",
    status: "complete",
    year: "2026",
    feature: "Computer Vision · Machine Learning",
    featured: true,
    summary:
      "A football analysis videopipeline: three fine-tuned YOLO26 models, a stabilised pitch homography that projects a tactical camera view into a top-down tactical board, back-line geometry in metres, and five fault rules that label a conceded goal as a Breakdown or Breakthrough.",
    problem:
      "I wanted to see how far a computer-vision stack could go on tactical-camera footage alone, with no tracking data, and turn raw video into measurable defensive geometry. This was my Master's Semester project at Simon Fraser University.",
    approach:
      "Three fine-tuned YOLO26 models handle people (players, goalkeepers and referees); the ball, run on a 2x2 grid of overlapping tiles with a single-ball tracker; and 32 pitch-marking landmarks via pose estimation. BoT-SORT with ReID keeps player IDs, and jersey-colour k-means in HSV assigns teams. The landmark model runs on every seventh frame with linear interpolation between, which cut compute by about 85% and also smoothed jitter. A RANSAC homography per frame, with outlier rejection and speed-based sanitising, projects foot points into pitch coordinates in metres. NumPy computes the geometry: a depth-based back line, gaps, lateral lag, goal-side counts and ball pressure. Five sustained-threshold rules (line gap, lagging defender, delayed shift, numerical deficit, unpressured ball) run over a critical window before the shot, and low tracking coverage returns Inconclusive. A Streamlit app renders the annotated video and top-down tactical board, and an optional AI coach turns the findings into a spoken debrief using Gemini and ElevenLabs.",
    result:
      "End-to-end pipeline from upload to labelled output that diagnoses a play as a Breakdown or Breakthrough, with evidence-based overlays on the original footage as well as a tactical board, detailed analysis and audio commentary. Repo includes reproducable models via training notebooks and report includes a link to my hand-annotated tactical-camera dataset addition.",
    technologies: [
      "Python",
      "PyTorch",
      "YOLO26",
      "BoT-SORT",
      "OpenCV",
      "NumPy",
      "Streamlit",
      "Jupyter",
      "Gemini",
      "ElevenLabs",
    ],
    github: "https://github.com/t1oluwani/football-backline-analysis",
    demo: "/documents/Football_Backline_Analysis_Report.pdf",
    demotype: "Report",
    architecture: {
      nodes: [
        { id: "clip", label: "Tactical-cam clip", layer: "sense" },
        { id: "ball", label: "Ball detection (YOLO26base + slicing)", layer: "model" },
        { id: "detect", label: "Feature detection (YOLO26base)", layer: "model" },
        {
          id: "landmarks",
          label: "Landmark detection (YOLO26pose base)",
          layer: "model",
        },
        { id: "context", label: "Team clustering + side inference", layer: "route" },
        { id: "homography", label: "RANSAC Homography", layer: "route" },
        { id: "faults", label: "Metrics to fault rules", layer: "model" },
        { id: "video", label: "Label and overlay (breakdown/breakthrough)", layer: "act" },
        { id: "board", label: "Top-down tactical board", layer: "act" },
        { id: "coach", label: "AI coach (Gemini + ElevenLabs)", layer: "act" },
      ],
            edges: [
        { from: "clip", to: "ball" },
        { from: "clip", to: "detect" },
        { from: "clip", to: "landmarks" },
        { from: "ball", to: "context" },
        { from: "detect", to: "context" },
        { from: "landmarks", to: "homography" },
        { from: "context", to: "homography" },
        { from: "homography", to: "faults" },
        { from: "faults", to: "video" },
        { from: "faults", to: "board" },
        { from: "faults", to: "coach" },
      ],
    },
    notes: [
      "Course context: CMPT 742 (Machine Learning), Simon Fraser University.",
    ],
  },
  {
    slug: "gemini-wears-prada",
    code: "CS-12",
    title: "Gemini Wears Prada",
    subtitle: "AI fashion critic and digital wardrobe",
    status: "complete",
    year: "2026",
    feature: "Generative AI · Computer Vision",
    featured: false,
    summary:
      "An application that combines a curated AI fashion critic, salient object detection and realistic AI text-to-speech to help users manage their wardrobes.",
    problem:
      "Choosing outfits can be difficult even when users have a full closet of clothes. The project aims to make outfit decisions easier and more engaging.",
    approach:
      "Built a React web application integrating Google's Gemini AI for outfit analysis, clothing identification, and outfit recommendations. Users can upload or capture outfit photos for vocal fashion critiques, digitize individual clothing items into sticker-style assets using Hugging Face and rembg, manually mix and match wardrobe items, generate random outfits, and request looks based on prompts such as dress code and season. ElevenLabs provides voice interaction for the AI fashion critic.",
    result:
      "An AI-powered fashion assistant featuring outfit critique, digital wardrobe management, and AI-assisted outfit generation.",
    technologies: [
      "React",
      "TypeScript",
      "Python",
      "FastAPI",
      "Google GenAI",
      "ElevenLabs",
      "Hugging Face",
      "rembg",
      "Supabase",
    ],
    github: "https://github.com/t1oluwani/gemini-wears-prada",
    demo: "https://devpost.com/software/orbitcare?ref_content=my-projects-tab&ref_feature=my_projects",
    demotype: "Devpost",
    architecture: {
      nodes: [
        { id: "upload", label: "Upload photos", layer: "sense" },

        {
          id: "isolate",
          label: "Clothing isolation (rembg / Hugging Face)",
          layer: "model",
        },
        { id: "label", label: "Clothing labelling", layer: "model" },
        { id: "wardrobe", label: "Digital wardrobe", layer: "act" },
        { id: "outfit", label: "Outfit generation", layer: "act" },

        { id: "critique", label: "Gemini outfit analysis", layer: "model" },
        { id: "feedback", label: "Vocal fashion critique", layer: "act" },
      ],
      edges: [
        { from: "upload", to: "isolate" },
        { from: "isolate", to: "label" },
        { from: "label", to: "wardrobe" },
        { from: "wardrobe", to: "outfit" },

        { from: "upload", to: "critique" },
        { from: "critique", to: "feedback" },
      ],
    },
    notes: ["Built for StormHacks 2026."],
  },
  {
    slug: "networking-startup",
    code: "CS-11",
    title: "Networking Copilot Startup",
    subtitle: "Meridian: event connections with a measurable follow-through",
    status: "on-hold",
    year: "2026",
    feature: "Software Process · Intelligent Systems",
    featured: true,
    summary:
      "Co-founded and led technical development of a mobile networking product: leveraging AI to convert event connections into measurable progress.",
    problem:
      "Students and early-career professionals collect contacts, emails, and LinkedIns at events, but progess often ends there. Follow-up is manual, context decays, and connections often end up unfulfilled.",
    approach:
      "Owned Meridian end-to-end as founder and technical lead: concept validation, Figma UI/UX, architecture and UML, a custom stack: Flutter/Dart client, FastAPI services, Supabase, Gemini, GCP. Product surface: QR and quick-add capture, per-event context linked to each profile, AI follow-up drafts grounded in notes, goal mapping from intent to ranked contacts and messages, and event discovery aligned to the user's network. Event-first and goal-driven by design, not a feed-driven platform or generic CRM.",
    result:
      "Public marketing site and waitlist live with early sign-ups from the target segment. App demo available upon request.",
    technologies: [
      "Flutter",
      "Dart",
      "FastAPI",
      "Supabase",
      "Gemini API",
      "GCP",
      "Figma",
      "UML",
    ],
    github: "https://github.com/MeridianCo",
    demo: "https://meridianco.framer.website/",
    demotype: "Landing Page",
    architecture: {
      nodes: [
        { id: "app", label: "Flutter app", layer: "act" },
        { id: "qr", label: "Quick-add", layer: "sense" },
        { id: "notes", label: "Event Notes & Tags", layer: "sense" },
        { id: "auth", label: "Supabase Auth", layer: "route" },
        { id: "db", label: "Supabase PostgreSQL", layer: "route" },
        { id: "intel", label: "Meridian Intelligence", layer: "model" },
        { id: "outreach", label: "Outreach Engine", layer: "model" },
        { id: "guide", label: "AI Guide", layer: "model" },
        { id: "gemini", label: "Gemini", layer: "model" },
        { id: "gcs", label: "GCP Cloud Storage", layer: "route" },
      ],
      edges: [
        { from: "app", to: "auth" },
        { from: "app", to: "db" },
        { from: "app", to: "intel" },
        { from: "app", to: "outreach" },
        { from: "app", to: "guide" },
        { from: "qr", to: "app" },
        { from: "notes", to: "app" },
        { from: "intel", to: "db" },
        { from: "outreach", to: "db" },
        { from: "guide", to: "db" },
        { from: "intel", to: "gemini" },
        { from: "outreach", to: "gemini" },
        { from: "guide", to: "gemini" },
        { from: "app", to: "gcs" },
        { from: "gcs", to: "db" },
      ],
    },
    notes: [],
  },
  {
    slug: "battlezone",
    code: "CS-10",
    title: "Battlezone",
    subtitle: "Atari 1980, rebuilt as a real-time OpenGL tank sim",
    status: "complete",
    year: "2026",
    feature: "3D Graphics · Pathfinding",
    featured: true,
    summary:
      "A first-person recreation of Atari Battlezone: wireframe 3D, procedural terrain, raycast combat, and enemy tanks with distinct state-machine behaviours.",
    problem:
      "I wanted to apply the skills I learned from CMPUT 411 (Computer Graphics) @ University of Alberta. I then applied pathfinding and behavioural AI to the real-time 3D game.",
    approach:
      "Python + Pygame own the window and input. PyOpenGL draws a retro vector world. Combat uses raycasting for shots and line-of-sight, blocked by obstacles. Three enemy types run state machines with rough behaviours: Guard patrols a fixed area and attacks in range, Hunter chases and closes to point-blank, Sniper keeps distance and retreats when approached. Pathfinding uses positional correction so agents seek without overlapping. Difficulty (Easy / Normal / Hard) shifts spawn mix, count, and damage. HUD, menus, and hit-flash close the arcade loop.",
    result:
      "Playable recreation with difficulty select, wave survival, and three documented enemy archetypes. Repo README covers the full architecture: engine, objects, render, math3d, game_ai, models.",
    technologies: [
      "Python",
      "PyOpenGL",
      "Pygame",
      "Raycasting",
      "Collision detection",
      "AI pathfinding",
      "State machines",
    ],
    github: "https://github.com/t1oluwani/Battlezone",
    architecture: {
      nodes: [
        { id: "input", label: "Pygame loop", layer: "sense" },
        { id: "world", label: "Proc. world", layer: "sense" },
        { id: "math", label: "Raycast / collide", layer: "route" },
        { id: "ai", label: "Enemy FSM", layer: "model" },
        { id: "gl", label: "OpenGL draw", layer: "act" },
        { id: "hud", label: "HUD / states", layer: "act" },
      ],
      edges: [
        { from: "input", to: "math" },
        { from: "world", to: "math" },
        { from: "math", to: "ai" },
        { from: "ai", to: "gl" },
        { from: "math", to: "gl" },
        { from: "gl", to: "hud" },
      ],
    },
    notes: [
      "Course context: CMPUT 411 (Computer Graphics), University of Alberta.",
      "Tank mesh referenced from a Thingiverse STL/OBJ; rendering and systems are custom.",
    ],
  },
  {
    slug: "smartvision",
    code: "CS-09",
    title: "SmartVision",
    subtitle:
      "Train, draw, and compare digit-recognition models in one viewport",
    status: "partially-complete",
    year: "2024",
    feature: "ML · PyTorch · Computer Vision",
    featured: false,
    summary:
      "A visual-recognition playground: draw a digit, then compare logistic regression, an FNN, and a CNN trained with PyTorch on MNIST.",
    problem:
      "Wanted to apply concepts from CMPUT 328 (Visual Recognition) in a practical, real-world scenario, applied knowledge from static training to dynamic performance.",
    approach:
      "Vue.js canvas captures a handwritten 0–9. A Flask API exposes train / predict / clear for three PyTorch models (logistic regression, FNN, CNN) on MNIST. The UI surfaces accuracy and processing details so the architectures can be compared in the same session. FashionMNIST object recognition is specified in the repo and is not implemented.",
    result:
      "Live draw-to-predict playground (better to clone locally, deployed version has rate limits and free-tier memory constraints that affect performance): Accuracies for each model were approximately as follows: logistic regression 92%, FNN 96%, CNN 98%, with training-time optimizations. Hosted inference is constrained to logistic regression on free-tier memory (mostly for optics); CNN/FNN training and loading are intended for local clone.",
    technologies: [
      "Vue.js",
      "Flask",
      "PyTorch",
      "Torchvision",
      "MNIST",
      "Canvas API",
      "REST",
    ],
    github: "https://github.com/t1oluwani/SmartVision",
    demo: "https://smartvisionfrontend.onrender.com/",
    demotype: "Live Demo",
    architecture: {
      nodes: [
        { id: "canvas", label: "Draw canvas", layer: "sense" },
        { id: "api", label: "Flask API", layer: "route" },
        { id: "lr", label: "LogReg", layer: "model" },
        { id: "fnn", label: "FNN", layer: "model" },
        { id: "cnn", label: "CNN", layer: "model" },
        { id: "out", label: "Class / conf.", layer: "act" },
      ],
      edges: [
        { from: "canvas", to: "api" },
        { from: "api", to: "lr" },
        { from: "api", to: "fnn" },
        { from: "api", to: "cnn" },
        { from: "lr", to: "out" },
        { from: "fnn", to: "out" },
        { from: "cnn", to: "out" },
      ],
    },
    notes: [
      "Course context: CMPUT 328 (Visual Recognition), University of Alberta.",
      "Object-recognition (FashionMNIST) is not yet implemented.",
    ],
  },
  {
    slug: "legacy-portfolio",
    code: "CS-08",
    title: "Portfolio (Legacy)",
    subtitle: "My first portfolio site: React, glow cursor, and a starfield",
    status: "complete",
    year: "2024",
    feature: "Front-end · React",
    featured: false,
    summary:
      "The original version of my portfolio: a single-page React site with a glow cursor, animated background stars, and sections for projects, skills, and experience.",
    problem:
      "I needed one place to present my projects, skills, and experience, with a way for people to reach me and download my resume.",
    approach:
      "Built with React, HTML and CSS, with an external stylesheet and React libraries for responsive layout, and Font Awesome for icons. Sections: Home (intro and call-to-action), About (biography, social links, resume download), Skills (icon grid of languages, tools and environments), Projects (cards with images and live/GitHub links), Experiences (timeline of work and education), and Contact (email, Calendly scheduling, and a contact form). A glow cursor and background stars give the site its look.",
    result: "Deployed on Netlify as my public portfolio until the redesign.",
    technologies: [
      "React",
      "JavaScript",
      "HTML",
      "CSS",
      "Font Awesome",
      "Netlify",
    ],
    github:
      "https://github.com/t1oluwani/https://github.com/t1oluwani/Portfolio",
    demo: "https://tioluwaniportfoliolegacy.netlify.app/",
    demotype: "Live Demo",
    architecture: {
      nodes: [
        { id: "visitor", label: "Visitor", layer: "sense" },
        { id: "sections", label: "Section components", layer: "route" },
        { id: "state", label: "React state", layer: "model" },
        { id: "fx", label: "Glow cursor + stars", layer: "act" },
        { id: "deploy", label: "Netlify", layer: "route" },
      ],
      edges: [
        { from: "visitor", to: "sections" },
        { from: "sections", to: "state" },
        { from: "state", to: "fx" },
        { from: "sections", to: "deploy" },
      ],
    },
    notes: [
      "Superseded by the current portfolio.",
      "Referenced tutorials: Owl Carousel, animated hamburger menu, React experience timeline, and react-switch.",
    ],
  },
  {
    slug: "studyai",
    code: "CS-07",
    title: "StudyAI",
    subtitle:
      "Lecture video → transcript, contextualized chatbot, summaries, quizzes",
    status: "complete",
    year: "2024",
    feature: "AI / LLMs · Video processing",
    featured: true,
    summary:
      "Study software that turns a lecture recording or YouTube URL into a seekable transcript, a content-grounded chatbot, and generated study artifacts.",
    problem:
      "Long lectures are hard to parse. As a student, I needed a way to ask questions against the actual video and get relevant answers with timestamps rather than a generic chatbot.",
    approach:
      "React frontend, FastAPI backend, and Firebase Realtime Database for state sync. Pydub and FFmpeg extract audio from an uploaded file or a YouTube link. OpenAI Whisper transcribes the audio, then an OpenAI chat model answers questions with timestamps attached, and powers three generated artefacts: summaries, key points, and quizzes. Clicking a phrase in the transcript seeks the audio player to that moment.",
    result:
      "Working study loop for YouTube and local media, with a recorded walkthrough on Vimeo.",
    technologies: [
      "React",
      "FastAPI",
      "Firebase Realtime Database",
      "OpenAI Whisper",
      "OpenAI chat models",
      "Pydub",
      "FFmpeg",
    ],
    github: "https://github.com/t1oluwani/StudyAI",
    demo: "https://vimeo.com/1019093746",
    demotype: "Recording",
    architecture: {
      nodes: [
        { id: "src", label: "Video / URL", layer: "sense" },
        { id: "audio", label: "Audio extract", layer: "sense" },
        { id: "asr", label: "Whisper ASR", layer: "model" },
        { id: "store", label: "Firebase", layer: "route" },
        { id: "qa", label: "Chat / quiz", layer: "model" },
        { id: "ui", label: "Study UI", layer: "act" },
      ],
      edges: [
        { from: "src", to: "audio" },
        { from: "audio", to: "asr" },
        { from: "asr", to: "store" },
        { from: "store", to: "qa" },
        { from: "qa", to: "ui" },
        { from: "asr", to: "ui" },
      ],
    },
    notes: [
      "Designed for exam prep against posted lectures and youtube tutorials.",
    ],
  },
  {
    slug: "starwars-api",
    code: "CS-06",
    title: "Star Wars form + SWAPI",
    subtitle: "Own REST API plus a third-party character lookup",
    status: "complete",
    year: "2024",
    feature: "API Integration · 3rd-party APIs",
    summary:
      "A themed web app for practicing both writing an API and consuming one: form submissions in MongoDB, character records from SWAPI.",
    problem:
      "Learn the two sides of HTTP in one project: persist user-submitted records, and fetch canonical character data from SWAPI.",
    approach:
      "HTML/CSS/JS frontend. Node + Express backend. MongoDB/Mongoose stores name, email, ratings, favourite film and character. Fetch talks to SWAPI by character id. GitHub Pages hosts the static client.",
    result: "Working form + character fetch, with a GitHub Pages client.",
    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "SWAPI",
    ],
    github: "https://github.com/t1oluwani/StarWarsAPI",
    demo: "https://t1oluwani.github.io/StarWarsAPI/",
    demotype: "Live Demo",
    architecture: {
      nodes: [
        { id: "form", label: "Theme form", layer: "sense" },
        { id: "ex", label: "Express", layer: "route" },
        { id: "mdb", label: "MongoDB", layer: "route" },
        { id: "swapi", label: "SWAPI", layer: "model" },
        { id: "ui", label: "Character view", layer: "act" },
      ],
      edges: [
        { from: "form", to: "ex" },
        { from: "ex", to: "mdb" },
        { from: "form", to: "swapi" },
        { from: "swapi", to: "ui" },
        { from: "mdb", to: "ui" },
      ],
    },
    notes: [],
  },
  {
    slug: "restful-api",
    code: "CS-05",
    title: "Employee Management API",
    subtitle: "CRUD REST service on a Cybera Ubuntu host",
    status: "complete",
    year: "2024",
    feature: "REST API · API Deployment",
    summary:
      "A Node/Express employee API with MongoDB persistence, OpenAPI docs, and deployment on a Cybera Ubuntu instance.",
    problem:
      "In order to learn the complete REST API lifecycle with real CRUD, aggregates, error codes, and most importantly, a deployed instance.",
    approach:
      "Express routes over MongoDB. GET list sorts by tenure and returns aggregate stats (count, average years, average salary). GET/POST/PUT/PATCH/DELETE on employees. Unsupported methods return 405. Swagger/OpenAPI documents the contract. Deployed on Cybera with IPv6 networking.",
    result:
      "Deployed employee management API with interactive docs. Treat the host as potentially ephemeral; GitHub is the durable record.",
    technologies: [
      "Node.js",
      "Express.js",
      "MongoDB",
      "OpenAPI",
      "Ubuntu",
      "Cybera",
    ],
    github: "https://github.com/t1oluwani/restfulAPI",
    architecture: {
      nodes: [
        { id: "http", label: "HTTP client", layer: "sense" },
        { id: "ex", label: "Express", layer: "route" },
        { id: "mdb", label: "MongoDB", layer: "route" },
        { id: "docs", label: "OpenAPI", layer: "act" },
        { id: "crud", label: "CRUD + stats", layer: "act" },
      ],
      edges: [
        { from: "http", to: "ex" },
        { from: "ex", to: "mdb" },
        { from: "ex", to: "docs" },
        { from: "mdb", to: "crud" },
      ],
    },
    notes: [],
  },
  {
    slug: "sprint",
    code: "CS-04",
    title: "Sprint",
    subtitle: "Agile user-story board for Scrum-style planning",
    status: "complete",
    year: "2024",
    feature: "Agile / Scrum Methodology",
    summary:
      "A lightweight web app for tracking user stories: status, priority, and story points aligned with Agile/Scrum planning.",
    problem:
      "Small teams still need a simple place to capture stories, rank them, and see the board without standing up a full Jira.",
    approach:
      "HTML/CSS/JS and Scrum-oriented UX: story records, priority, story-point difficulty, and an interface meant to be adopted quickly. GitHub Pages hosts the live board.",
    result: "Public board at GitHub Pages.",
    technologies: ["HTML", "CSS", "JavaScript", "Python", "Scrum", "UI/UX"],
    github: "https://github.com/t1oluwani/Sprint",
    demo: "https://kneadteam.github.io/Sprint/",
    demotype: "Live Demo",
    architecture: {
      nodes: [
        { id: "story", label: "User stories", layer: "sense" },
        { id: "prio", label: "Priority / points", layer: "route" },
        { id: "board", label: "Board UI", layer: "act" },
      ],
      edges: [
        { from: "story", to: "prio" },
        { from: "prio", to: "board" },
      ],
    },
    notes: ["Live client: kneadteam.github.io/Sprint"],
  },
  {
    slug: "word-games",
    code: "CS-03",
    title: "Word Games",
    subtitle: "Terminal Wordle + Hangman on a shared class hierarchy",
    status: "complete",
    year: "2023",
    feature: "Abstraction · Polymorphism",
    summary:
      "Python word games that share structure through inheritance, abstraction, and polymorphism, Wordle and Hangman from one object model.",
    problem:
      "Two related games should not duplicate control flow. The design problem is a common type hierarchy, not two scripts.",
    approach:
      "Terminal UI in Python. Shared abstractions for words, scoring, and play-again flow. Wordle and Hangman as specializations. Word lists loaded from file (including a filtered dictionary for bad words).",
    result: "Playable terminal Wordle and Hangman.",
    technologies: [
      "Python",
      "OOP",
      "Polymorphism",
      "Abstraction",
      "Control flow",
      "Terminal UI",
    ],
    github: "https://github.com/t1oluwani/Word-Games-App",
    architecture: {
      nodes: [
        { id: "lex", label: "Word lists", layer: "sense" },
        { id: "base", label: "Game ABC", layer: "model" },
        { id: "w", label: "Wordle", layer: "act" },
        { id: "h", label: "Hangman", layer: "act" },
      ],
      edges: [
        { from: "lex", to: "base" },
        { from: "base", to: "w" },
        { from: "base", to: "h" },
      ],
    },
    notes: [],
  },
  {
    slug: "budget-app",
    code: "CS-02",
    title: "Budget App",
    subtitle: "Expense tracker with OOP, TDD, and JSON persistence",
    status: "complete",
    year: "2021",
    feature: "TDD · OOP · Data Persistence",
    summary:
      "A personal finance tracker aimed at first-income users: inflows, outflows, categories, budgets, and save/load.",
    problem:
      "Solve a problem you have using Java, OOP, and TDD, while maintaining code quality, a GUI, and data persistence.",
    approach:
      "Java application (CPSC 210 lineage) with TDD (JUnit), JSON serialization, and an object model for transactions, categories, and budgets. Features: record income/expense/transfers, categorize, custom budget limits, warnings near/over budget or when spending exceeds earning, and encouraging copy based on balance range.",
    result:
      "Working tracker with JSON save/load and support for near unlimited transactions, with local data storage.",
    technologies: ["Java", "OOP", "JUnit", "TDD", "JSON persistence", "Git"],
    github: "https://github.com/t1oluwani/Budget-App",
    architecture: {
      nodes: [
        { id: "tx", label: "Transactions", layer: "sense" },
        { id: "cat", label: "Categories", layer: "model" },
        { id: "json", label: "JSON save/load", layer: "route" },
        { id: "ui", label: "Tracker UI", layer: "act" },
      ],
      edges: [
        { from: "tx", to: "cat" },
        { from: "cat", to: "json" },
        { from: "json", to: "ui" },
        { from: "cat", to: "ui" },
      ],
    },
    notes: ["Tests were written before functionality was implemented."],
  },
  {
    slug: "frogg-site",
    code: "CS-01",
    title: "Frogg-site",
    subtitle:
      "First ever web project: facts, quiz, and a Frogger game using HTML5 Canvas",
    status: "complete",
    year: "2019",
    feature: "Web development",
    summary:
      "A three-tab site for teens: amphibian facts, a quiz, and a mini Frogger game, my first coding project, later improved with better HTML/CSS/JS practice.",
    problem:
      "Leverage my new knowledge of HTML/CSS/JS to make an interactive site (The game was just a challenge since I finished early).",
    approach:
      "Static HTML/CSS/JS with DOM events, a quiz, and HTML5 Canvas for Frogger. Hosted on GitHub Pages. Animation polish and a closer Frogger likeness remain on the task list in the README.",
    result: "Public three-tab experience on GitHub Pages.",
    technologies: ["HTML", "CSS", "JavaScript", "DOM", "HTML5 Canvas", "UI/UX"],
    github: "https://github.com/t1oluwani/Frogg-site",
    demo: "https://t1oluwani.github.io/Frogg-site/",
    demotype: "Live Demo",
    architecture: {
      nodes: [
        { id: "info", label: "Facts tab", layer: "sense" },
        { id: "quiz", label: "Quiz", layer: "model" },
        { id: "game", label: "Canvas Frogger", layer: "act" },
      ],
      edges: [
        { from: "info", to: "quiz" },
        { from: "quiz", to: "game" },
      ],
    },
    notes: [
      "First coding project, later rewritten with tighter front-end practice.",
    ],
  },
];
