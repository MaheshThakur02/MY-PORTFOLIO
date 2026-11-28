/*
 * Everything on the site comes from this file.
 * Edit it to update both the terminal view and the plain view.
 * Order matters: projects are listed in the order below (backend + AI first).
 */
window.PORTFOLIO = {
  profile: {
    name: "Mahesh Pratap Singh",
    role: "Software Engineer",
    focus: "Backend & AI",
    company: "VorldX Industries",
    location: "Lucknow, India",
    timezone: "Asia/Kolkata",
    avatar: "./assets/images/my-avatar.png",
    summary: [
      "I build backend systems and AI-powered tools.",
      "I'm a software engineer at VorldX in Lucknow, full-time since June 2026 after a seven-month internship there.",
      "Outside work I'm running a public 100-day backend sprint: TypeScript, Node.js, PostgreSQL, Redis, Docker and AWS."
    ],
    // Short lines used in the terminal's startup banner.
    stackLine: "Node.js · TypeScript · PostgreSQL · Python",
    degreeShort: "B.Tech CSE (AI), 2026 · first division",
    focusAreas: [
      ["Backend", "REST APIs, JWT auth and role-based access, PostgreSQL and MongoDB"],
      ["AI", "LLM-powered tools, speech-to-text, classic ML with scikit-learn"],
      ["Automation", "workflows with n8n"]
    ],
    email: "mp6590648@gmail.com",
    links: {
      github: "https://github.com/MaheshThakur02",
      linkedin: "https://www.linkedin.com/in/mahesh-pratap-singh-62bb60228/",
      x: "https://x.com/MaheshS16893260"
    },
    // TODO: link an up-to-date PDF résumé here (for example ./assets/resume.pdf).
    resumeUrl: ""
  },

  projects: [
    {
      id: "task-manager",
      title: "Team Task Manager",
      tags: ["backend", "full-stack"],
      date: "May 2026",
      status: "shipped",
      summary: "Role-based task management: teams create projects, add members, assign tasks and track progress.",
      points: [
        "REST API in Express with auth, user, project and task routes",
        "JWT sign-in with bcrypt-hashed passwords; ADMIN and MEMBER roles enforced per project",
        "Dashboard analytics: in-progress, completed and overdue tasks, work due in the next 48 hours, and completion per project"
      ],
      stack: ["Node.js", "Express", "MongoDB Atlas", "Mongoose", "JWT", "bcrypt", "React", "Vite"],
      repo: "https://github.com/MaheshThakur02/task_manager"
    },
    {
      id: "imnci-ai-assistant",
      title: "IMNCI AI Assistant",
      tags: ["ai"],
      date: "Feb 2025",
      status: "shipped",
      summary: "A voice-assisted helper for ANM field health workers. They speak or type a newborn's symptoms and get a structured IMNCI classification and treatment plan.",
      points: [
        "Speech-to-text input so workers can describe symptoms hands-free",
        "A language-model step that turns free-text symptoms into a structured IMNCI chart",
        "Streamlit interface built for quick use in the field"
      ],
      stack: ["Python", "Streamlit", "SpeechRecognition", "Whisper", "Transformers", "Google Generative AI"],
      repo: "https://github.com/MaheshThakur02/-IMNCI-AI-Assistant-for-ANM-Field-worker"
    },
    {
      id: "100-days-backend",
      title: "100 Days of Backend",
      tags: ["backend", "learning"],
      date: "Oct 2026",
      status: "in progress",
      summary: "A public 100-day plan to become a stronger backend engineer, built in the open.",
      points: [
        "Focus areas: TypeScript services, PostgreSQL, caching with Redis, containers with Docker and deployment on AWS",
        "Started October 2026; progress is logged in the repo"
      ],
      stack: ["TypeScript", "Node.js", "PostgreSQL", "Redis", "Docker", "AWS"],
      repo: "https://github.com/MaheshThakur02/100-days-backend"
    },
    {
      id: "etl-pipeline",
      title: "Data ETL Pipeline",
      tags: ["data", "backend"],
      date: "Jul 2025",
      status: "shipped",
      summary: "Extracts a messy CSV, cleans it and loads it into PostgreSQL.",
      points: [
        "Cleans the data and handles missing values with pandas",
        "Creates the table and loads rows through SQLAlchemy",
        "Validates the load with SQL queries"
      ],
      stack: ["Python", "pandas", "SQLAlchemy", "PostgreSQL"],
      repo: "https://github.com/MaheshThakur02/data-ETL_pipeline_python"
    },
    {
      id: "stress-predictor",
      title: "Stress Level Prediction",
      tags: ["ai", "ml"],
      date: "Jul 2025",
      status: "shipped",
      summary: "A Flask web app that predicts a stress level from a form of contributing factors.",
      points: [
        "Decision Tree classifier trained with scikit-learn",
        "Input validation with range checks, and an error page for bad input",
        "Server-rendered form and result pages"
      ],
      stack: ["Python", "Flask", "scikit-learn", "pandas", "NumPy"],
      repo: "https://github.com/MaheshThakur02/STRESS_LEVEL_PREDICTION"
    },
    {
      id: "flight-reservation",
      title: "Flight Reservation System",
      tags: ["systems", "hackathon"],
      date: "2025",
      status: "shipped",
      summary: "Built for a national-level hackathon in Bengaluru, where I was selected for the national round.",
      points: [
        "Multi-user flight booking written in C++",
        "File-based storage for flights, users and bookings",
        "A multi-user test program and a Makefile build"
      ],
      stack: ["C++", "Make"],
      repo: "https://github.com/MaheshThakur02/ibm-hack-flight-reservation-system"
    },
    {
      id: "staymate",
      title: "StayMate",
      tags: ["full-stack"],
      date: "Feb 2025",
      status: "in progress",
      summary: "A full-stack app for booking hotels and rooms.",
      points: [],
      stack: ["JavaScript"],
      repo: "https://github.com/MaheshThakur02/StayMate"
    },
    {
      id: "barbo",
      title: "BARBO",
      tags: ["startup"],
      date: "2024",
      status: "",
      summary: "A haircut scheduling app with extras like in-home grooming. Selected by the Babu Banarasi Das Entrepreneurship & Incubation Centre at the AI Startup Summit 2024.",
      points: [],
      stack: [],
      repo: "https://github.com/MaheshThakur02/BARBO"
    }
  ],

  experience: [
    {
      id: "vorldx",
      org: "VorldX Industries",
      location: "Lucknow · on-site",
      roles: [
        // TODO: add two or three things you've built in this role that you're allowed to share publicly.
        { title: "Software Engineer", type: "Full-time", dates: "Jun 2026 – present", points: [] },
        { title: "Software Engineer Intern", type: "Internship", dates: "Nov 2025 – May 2026", points: ["Automation work with n8n"] }
      ],
      points: [],
      skills: ["Automation", "n8n"]
    },
    {
      id: "scrs-chapter",
      org: "SCRS Students' Chapter, BBDU",
      location: "Lucknow · on-site",
      roles: [{ title: "Technical Head", type: "", dates: "Jan 2025 – Jun 2026" }],
      points: ["Led the chapter's technical work"],
      skills: ["Leadership", "Management"]
    },
    {
      id: "grastech",
      org: "GRAStech",
      location: "Lucknow · on-site",
      roles: [{ title: "Machine learning training", type: "Apprenticeship", dates: "Jul 2025" }],
      points: ["One month of hands-on machine learning training"],
      skills: ["NumPy", "pandas"]
    }
  ],

  education: [
    {
      school: "Babu Banarasi Das University",
      degree: "B.Tech, Computer Science & Engineering (AI)",
      dates: "Sep 2022 – Jul 2026",
      result: "First division, 71% overall"
    }
  ],

  achievements: [
    { date: "2025", text: "Selected for the national round of a national-level hackathon in Bengaluru", open: "flight-reservation" },
    { date: "2024", text: "BARBO selected by the BBD Entrepreneurship & Incubation Centre at the AI Startup Summit", open: "barbo" }
  ],

  community: [
    "Technical team, Utkarsh 2024 (BBDU's annual fest)",
    "NSS volunteer, discipline team: blood donation camps and awareness walkathons"
  ],

  skills: {
    backend: ["Node.js", "Express", "TypeScript", "REST APIs", "JWT auth", "PostgreSQL", "MongoDB", "SQLAlchemy"],
    ai_ml: ["Python", "LLM apps", "Speech-to-text", "scikit-learn", "pandas", "NumPy", "Flask", "Streamlit"],
    automation: ["n8n"],
    languages: ["Java", "Python", "JavaScript", "TypeScript", "C++"],
    learning_now: ["Redis", "Docker", "AWS", "Go"],
    frontend_when_needed: ["React", "Vite", "HTML", "CSS"]
  },

  archive: [
    { file: "simon-says.js", title: "Simon Says", summary: "Browser memory game in JavaScript.", live: "https://maheshthakur02.github.io/SimonGame/", repo: "https://github.com/MaheshThakur02/SimonGame" },
    { file: "kbc-lite.py", title: "KBC-Lite", summary: "KBC-style quiz game for the terminal.", repo: "https://github.com/MaheshThakur02/KBC-LITE" },
    { file: "pdf-merger.py", title: "PDF Merger", summary: "Merges PDF files with Python.", repo: "https://github.com/MaheshThakur02/PDF-MERGER" },
    { file: "spotify-clone.html", title: "Spotify frontend clone", summary: "Frontend practice project.", repo: "https://github.com/MaheshThakur02/spotify-frontend-clone" }
  ],

  /*
   * Scripted answers for the `ask` command. Each entry matches on keywords.
   * To use a live model later, replace answer() in app.js with a call to your own API.
   */
  qa: [
    {
      keys: ["now", "current", "currently", "job", "work", "working", "vorldx", "company", "doing"],
      a: "I'm a software engineer at VorldX Industries in Lucknow, full-time since June 2026 after a seven-month internship there. Outside work I'm on a 100-day backend sprint.",
      cmd: "open vorldx"
    },
    {
      keys: ["ai", "llm", "ml", "machine", "model", "genai", "generative", "agent", "agentic", "imnci"],
      a: "My main AI project is the IMNCI AI Assistant: health workers speak or type a newborn's symptoms, and a language model returns a structured IMNCI classification and treatment plan. I've also built a stress-level predictor with scikit-learn and done ML training at GRAStech.",
      cmd: "open imnci-ai-assistant"
    },
    {
      keys: ["backend", "api", "apis", "server", "database", "postgres", "postgresql", "node", "express", "mongodb"],
      a: "On the backend I've built a role-based task manager API (Express, MongoDB, JWT) and a pandas-to-PostgreSQL ETL pipeline. Right now I'm working through 100 days of backend: TypeScript, PostgreSQL, Redis, Docker and AWS.",
      cmd: "open task-manager"
    },
    {
      keys: ["hackathon", "competition", "award", "win", "won", "achievement", "achievements", "selected"],
      a: "I was selected for the national round of a national-level hackathon in Bengaluru, where I built a multi-user flight reservation system in C++. Before that, my app BARBO was selected at the AI Startup Summit 2024.",
      cmd: "open flight-reservation"
    },
    {
      keys: ["education", "degree", "college", "university", "btech", "grade", "grades", "percentage", "cgpa", "study", "graduate", "graduated"],
      a: "B.Tech in Computer Science & Engineering (AI) from Babu Banarasi Das University, 2022 to 2026. I graduated with first division, 71% overall.",
      cmd: "education"
    },
    {
      keys: ["skill", "skills", "stack", "tech", "language", "languages", "tools", "know", "python", "java", "typescript", "go"],
      a: "Backend: Node.js, Express, TypeScript, PostgreSQL, MongoDB. AI and ML: Python, LLM apps, scikit-learn, pandas. Automation: n8n. Learning now: Redis, Docker, AWS and Go.",
      cmd: "cat skills.json"
    },
    {
      keys: ["contact", "email", "reach", "hire", "talk", "available", "connect", "message"],
      a: "Email is the fastest way to reach me: mp6590648@gmail.com. I'm also on LinkedIn and GitHub.",
      cmd: "contact"
    },
    {
      keys: ["where", "location", "based", "city", "live", "lucknow"],
      a: "I'm based in Lucknow, India."
    },
    {
      keys: ["barbo", "startup", "haircut"],
      a: "BARBO is a haircut scheduling app with extras like in-home grooming. The BBD Entrepreneurship & Incubation Centre selected it at the AI Startup Summit 2024.",
      cmd: "open barbo"
    },
    {
      keys: ["who", "about", "yourself", "introduce", "mahesh"],
      a: "I'm Mahesh, a software engineer at VorldX in Lucknow. I work on backend systems and AI tools, and I graduated in 2026 with a B.Tech in CSE (AI).",
      cmd: "open README.md"
    }
  ]
};
