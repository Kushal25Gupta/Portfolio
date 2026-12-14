(() => {
"use strict";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(window.location.search);
const forceReplay = params.get("replay") === "1";
const requestedStage = params.get("stage");
const fastCachedInferenceEnabled = false;

function hasSeenInference() {
  try {
    return window.localStorage.getItem("kushalgpt-seen") === "1";
  } catch {
    return false;
  }
}

function rememberInference() {
  try {
    window.localStorage.setItem("kushalgpt-seen", "1");
  } catch {
    return;
  }
}

const compactMode = fastCachedInferenceEnabled && !forceReplay && hasSeenInference() && !reducedMotion;
const body = document.body;
const stageLabel = document.querySelector("#stage-label");
const stageCount = document.querySelector("#stage-count");
const status = document.querySelector("#loader-status");
const progress = document.querySelector(".loader-progress");
const progressFill = document.querySelector("#progress-fill");
const progressValue = document.querySelector("#progress-value");
const runtimeMode = document.querySelector("#runtime-mode");
const tokens = Array.from(document.querySelectorAll("[data-token]"));
const flowNodes = Array.from(document.querySelectorAll("[data-node]"));
const flowSignals = Array.from(document.querySelectorAll(".transformer-flow > i"));
const memoryNodes = Array.from(document.querySelectorAll(".memory-node"));
const attentionHeads = Array.from(document.querySelectorAll("[data-head]"));
const transformerLayers = Array.from(document.querySelectorAll("[data-transformer-layer]"));
const transformerNext = document.querySelector("#transformer-next");

if (runtimeMode) runtimeMode.textContent = compactMode ? "Cached inference" : "Full local inference";
body.classList.toggle("compact-mode", compactMode);

const stages = [
  { key: "boot", label: "Opening workspace", status: "Launching KushalGPT and preparing a local identity prompt…", progress: 3, node: -1 },
  { key: "tokens", label: "Tokenizing prompt", status: "Splitting the question into model-readable tokens…", progress: 13, node: 0 },
  { key: "embedding", label: "Building embeddings", status: "Looking up token rows and adding positional vectors into X [5×4]…", progress: 25, node: 1 },
  { key: "attention", label: "Calculating attention", status: "Multiplying XWQ, XWK and XWV; then QKᵀ, row Softmax and AV…", progress: 40, node: 2 },
  { key: "experts", label: "Routing skill experts", status: "A router Softmax is selecting the top two skill matrices and weighting their outputs…", progress: 56, node: 3 },
  { key: "layers", label: "Running transformer block", status: "Residual additions, normalization and the 4→6→4 feed-forward projection are executing…", progress: 70, node: 3 },
  { key: "vocab", label: "Projecting vocabulary", status: "Multiplying the last hidden row by W_vocab to produce one logit per token…", progress: 82, node: 4 },
  { key: "softmax", label: "Calculating Softmax", status: "Stabilizing logits and normalizing the top four probabilities…", progress: 94, node: 4 },
  { key: "final", label: "Inference complete", status: "No single token captures the complete identity.", progress: 100, node: 4 }
];

const previewStageIndex = stages.findIndex((stage) => stage.key === requestedStage);
const stagePreviewEnabled = previewStageIndex >= 0;

if (stagePreviewEnabled) document.querySelector('meta[http-equiv="refresh"]')?.remove();

const expertScores = {
  techie: 0.96,
  competitor: 0.91,
  builder: 0.98,
  mentor: 0.87
};

const logits = {
  builder: "36.8%",
  competitor: "27.3%",
  mentor: "22.3%",
  explorer: "13.6%"
};

const laptopHandoffDuration = 4600;
const fullTiming = [
  0,
  laptopHandoffDuration,
  laptopHandoffDuration + 1200,
  laptopHandoffDuration + 2600,
  laptopHandoffDuration + 4300,
  laptopHandoffDuration + 5700,
  laptopHandoffDuration + 7300,
  laptopHandoffDuration + 8700,
  laptopHandoffDuration + 10300
];
const compactTiming = [0, 80, 180, 300, 440, 600, 780, 980, 1280];
const reducedTiming = [0, 80, 150, 220, 290, 360, 430, 500, 650];
const timing = reducedMotion ? reducedTiming : compactMode ? compactTiming : fullTiming;
const animationScale = compactMode || reducedMotion ? 0 : 1;
let activeStage = 0;
let navigationStarted = false;
let finalHandoffController = null;
const scheduledStageTimers = [];

function stopScheduledStages() {
  scheduledStageTimers.splice(0).forEach((timer) => window.clearTimeout(timer));
}

function disarmFinalHandoff() {
  finalHandoffController?.abort();
  finalHandoffController = null;
  body.classList.remove("awaiting-handoff");
}

function revealTokens() {
  tokens.forEach((token, index) => {
    window.setTimeout(() => token.classList.add("visible"), animationScale ? index * 72 : 0);
  });
}

function activateAttention() {
  attentionHeads.forEach((head, index) => {
    window.setTimeout(() => head.classList.add("active"), animationScale ? index * 125 : 0);
  });
  memoryNodes.forEach((node, index) => {
    window.setTimeout(() => {
      node.classList.add("active");
      document.querySelector(`[data-link-memory="${node.dataset.memory}"]`)?.classList.add("active");
    }, animationScale ? index * 115 : 0);
  });
}

function routeExperts() {
  Object.entries(expertScores).forEach(([name, score], index) => {
    window.setTimeout(() => {
      const expert = document.querySelector(`[data-expert="${name}"]`);
      if (!expert) return;
      expert.classList.add("active");
      expert.querySelector("b").style.width = `${score * 100}%`;
      expert.querySelector("strong").textContent = score.toFixed(2);
    }, animationScale ? index * 95 : 0);
  });
}

function revealLogits() {
  Object.entries(logits).forEach(([name, value], index) => {
    window.setTimeout(() => {
      const output = document.querySelector(`[data-logit="${name}"]`);
      if (!output) return;
      output.textContent = value;
      if (name === "builder") output.parentElement.classList.add("selected");
    }, animationScale ? index * 80 : 0);
  });
}

function setStage(index) {
  activeStage = index;
  const stage = stages[index];
  if (!stage) return;
  if (stage.key !== "final") disarmFinalHandoff();
  body.dataset.stage = stage.key;
  stageLabel.textContent = stage.label;
  stageCount.textContent = `${String(index + 1).padStart(2, "0")} / 09`;
  status.textContent = stage.status;
  progress.setAttribute("aria-valuenow", String(stage.progress));
  progressFill.style.width = `${stage.progress}%`;
  progressValue.textContent = `${String(stage.progress).padStart(2, "0")}%`;

  transformerLayers.forEach((layer, layerIndex) => {
    const isActive = layer.dataset.transformerLayer === stage.key;
    layer.classList.toggle("active", isActive);
    layer.classList.toggle("complete", layerIndex < index);
    if (isActive) layer.setAttribute("aria-current", "step");
    else layer.removeAttribute("aria-current");
  });

  flowNodes.forEach((node, nodeIndex) => {
    node.classList.toggle("active", nodeIndex === stage.node);
    node.classList.toggle("complete", nodeIndex < stage.node || stage.key === "final");
  });
  flowSignals.forEach((signal, signalIndex) => {
    signal.classList.toggle("active", signalIndex < stage.node);
  });

  if (stage.key === "tokens") revealTokens();
  if (stage.key === "attention") activateAttention();
  if (stage.key === "experts") routeExperts();
  if (stage.key === "vocab" || stage.key === "softmax") revealLogits();
  if (stage.key === "final") {
    rememberInference();
    armFinalHandoff();
  }
  window.dispatchEvent(new CustomEvent("kushal:stage", { detail: { ...stage, index } }));
}

if (stagePreviewEnabled) setStage(previewStageIndex);
else stages.forEach((_, index) => scheduledStageTimers.push(window.setTimeout(() => setStage(index), timing[index])));

transformerLayers.forEach((layer) => {
  layer.addEventListener("click", () => {
    if (navigationStarted) return;
    const index = stages.findIndex((stage) => stage.key === layer.dataset.transformerLayer);
    if (index < 0) return;
    stopScheduledStages();
    body.classList.add("rail-replay-active");
    setStage(index);
  });
});

function leaveForPortfolio(url = "landing.html") {
  if (navigationStarted) return;
  navigationStarted = true;
  disarmFinalHandoff();
  rememberInference();
  body.classList.remove("awaiting-handoff");
  body.classList.add("is-leaving");
  window.setTimeout(() => window.location.replace(url), reducedMotion ? 80 : 820);
}

function armFinalHandoff() {
  if (navigationStarted || finalHandoffController) return;
  finalHandoffController = new AbortController();
  const { signal } = finalHandoffController;
  const continueToPortfolio = (event) => {
    if (event.target instanceof Element && event.target.closest("[data-transformer-layer]")) return;
    if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
    leaveForPortfolio();
  };
  const passiveActivity = { passive: true, signal };

  body.classList.add("awaiting-handoff");
  window.addEventListener("pointerdown", continueToPortfolio, { signal });
  window.addEventListener("keydown", continueToPortfolio, { signal });
  window.addEventListener("wheel", continueToPortfolio, passiveActivity);
  window.addEventListener("touchstart", continueToPortfolio, passiveActivity);
  window.addEventListener("scroll", continueToPortfolio, passiveActivity);
}

transformerNext?.addEventListener("click", () => leaveForPortfolio());

document.querySelectorAll("a[href='landing.html']").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    leaveForPortfolio(link.href);
  });
});

function renderMemoryGraph() {
  const graph = document.querySelector("#memory-graph");
  const svg = document.querySelector("#memory-links");
  const core = graph?.querySelector(".memory-core");
  if (!graph || !svg || !core) return;
  if (body.classList.contains("three-ready")) {
    svg.replaceChildren();
    return;
  }
  const graphRect = graph.getBoundingClientRect();
  const coreRect = core.getBoundingClientRect();
  const center = {
    x: coreRect.left - graphRect.left + coreRect.width / 2,
    y: coreRect.top - graphRect.top + coreRect.height / 2
  };
  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${graphRect.width} ${graphRect.height}`);

  memoryNodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(center.x));
    line.setAttribute("y1", String(center.y));
    line.setAttribute("x2", String(rect.left - graphRect.left + rect.width / 2));
    line.setAttribute("y2", String(rect.top - graphRect.top + rect.height / 2));
    line.setAttribute("stroke", getComputedStyle(node).borderLeftColor);
    line.dataset.linkMemory = node.dataset.memory;
    if (activeStage >= 3) line.classList.add("active");
    svg.append(line);
  });
}

const memoryGraph = document.querySelector("#memory-graph");
memoryGraph?.addEventListener("pointermove", (event) => {
  memoryNodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    const distance = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2));
    node.classList.toggle("near", distance < 78);
    document.querySelector(`[data-link-memory="${node.dataset.memory}"]`)?.classList.toggle("near", distance < 78);
  });
});
memoryGraph?.addEventListener("pointerleave", () => {
  memoryNodes.forEach((node) => node.classList.remove("near"));
  document.querySelectorAll("#memory-links line").forEach((line) => line.classList.remove("near"));
});

let memoryResizeFrame = 0;
window.addEventListener("resize", () => {
  window.cancelAnimationFrame(memoryResizeFrame);
  memoryResizeFrame = window.requestAnimationFrame(renderMemoryGraph);
});
window.requestAnimationFrame(renderMemoryGraph);
})();
