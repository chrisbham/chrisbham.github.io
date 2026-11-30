"use strict";

const $ = (selector) => document.querySelector(selector);

/* =========================================
   Configuration
========================================= */

// Diagram colours (kept as-is; swap for the site palette if you want them to match)
const COLORS = {
  desk: "#2E6F65",
  accent: "#D97706",
};

/* =========================================
   1. Goal chips → layout recommendation
========================================= */

const GOALS = {
  "Spark New Friendships": {
    layout: "Small-Group Clusters",
    choice: "Hybrid: you set groups, students pick a role or seat within them",
    research: "Seating near non-friends is linked to far more new friendships over a semester (Faur & Laursen, 2022).",
  },
  "Run Whole-Class Discussions": {
    layout: "Full Circle / Fishbowl",
    choice: "Teacher-assigned positions, student choice of speaking order",
    research: "Layouts that let everyone see each other support the peer talk that Vygotsky's social constructivism relies on (Vygotsky, 1978).",
  },
  "Reduce Off-Task Chatter": {
    layout: "Traditional Rows or U-Shape",
    choice: "More structure: teacher-assigned with a student preference survey",
    research: "Nearby peers' engagement shapes your own, so mix focused and easily distracted students (Gremmen et al., 2018).",
  },
  "Support Independent Focus": {
    layout: "Flexible Learning Zones",
    choice: "Hybrid: students choose from a few pre-approved zones",
    research: "Unguided choice can sort students by achievement, so offer set options rather than open choice (Gremmen et al., 2017).",
  },
};

function renderGoal(goal) {
  const { layout, choice, research } = GOALS[goal];
  $("#result").innerHTML = `
    <dl>
      <dt>Layout</dt><dd>${layout}</dd>
      <dt>Choice level</dt><dd>${choice}</dd>
    </dl>
    <div class="note"><b>Research takeaway:</b> ${research}</div>`;
}

function setupGoalChips() {
  const chips = $("#chips");
  $("#result").setAttribute("aria-live", "polite");

  Object.keys(GOALS).forEach((goal) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = goal;
    chip.setAttribute("aria-pressed", "false");
    chips.appendChild(chip);
  });

  chips.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;

    chips.querySelectorAll(".chip").forEach((c) => {
      c.setAttribute("aria-pressed", String(c === chip));
    });
    renderGoal(chip.textContent);
  });
}

/* =========================================
   2. Floor-plan diagrams (SVG strings)
========================================= */

const desk = (x, y, w = 22, h = 16) =>
  `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="${COLORS.desk}" opacity=".85"/>`;

const dashedZone = (x, y) =>
  `<rect x="${x}" y="${y}" width="90" height="60" rx="8" fill="none" stroke="${COLORS.accent}" stroke-dasharray="5 4"/>`;

const FRONT_BOARD = `<rect x="110" y="8" width="100" height="10" rx="3" fill="${COLORS.accent}"/>`;

function drawRows() {
  let svg = "";
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      svg += desk(60 + col * 50, 45 + row * 32);
    }
  }
  return svg;
}

function drawClusters() {
  const centers = [[85, 55], [235, 55], [85, 125], [235, 125]];
  const offsets = [[-20.8, -14], [20.8, -14], [-20.8, 14], [20.8, 14]];
  let svg = "";
  centers.forEach(([cx, cy]) => {
    offsets.forEach(([dx, dy]) => {
      svg += desk(cx + dx, cy + dy, 24, 16);
    });
  });
  return svg;
}

function drawUShape() {
  let svg = "";
  for (let i = 0; i < 6; i++) svg += desk(70, 45 + i * 20, 16, 16);   // left side
  for (let i = 0; i < 6; i++) svg += desk(250, 45 + i * 20, 16, 16);  // right side
  for (let i = 1; i < 5; i++) svg += desk(70 + i * 36, 155, 22, 16);  // bottom
  return svg;
}

function drawCircle() {
  const count = 14;
  let svg = "";
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    svg += desk(160 + Math.cos(angle) * 62, 95 + Math.sin(angle) * 52, 18, 14);
  }
  svg += `<circle cx="160" cy="95" r="14" fill="none" stroke="${COLORS.accent}" stroke-width="2" stroke-dasharray="4 3"/>`;
  return svg;
}

function drawZones() {
  return (
    dashedZone(30, 35) + dashedZone(200, 35) + dashedZone(30, 110) +
    // quiet work
    desk(50, 60) + desk(75, 60) + desk(100, 60) +
    // collaboration
    desk(225, 65) + desk(255, 65) + desk(240, 85) +
    // independent desks
    desk(50, 135) + desk(100, 150) +
    // teacher table
    `<circle cx="235" cy="145" r="22" fill="${COLORS.desk}" opacity=".85"/>`
  );
}

/* =========================================
   3. Layout cards
========================================= */

const LAYOUTS = [
  {
    name: "Traditional Rows",
    draw: drawRows,
    bestFor: "Direct instruction, tests, quiet individual work",
    watchOut: "Little peer interaction; back-row avoidance and fixed neighbors",
    fit: "Upper elementary–high school; lectures, assessments",
    research: "Seat choice in rows can sort students by confidence (Wasendorf et al., 2023).",
  },
  {
    name: "Small-Group Clusters",
    draw: drawClusters,
    bestFor: "Collaboration, projects, peer tutoring, building friendships",
    watchOut: "Noise; some students face away from the board",
    fit: "K–12; group tasks, labs, stations",
    research: "Nearby peers shape engagement and new friendships (Gremmen et al., 2018; Faur & Laursen, 2022).",
  },
  {
    name: "U-Shape / Horseshoe",
    draw: drawUShape,
    bestFor: "Mixed lecture and discussion; sightlines to the teacher and each other",
    watchOut: "Takes space; students at the ends can feel distant",
    fit: "Grades 3–12; seminars, demonstrations, Q&A",
    research: "Mutual visibility invites student talk, a core social constructivist condition (Vygotsky, 1978).",
  },
  {
    name: "Full Circle / Fishbowl",
    draw: drawCircle,
    bestFor: "Whole-class discussion, community circles, Socratic seminar",
    watchOut: "Hard for writing; quieter students may feel exposed",
    fit: "K–12; morning meetings, debates",
    research: "Everyone is equally near everyone, which reduces back-row effects (Wasendorf et al., 2023).",
  },
  {
    name: "Flexible Learning Zones",
    draw: drawZones,
    bestFor: "Mixed tasks: focus, collaboration, and teacher-led groups at once",
    watchOut: "Needs routines; can become unstructured without set options",
    fit: "K–12 with established routines; choice-based work",
    research: "Structured options limit achievement-based clustering (Gremmen et al., 2017).",
  },
];

function layoutCard({ name, draw, bestFor, watchOut, fit, research }) {
  return `
    <article class="card layout">
      <svg viewBox="0 0 320 190" role="img" aria-label="Top-down floor plan: ${name}">
        ${FRONT_BOARD}${draw()}
      </svg>
      <h3>${name}</h3>
      <dl>
        <dt>Best used for</dt><dd>${bestFor}</dd>
        <dt>Watch out for</dt><dd>${watchOut}</dd>
        <dt>Ideal grade/activity fit</dt><dd>${fit}</dd>
      </dl>
      <p class="badge-row"><span class="badge">Research Connection</span></p>
      <p>${research}</p>
    </article>`;
}

function renderLayouts() {
  $("#layouts").innerHTML = LAYOUTS.map(layoutCard).join("");
}

/* =========================================
   4. Toolkit (copyable text tools)
========================================= */

const TOOLS = [
  {
    title: "Tool 1: 5-Question Student Seating Preference Survey",
    text: `Seating Preference Survey (Private: only I will see your answers)
1. Where do you focus best? (front / middle / back / near a window / near the door / no preference)
2. Name two classmates you work well with, and one you'd like to get to know better.
3. What helps you do your best work? (quiet / some talking / music-free / movement / a clear view of the board)
4. Is there anything about sound, light, space, or visibility that makes class harder for you? (optional)
5. Is there anything else I should know when I plan our seats?`,
  },
  {
    title: "Tool 2: The 60-Second Room Reset Routine",
    text: `60-Second Room Reset
Before: Post the target layout (row / cluster / circle) on the board and assign a desk "captain" per group.
0:00 Announce the layout and start a visible 60-second timer.
0:10 Students stand, push in chairs, and clear desk tops.
0:15 Captains point to their new spots; students move desks to the floor-tape markers or the diagram.
0:45 Check for clear walkways and that everyone can see the board or each other.
0:55 Students sit and give a thumbs-up when ready.
1:00 Begin. Celebrate the time and note one thing to improve.
Practice it three times in the first two weeks, then use it as a regular routine.`,
  },
  {
    title: "Tool 3: Seating Plan Reflection Checklist",
    text: `Before You Finalize the Seating Chart
[ ] Does every student sit near at least one peer they work well with?
[ ] Is any student sitting near no one they know, and have I planned a bridge for them?
[ ] Have I mixed engagement levels rather than clustering similar students?
[ ] Do sensory, vision, hearing, and mobility needs have a quiet, non-stigmatizing solution?
[ ] Is the front row rotated or opt-in, rather than a "behavior seat"?
[ ] Did I use student survey responses where I could?
[ ] Does the layout match today's learning task?
[ ] Do I have a date to review and rotate seats?`,
  },
];

function toolCard({ title, text }, index) {
  return `
    <article class="card tool-card">
      <h3>${title}</h3>
      <pre id="tool-text-${index}">${text}</pre>
      <button type="button" class="btn" data-tool="${index}">Copy Text</button>
      <span class="copied" role="status"></span>
    </article>`;
}

function selectText(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  const selection = getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

async function copyTool(button) {
  const textEl = $(`#tool-text-${button.dataset.tool}`);
  const message = button.nextElementSibling;

  try {
    await navigator.clipboard.writeText(textEl.textContent);
    message.textContent = "Copied";
  } catch {
    selectText(textEl);
    message.textContent = "Text selected. Press Ctrl/Cmd+C to copy.";
  }

  setTimeout(() => { message.textContent = ""; }, 3000);
}

function renderTools() {
  const container = $("#tools");
  container.innerHTML = TOOLS.map(toolCard).join("");

  container.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-tool]");
    if (button) copyTool(button);
  });
}

/* =========================================
   5. Hash-based view routing
========================================= */

function showView({ moveFocus = false } = {}) {
  const hash = location.hash.slice(1) || "home";
  const target = document.getElementById(hash);
  const id = target && target.classList.contains("view") ? hash : "home";
  const view = document.getElementById(id);

  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("on", v === view);
  });

  document.querySelectorAll("nav a").forEach((link) => {
    if (link.getAttribute("href") === `#${id}`) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  window.scrollTo(0, 0);

  // Let keyboard and screen-reader users land on the new view's heading
  if (moveFocus) {
    const heading = view.querySelector("h1, h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }
}

/* =========================================
   Init
========================================= */

setupGoalChips();
renderLayouts();
renderTools();
addEventListener("hashchange", () => showView({ moveFocus: true }));
showView();
