(() => {
"use strict";

const logoDimensions = {
  "assets/images/company-logos/google.png?v=262084257c21": [544, 184],
  "assets/images/company-logos/leetcode.svg": [24, 24],
  "assets/images/company-logos/codechef.svg": [24, 24],
  "assets/images/company-logos/github.svg": [24, 24]
};

const profiles = {
  techie: {
    navLabel: "Kushal as a Techie",
    eyebrow: "01 / Engineering journey",
    title: "From Jaipur CS fundamentals to cloud data platforms at Google.",
    summary: "From a Computer Science degree at SKIT Jaipur to backend & AI engineering in Japan at ViewSend ICT (METI Japan), and now data-governance & data-protection platforms at Google.",
    timeline: [
      {
        mark: "SKIT",
        name: "SKIT Jaipur",
        role: "B.Tech., Computer Science",
        tag: "2021 – 2025 · GPA 7.7/10 · Jaipur, India",
        details: [
          "Built core computer science fundamentals across DSA, operating systems, DBMS, networking, and distributed systems.",
          "Co-founded Dynamic Club (150+ members) and led a 6-member Smart India Hackathon team to 2nd place."
        ]
      },
      {
        mark: "ICT",
        name: "ViewSend ICT (METI Japan)",
        role: "SDE Intern",
        tag: "Oct 2025 – Dec 2025 · Japan · Java · Spring Boot · FastAPI",
        details: [
          "Diagnosed and resolved N+1 query bottlenecks in Java/Spring Boot services via Hibernate fetch-graph tuning and indexing — cutting API latency from 850 ms to 120 ms.",
          "Built a Python/FastAPI ticket-classification service (~85% accuracy on a 500-ticket benchmark) integrated via REST.",
          "Hardened release reliability with JUnit 5, Mockito & Testcontainers tests, Docker containerization, and an NGINX SSL reverse proxy on Linux."
        ]
      },
      {
        mark: "G",
        logo: "assets/images/company-logos/google.png?v=262084257c21",
        logoClass: "journey-logo--wide",
        name: "Google · Data Platforms",
        role: "Software Application Dev Apprentice",
        tag: "Mar 2026 – Present · Python · FastAPI · Vertex AI · Terraform · Vue.js",
        details: [
          "Built a data-governance service (Cloud Run, Vertex AI, BigQuery) auditing policy gaps and generating design docs & Terraform packages — 105 resources imported, 0 destroyed, zero drift across 200+ tables.",
          "Built a Snowflake & Databricks data-protection service (FastAPI, Vue.js, Firestore) combining native classification, Google SDP, and Gemini proposals applied as reviewable SQL with one-click undo."
        ]
      },
      {
        mark: "G",
        logo: "assets/images/company-logos/google.png?v=262084257c21",
        logoClass: "journey-logo--wide",
        name: "Google · Scale & Security",
        role: "Performance, Queues & Hardening",
        tag: "Firestore Queue · Keyless WIF CI/CD · 340 Tests · IAP & Model Armor",
        details: [
          "Rebuilt hot paths with per-request sessions, keyed connection pooling, parallel table processing & batched writes — apply 60 s → 15 s, Terraform render 16.8 s → 3.2 s (7.5k rules), ingestion 7 min → 15 s.",
          "Built a crash-resilient Firestore job queue (leases, heartbeats, transactional claims) and keyless GitHub Actions CI/CD via WIF with 340 automated tests.",
          "Fixed HCL/SQL injection, path-traversal, and XSS issues; added IAP sign-in middleware & Model Armor screening, and demoed to senior leadership."
        ]
      }
    ]
  },
  competitor: {
    navLabel: "Kushal as a Competitor",
    eyebrow: "02 / Competitive programming & problem solving",
    title: "Fast under pressure, correct under scrutiny.",
    summary: "Years of timed contests — LeetCode Knight (1900+, top 5% globally), 700+ DSA problems solved, CodeChef 3★, and a 36-hour hackathon podium — because nothing sharpens systems thinking like a ticking clock.",
    timeline: [
      {
        mark: "LC",
        logo: "assets/images/company-logos/leetcode.svg",
        logoClass: "journey-logo--mark",
        name: "LeetCode",
        role: "Knight · 1900+ Peak Rating",
        tag: "Top 5% globally · 700+ problems solved",
        details: [
          "Consistent contest performer across graphs, dynamic programming, trees, segment trees, and greedy algorithms.",
          "Solved 700+ data structures and algorithms problems."
        ],
        link: "https://leetcode.com/u/Kushal25Gupta/",
        linkLabel: "See the LeetCode profile ↗"
      },
      {
        mark: "SIH",
        name: "Smart India Hackathon",
        role: "Team Lead · 2nd Place (College Round)",
        tag: "6-member team · 36-hour sprint",
        details: [
          "Led a 6-member engineering team from problem framing to a working prototype shipped in 36 hours."
        ]
      },
      {
        mark: "CC",
        logo: "assets/images/company-logos/codechef.svg",
        logoClass: "journey-logo--mark",
        name: "CodeChef",
        role: "3★ Competitive Programmer",
        tag: "Timed contests · Algorithmic speed",
        details: [
          "Active competitive programmer sharpened across rated CodeChef Starters and long-form algorithmic rounds."
        ],
        link: "https://www.codechef.com/users/kushal25gupta",
        linkLabel: "See the CodeChef profile ↗"
      },
      {
        mark: "DC",
        name: "Dynamic Club · SKIT Jaipur",
        role: "Co-founder & Problem Setter",
        tag: "150+ members · Contests & workshops",
        details: [
          "Organized competitive programming contests, workshops, and technical events for 150+ students."
        ]
      }
    ]
  },
  builder: {
    navLabel: "Kushal as a Builder",
    eyebrow: "03 / Featured projects · Resume & GitHub",
    title: "Own the pipeline end to end, then make it measurable.",
    summary: "Six full-stack, cloud, AI, and cryptography builds — pairing resume flagships with open-source repositories from @Kushal25Gupta.",
    timeline: [
      {
        mark: "RD",
        name: "RivetDeploy",
        role: "Self-Hosted CI/CD Platform",
        tag: "AWS (EC2, S3) · Terraform · React 19/TS · Spring Boot 3 · Redis · Docker",
        details: [
          "Architected a self-hosted CI/CD platform with GitHub OAuth2/Webhooks running isolated Docker builds via a Redis FIFO job queue and live WebSocket logs.",
          "Provisioned AWS EC2 & S3 via Terraform behind an NGINX SSL proxy with versioned S3 artifacts and PostgreSQL active pointers for zero-rebuild instant rollbacks."
        ],
        link: "https://github.com/Kushal25Gupta/RivetDeploy",
        linkLabel: "View on GitHub ↗"
      },
      {
        mark: "NB",
        name: "NextGen Book Market",
        role: "Microservices & Semantic Search",
        tag: "Python/FastAPI · Angular/TS · Spring Boot 3 · PostgreSQL · Docker",
        details: [
          "Built a containerized microservices marketplace with Angular/TS UI, JWT-secured Spring Boot 3 REST APIs, and NGINX Docker deployment load-tested at 100 req/s.",
          "Delivered an isolated Python/FastAPI semantic-search service using MiniLM embeddings & cosine similarity — 180 ms median and 240 ms p95 over 1,000 queries."
        ],
        link: "https://github.com/Kushal25Gupta/nextgen-book-market",
        linkLabel: "View on GitHub ↗"
      },
      {
        mark: "KR",
        name: "Kronos",
        role: "Local-First Voice Recall Copilot",
        tag: "TypeScript · ONNX (Whisper + MiniLM) · AudioWorklet · RRF",
        details: [
          "In-browser contract negotiation copilot running zero-egress after load: 16 kHz AudioWorklet + int8 Whisper ASR + all-MiniLM-L6-v2 embeddings via transformers.js.",
          "Multi-query legal expansion, bidirectional cross-references, and stance tagging lift adversarial carve-out Recall@1 by +26.7 pts (43 ms text-to-clause p50)."
        ],
        link: "https://github.com/Kushal25Gupta/Kronos",
        linkLabel: "View on GitHub ↗"
      },
      {
        mark: "OR",
        name: "Orihime",
        role: "Agentic 4K HDR Post-Production Engine",
        tag: "Python · Gemini 1.5 Pro · MCP · ClickHouse · Grafana · FFmpeg/CUDA",
        details: [
          "Autonomous video QC and reconstruction orchestrator connecting Gemini 1.5 Pro to ClickHouse & Grafana telemetry over the Model Context Protocol (MCP).",
          "Synthesizes FFmpeg zscale (8-bit → 12-bit HDR) and 3D LUT filter graphs on CUDA NVDEC/NVENC, pairing Imagen 3 dead-frame healing with minterpolate."
        ],
        link: "https://github.com/Kushal25Gupta/Orihime",
        linkLabel: "View on GitHub ↗"
      },
      {
        mark: "VGL",
        name: "Vigil",
        role: "Zero-Knowledge Inheritance Protocol",
        tag: "TypeScript · Next.js · Compact ZK Contracts · Midnight.js · Docker",
        details: [
          "Privacy-preserving Dead Man's Switch on the Midnight blockchain keeping vault balances, heir commitments, and countdown intervals shielded on-chain.",
          "Generates client-side zero-knowledge ownership and claim proofs through Midnight.js with Lace Wallet integration and a Dockerized Next.js dashboard."
        ],
        link: "https://github.com/Kushal25Gupta/Vigil",
        linkLabel: "View on GitHub ↗"
      },
      {
        mark: "LG",
        name: "LogGen Pro",
        role: "FMCSA Hours-of-Service Log Generator",
        tag: "Django REST Framework · React · Vite · Leaflet/Mapbox · SVG",
        details: [
          "Full-stack compliance platform automating 70h/8d cycles, 11h driving limits, 14h duty windows, mandatory 30-min breaks, 10h resets, and 1,000-mile fuel stops.",
          "Renders interactive multi-day routes and exportable FMCSA SVG/PNG daily log sheets — deployed live on Vercel."
        ],
        link: "https://loggen-pro.vercel.app",
        linkLabel: "Open live app ↗"
      }
    ]
  },
  mentor: {
    navLabel: "Kushal as a Mentor",
    eyebrow: "04 / Community, leadership & mentoring",
    title: "Leave the room sharper than you found it.",
    summary: "Co-founding a college developer community, leading hackathon teams, presenting architecture to senior leadership, and building open interactive visualizers.",
    timeline: [
      {
        mark: "DC",
        name: "Dynamic Club · SKIT Jaipur",
        role: "Co-founder",
        tag: "150+ members · Contests · Workshops · Tech Events",
        details: [
          "Co-founded Dynamic Club at SKIT Jaipur to build a hands-on engineering culture on campus.",
          "Organized coding contests, technical workshops, and community tech events for 150+ members."
        ]
      },
      {
        mark: "G",
        logo: "assets/images/company-logos/google.png?v=262084257c21",
        logoClass: "journey-logo--wide",
        name: "Google",
        role: "Senior Leadership Platform Demo",
        tag: "Data Governance & Protection · Architecture & Security",
        details: [
          "Demoed the end-to-end BigQuery, Snowflake, and Databricks governance & protection platform to senior leadership, covering zero-drift Terraform adoption and security hardening."
        ]
      },
      {
        mark: "SIH",
        name: "Smart India Hackathon",
        role: "Team Lead · 6-Member Team",
        tag: "2nd Place (College Round) · 36 hours",
        details: [
          "Coordinated architecture, task ownership, and live demo delivery across a 6-member team to ship a working prototype in 36 hours."
        ]
      },
      {
        mark: "AI",
        name: "Open Learning Explorations",
        role: "Interactive LLM Visualizers",
        tag: "18 Transformer Lessons · 14 Inference Lessons",
        details: [
          "Interactive, code-linked visualizers walking through transformer architectures and production LLM inference serving concepts."
        ],
        link: "llm-visualizer/index.html",
        linkLabel: "Explore LLM Visualizers →"
      }
    ]
  }
};

const tabs = Array.from(document.querySelectorAll("[data-profile]"));
const eyebrow = document.querySelector("#profile-eyebrow");
const title = document.querySelector("#profile-title");
const summary = document.querySelector("#profile-summary");
const timeline = document.querySelector("#profile-timeline");
const profilePanel = document.querySelector("#profile-panel");

function makeJourneyCard(item, index) {
  const card = document.createElement("article");
  card.className = "journey-card";

  const top = document.createElement("div");
  top.className = "journey-card-top";
  const brand = document.createElement("div");
  brand.className = "journey-brand";

  if (item.logo) {
    const logo = document.createElement("img");
    logo.className = `journey-logo ${item.logoClass || ""}`.trim();
    logo.src = item.logo;
    logo.alt = `${item.name} logo`;
    logo.loading = "lazy";
    logo.decoding = "async";
    logo.fetchPriority = "low";
    const [logoWidth, logoHeight] = logoDimensions[item.logo] || [160, 80];
    logo.width = logoWidth;
    logo.height = logoHeight;
    brand.append(logo);
  } else {
    const mark = document.createElement("span");
    mark.className = "journey-mark";
    mark.textContent = item.mark;
    brand.append(mark);
  }

  const number = document.createElement("span");
  number.className = "journey-number";
  number.textContent = String(index + 1).padStart(2, "0");
  top.append(brand, number);

  const name = document.createElement("p");
  name.className = "journey-name";
  name.textContent = item.name;
  const heading = document.createElement("h4");
  heading.textContent = item.role;
  const tag = document.createElement("p");
  tag.className = "journey-tag";
  tag.textContent = item.tag;

  const list = document.createElement("ul");
  item.details.forEach((detail) => {
    const point = document.createElement("li");
    point.textContent = detail;
    list.append(point);
  });

  card.append(top, name, heading, tag, list);

  if (item.link) {
    const link = document.createElement("a");
    link.href = item.link;
    if (/^https?:\/\//i.test(item.link)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    link.textContent = item.linkLabel;
    card.append(link);
  }

  return card;
}

function selectProfile(key, shouldFocus = false) {
  const profile = profiles[key];
  if (!profile) return;

  eyebrow.textContent = profile.eyebrow;
  title.textContent = profile.title;
  summary.textContent = profile.summary;
  timeline.replaceChildren(...profile.timeline.map(makeJourneyCard));
  timeline.setAttribute("aria-label", `${profile.navLabel} journey`);
  profilePanel?.setAttribute("aria-labelledby", `profile-tab-${key}`);

  tabs.forEach((tab) => {
    const active = tab.dataset.profile === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && shouldFocus) tab.focus();
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectProfile(tab.dataset.profile));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();

    let nextIndex = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    selectProfile(tabs[nextIndex].dataset.profile, true);
  });
});

const featuredVideos = {
  rivet: {
    thumb: "assets/images/projects/rivetdeploy.png",
    href: "https://github.com/Kushal25Gupta/RivetDeploy",
    label: "RivetDeploy",
    caption: "Self-hosted CI/CD platform with React 19/TS, Spring Boot 3, Redis, Docker & AWS Terraform.",
    actionHref: "https://rivetdeploy.yagami.tech/dashboard",
    actionLabel: "Open the live dashboard"
  },
  bookmarket: {
    thumb: "assets/images/projects/nextgen-book-market.png",
    href: "https://github.com/Kushal25Gupta/nextgen-book-market",
    label: "NextGen Book Market",
    caption: "Containerized Spring Boot + Angular marketplace with FastAPI MiniLM search at 240 ms p95.",
    actionHref: "https://github.com/Kushal25Gupta/nextgen-book-market",
    actionLabel: "Inspect the repository"
  },
  kronos: {
    thumb: "assets/images/projects/kronos.png",
    href: "https://github.com/Kushal25Gupta/Kronos",
    label: "Kronos",
    caption: "Zero-egress in-browser negotiation recall copilot using int8 Whisper + MiniLM ONNX & RRF.",
    actionHref: "https://github.com/Kushal25Gupta/Kronos",
    actionLabel: "Inspect the repository"
  },
  orihime: {
    thumb: "assets/images/projects/orihime.png",
    href: "https://github.com/Kushal25Gupta/Orihime",
    label: "Orihime",
    caption: "Gemini 1.5 Pro + MCP autonomous 4K 12-bit HDR post-production engine with ClickHouse & CUDA.",
    actionHref: "https://github.com/Kushal25Gupta/Orihime",
    actionLabel: "Inspect the repository"
  },
  vigil: {
    thumb: "assets/images/projects/vigil.png",
    href: "https://github.com/Kushal25Gupta/Vigil",
    label: "Vigil",
    caption: "Zero-knowledge Dead Man's Switch inheritance vaults on Midnight with Compact & Next.js.",
    actionHref: "https://github.com/Kushal25Gupta/Vigil",
    actionLabel: "Inspect the repository"
  },
  loggen: {
    thumb: "assets/images/projects/loggen-pro.png",
    href: "https://github.com/Kushal25Gupta/loggen-pro",
    label: "LogGen Pro",
    caption: "FMCSA Hours-of-Service compliance engine with Django REST, React, Leaflet & SVG log exports.",
    actionHref: "https://loggen-pro.vercel.app",
    actionLabel: "Open the live app"
  }
};

const videoTabs = Array.from(document.querySelectorAll("[data-video-choice]"));
const videoPanel = document.querySelector("#featured-video-panel");
const videoFrame = document.querySelector("#featured-video");
const videoThumbnail = document.querySelector("#featured-video-thumbnail");
const videoPreviewLevel = document.querySelector("#video-preview-level");
const videoLevelLabel = document.querySelector("#video-level-label");
const videoCaptionText = document.querySelector("#video-caption-text");
const videoCaptionAction = document.querySelector("#video-caption-action");
const videoBrowser = document.querySelector(".video-browser");
const videoCarouselProgress = document.querySelector(".video-carousel-progress");
const visualizerLessonTrack = document.querySelector(".visualizer-preview__track");
const visualizerLessonList = document.querySelector("[data-visualizer-lesson-list]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const heroCarousel = document.querySelector("#hero-portrait-carousel");
const heroSlides = Array.from(document.querySelectorAll("[data-hero-slide]"));
const HERO_CAROUSEL_DURATION = 5000;
const VIDEO_CAROUSEL_DURATION = 5000;
let heroCarouselTimer = 0;
let heroCarouselIndex = 0;
let heroCarouselVisible = false;
let videoCarouselTimer = 0;
let videoCarouselStartedAt = 0;
let videoCarouselRemaining = VIDEO_CAROUSEL_DURATION;
let videoCarouselVisible = false;
let videoCarouselInteractionPaused = false;

function selectHeroSlide(index) {
  if (!heroCarousel || !heroSlides.length) return;
  heroCarouselIndex = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, slideIndex) => {
    const active = slideIndex === heroCarouselIndex;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", String(!active));
  });
  const activeSlide = heroSlides[heroCarouselIndex];
  heroCarousel.style.setProperty("--hero-image", `url("${activeSlide.currentSrc || activeSlide.src}")`);
  if (!reducedMotion.matches) {
    heroCarousel.classList.remove("hero-carousel--running");
    void heroCarousel.offsetWidth;
    heroCarousel.classList.add("hero-carousel--running");
  }
}

function heroCarouselCanRun() {
  return Boolean(
    heroCarousel
    && heroSlides.length > 1
    && heroCarouselVisible
    && !reducedMotion.matches
    && document.visibilityState === "visible"
  );
}

function stopHeroCarousel() {
  window.clearInterval(heroCarouselTimer);
  heroCarouselTimer = 0;
  heroCarousel?.classList.remove("hero-carousel--running");
}

function startHeroCarousel() {
  if (!heroCarouselCanRun() || heroCarouselTimer) return;
  selectHeroSlide(heroCarouselIndex);
  heroCarouselTimer = window.setInterval(() => {
    selectHeroSlide(heroCarouselIndex + 1);
  }, HERO_CAROUSEL_DURATION);
}

function selectFeaturedVideo(key, shouldFocus = false) {
  const video = featuredVideos[key];
  const activeTab = videoTabs.find((tab) => tab.dataset.videoChoice === key);
  if (!video || !activeTab || !videoPanel || !videoFrame || !videoThumbnail || !videoPreviewLevel || !videoLevelLabel || !videoCaptionText || !videoCaptionAction) return;

  const videoTitle = `${video.label}: ${video.caption}`;
  videoFrame.href = video.href;
  videoFrame.setAttribute("aria-label", `Open ${videoTitle} on GitHub`);
  videoThumbnail.dataset.fallbackStage = "primary";
  videoThumbnail.src = video.thumb;
  videoThumbnail.alt = videoTitle;
  videoPreviewLevel.textContent = video.label;
  videoLevelLabel.textContent = video.label;
  videoCaptionText.textContent = video.caption;
  videoPanel.setAttribute("aria-labelledby", activeTab.id);

  if (video.actionHref) {
    videoCaptionAction.href = video.actionHref;
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    videoCaptionAction.replaceChildren(document.createTextNode(`${video.actionLabel} `), arrow);
    videoCaptionAction.hidden = false;
  } else {
    videoCaptionAction.hidden = true;
  }

  videoTabs.forEach((tab) => {
    const active = tab === activeTab;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  if (shouldFocus) activeTab.focus();
}

function videoCarouselCanRun() {
  return Boolean(
    videoBrowser
    && videoTabs.length > 1
    && videoCarouselVisible
    && !videoCarouselInteractionPaused
    && !reducedMotion.matches
    && document.visibilityState === "visible"
  );
}

function pauseVideoCarousel() {
  if (videoCarouselTimer) {
    window.clearTimeout(videoCarouselTimer);
    videoCarouselTimer = 0;
    videoCarouselRemaining = Math.max(
      0,
      videoCarouselRemaining - (performance.now() - videoCarouselStartedAt)
    );
  }
  videoBrowser?.classList.add("video-carousel--paused");
}

function resumeVideoCarousel() {
  if (!videoCarouselCanRun() || videoCarouselTimer) return;
  videoBrowser?.classList.remove("video-carousel--paused");
  videoCarouselStartedAt = performance.now();
  videoCarouselTimer = window.setTimeout(advanceVideoCarousel, videoCarouselRemaining);
}

function restartVideoCarousel() {
  window.clearTimeout(videoCarouselTimer);
  videoCarouselTimer = 0;
  videoCarouselRemaining = VIDEO_CAROUSEL_DURATION;

  if (videoBrowser && videoCarouselProgress && !reducedMotion.matches) {
    videoBrowser.classList.remove("video-carousel--running");
    void videoCarouselProgress.offsetWidth;
    videoBrowser.classList.add("video-carousel--running");
    videoBrowser.classList.toggle("video-carousel--paused", !videoCarouselCanRun());
  }

  resumeVideoCarousel();
}

function advanceVideoCarousel() {
  videoCarouselTimer = 0;
  const activeIndex = videoTabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  const nextTab = videoTabs[(activeIndex + 1) % videoTabs.length];
  if (!nextTab) return;
  selectFeaturedVideo(nextTab.dataset.videoChoice);
  restartVideoCarousel();
}

videoThumbnail?.addEventListener("error", () => {
  if (videoThumbnail.dataset.fallbackStage !== "local") {
    videoThumbnail.dataset.fallbackStage = "local";
    videoThumbnail.src = "assets/images/social/kushal-gupta-og.png";
  }
});

videoTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    selectFeaturedVideo(tab.dataset.videoChoice);
    restartVideoCarousel();
  });
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % videoTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + videoTabs.length) % videoTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = videoTabs.length - 1;
    selectFeaturedVideo(videoTabs[nextIndex].dataset.videoChoice, true);
    restartVideoCarousel();
  });
});

videoBrowser?.addEventListener("pointerenter", () => {
  videoCarouselInteractionPaused = true;
  pauseVideoCarousel();
});

videoBrowser?.addEventListener("pointerleave", () => {
  videoCarouselInteractionPaused = false;
  resumeVideoCarousel();
});

videoBrowser?.addEventListener("focusin", () => {
  videoCarouselInteractionPaused = true;
  pauseVideoCarousel();
});

videoBrowser?.addEventListener("focusout", () => {
  window.setTimeout(() => {
    videoCarouselInteractionPaused = Boolean(videoBrowser.contains(document.activeElement));
    if (!videoCarouselInteractionPaused) resumeVideoCarousel();
  });
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    startHeroCarousel();
    resumeVideoCarousel();
  } else {
    stopHeroCarousel();
    pauseVideoCarousel();
  }
});

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    stopHeroCarousel();
    pauseVideoCarousel();
    videoBrowser?.classList.remove("video-carousel--running");
  } else {
    startHeroCarousel();
    restartVideoCarousel();
  }
});

if (heroCarousel && "IntersectionObserver" in window) {
  const heroCarouselObserver = new IntersectionObserver(([entry]) => {
    heroCarouselVisible = entry.isIntersecting;
    if (heroCarouselVisible) {
      startHeroCarousel();
    } else {
      stopHeroCarousel();
    }
  }, { threshold: 0.2 });
  heroCarouselObserver.observe(heroCarousel);
} else {
  heroCarouselVisible = true;
}

if (videoBrowser && "IntersectionObserver" in window) {
  const videoCarouselObserver = new IntersectionObserver(([entry]) => {
    videoCarouselVisible = entry.isIntersecting;
    if (videoCarouselVisible) {
      resumeVideoCarousel();
    } else {
      pauseVideoCarousel();
    }
  }, { threshold: 0.35 });
  videoCarouselObserver.observe(videoBrowser);
} else {
  videoCarouselVisible = true;
}

if (visualizerLessonTrack && visualizerLessonList) {
  const repeatedLessons = visualizerLessonList.cloneNode(true);
  repeatedLessons.removeAttribute("data-visualizer-lesson-list");
  repeatedLessons.setAttribute("aria-hidden", "true");
  visualizerLessonTrack.append(repeatedLessons);
  visualizerLessonTrack.classList.add("is-looping");
}

selectProfile("techie");
selectFeaturedVideo("rivet");
startHeroCarousel();
restartVideoCarousel();

const footerCopyBtn = document.querySelector("#footer-copy-email");
footerCopyBtn?.addEventListener("click", async () => {
  const email = footerCopyBtn.dataset.email || "kushal2510gupta@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    footerCopyBtn.textContent = "Copied ✓";
    footerCopyBtn.classList.add("is-copied");
    window.setTimeout(() => {
      footerCopyBtn.textContent = "Copy email";
      footerCopyBtn.classList.remove("is-copied");
    }, 2000);
  } catch {
    window.prompt("Copy email:", email);
  }
});
})();
