(() => {
  const cards = [...document.querySelectorAll(".lesson-card")];
  const nodes = [...document.querySelectorAll(".system-node")];
  const title = document.querySelector("[data-active-title]");
  const question = document.querySelector("[data-active-question]");
  const metric = document.querySelector("[data-active-metric]");
  const scope = document.querySelector("[data-active-scope]");

  try {
    const completed = new Set(JSON.parse(localStorage.getItem("llm-inference-completed-v1") || "[]"));
    const validCompleted = cards.filter((card) => completed.has(card.id.replace(/^lesson-/, ""))).length;
    const completionCount = document.querySelector("[data-completion-count]");
    if (completionCount) completionCount.textContent = `${validCompleted} / ${cards.length} completed`;
    cards.forEach((card) => {
      if (!completed.has(card.id.replace(/^lesson-/, ""))) return;
      card.classList.add("is-complete");
      const status = card.querySelector(".lesson-status");
      if (status) status.textContent = "Complete";
    });
  } catch (_) {
    // The catalog remains usable when local storage is blocked.
  }

  if (!cards.length || !title || !question || !metric || !scope) return;

  function selectLesson(card) {
    const activeParts = new Set((card.dataset.parts || "").split(" ").filter(Boolean));
    cards.forEach((item) => item.classList.toggle("is-active", item === card));
    nodes.forEach((node) => node.classList.toggle("is-active", activeParts.has(node.dataset.part)));
    title.textContent = card.dataset.name || "";
    question.textContent = card.dataset.question || "";
    metric.textContent = card.dataset.metric || "";
    scope.textContent = card.dataset.scope || "";
  }

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => selectLesson(card));
    card.addEventListener("focus", () => selectLesson(card));
    card.addEventListener("click", () => selectLesson(card));
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      selectLesson(card);
    });
  });

  selectLesson(cards[0]);
})();
