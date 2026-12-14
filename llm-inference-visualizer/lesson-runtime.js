(() => {
  if (document.body.dataset.lesson !== "kv-cache") return;

  const promptTokens = ["A", "quick", "brown", "fox"];
  const outputTokens = ["jumps", "over", "the", "lazy", "dog"];
  const gib = 1024 ** 3;
  const deviceBytes = 24 * gib;
  const weightBytes = 8_000_000_000 * 2;
  const workspaceBytes = 2 * gib;
  const availableKvBytes = deviceBytes - weightBytes - workspaceBytes;
  const defaults = { context: 1024, requests: 1, layers: 32, kvHeads: 8, headDim: 128, bytes: 2 };
  const state = { step: 0, generated: 0, lens: "compute", mode: "guided", ...defaults };

  const story = [
    {
      act: "Step 1 · Meet K and V",
      title: "Each token creates a Key and a Value",
      body: "The Key helps the model find relevant tokens. The Value carries the information it may use.",
      takeaway: "K helps find. V supplies content.",
      callout: "During prefill, every token creates one Key row and one Value row in every attention layer. Its Query can attend to its own Key and every earlier Key.",
      generated: 0,
      lens: "compute",
    },
    {
      act: "Step 2 · Use K and V",
      title: "Match allowed Keys, including its own",
      body: "Each Query scores its own Key and every earlier Key. Those scores decide how much of each Value to use.",
      takeaway: "A token sees itself and the past, never the future.",
      callout: "The diagonal cells are self-attention. Cells to the left are earlier tokens; cells to the right are masked future tokens.",
      generated: 0,
      lens: "compute",
    },
    {
      act: "Step 3 · Spot the repeat",
      title: "Old K and V are built again",
      body: "Without saved state, each decode step recreates K and V for the full prefix.",
      takeaway: "The past has not changed, but the work repeats.",
      callout: "Without a cache, the model rebuilds K and V for every token in the growing prefix.",
      generated: 1,
      lens: "compute",
    },
    {
      act: "Step 4 · Save the past",
      title: "Keep K and V in memory",
      body: "The KV cache stores the rows made during prefill so later steps can reuse them.",
      takeaway: "Cache means: do not rebuild unchanged K and V.",
      callout: "Green cells are saved rows. The gold cell is the only new K/V row added this step.",
      generated: 1,
      lens: "memory",
    },
    {
      act: "Step 5 · Decode faster",
      title: "Create only one new K/V row",
      body: "Each new token appends its own Key and Value while reusing every earlier row.",
      takeaway: "Less repeated work means faster token generation.",
      callout: "The cached path creates two rows: one new Key and one new Value. The older rows are reused.",
      generated: 3,
      lens: "compute",
    },
    {
      act: "Step 6 · Pay in memory",
      title: "Every request needs its own cache",
      body: "More tokens, layers, heads, or users all increase the stored K/V memory.",
      takeaway: "KV cache trades memory for faster decoding.",
      callout: "The calculator shows 32 active requests. Change one control to see how quickly cache memory grows.",
      generated: 3,
      lens: "memory",
      requests: 32,
    },
  ];

  const query = (selector) => document.querySelector(selector);
  const queryAll = (selector) => [...document.querySelectorAll(selector)];
  const controls = Object.fromEntries(queryAll("[data-control]").map((control) => [control.dataset.control, control]));
  const attentionExplanations = [
    "<strong>Step 1:</strong> Each token is multiplied by three learned matrices to create Q, K, and V.",
    "<strong>Step 2:</strong> Q₄ takes a dot product with K₁ through K₄. Softmax turns the four scores into weights that add up to one.",
    "<strong>Step 3:</strong> Each weight scales its matching Value. Adding those products creates the context vector passed through o_proj.",
  ];
  let attentionStep = 0;

  function renderAttentionStep(step) {
    attentionStep = Math.max(0, Math.min(attentionExplanations.length - 1, step));
    const demo = query("[data-attention-demo]");
    if (!demo) return;
    demo.dataset.attentionStep = String(attentionStep);
    queryAll("[data-attention-step-button]").forEach((button) => {
      const active = Number(button.dataset.attentionStepButton) === attentionStep;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const explanation = query("[data-attention-explanation]");
    if (explanation) explanation.innerHTML = attentionExplanations[attentionStep];
    const next = query("[data-attention-next]");
    if (next) {
      const labels = ["Show the dot products", "Show the weighted sum", "Replay the calculation"];
      const arrows = attentionStep === 2 ? "↺" : "→";
      next.innerHTML = `${labels[attentionStep]} <span aria-hidden="true">${arrows}</span>`;
    }
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(value);
  }

  function formatBytes(bytes) {
    if (bytes >= gib) return `${(bytes / gib).toFixed(bytes >= 10 * gib ? 1 : 2)} GiB`;
    const mib = 1024 ** 2;
    if (bytes >= mib) return `${(bytes / mib).toFixed(bytes >= 10 * mib ? 0 : 1)} MiB`;
    return `${(bytes / 1024).toFixed(0)} KiB`;
  }

  function setText(selector, value) {
    queryAll(selector).forEach((element) => { element.textContent = value; });
  }

  function makeToken(label, kind) {
    const token = document.createElement("span");
    token.className = `token token--${kind}`;
    token.textContent = label;
    return token;
  }

  function renderTimeline() {
    const row = query("[data-token-row]");
    row.replaceChildren();
    promptTokens.forEach((token) => row.append(makeToken(token, "prompt")));
    outputTokens.slice(0, state.generated).forEach((token) => row.append(makeToken(token, "output")));
    if (state.generated < outputTokens.length) row.append(makeToken(outputTokens[state.generated], "next"));
    const phase = state.generated === 0 ? "Prefill" : `Decode · token ${state.generated + 1}`;
    setText("[data-phase-label]", phase);
  }

  function makeCausalCell(label, className, ariaLabel, role = "cell") {
    const cell = document.createElement("span");
    cell.className = className;
    cell.textContent = label;
    cell.setAttribute("role", role);
    if (ariaLabel) cell.setAttribute("aria-label", ariaLabel);
    return cell;
  }

  function renderCausalAttention() {
    const matrix = query("[data-causal-matrix]");
    if (!matrix) return;
    const tokens = [...promptTokens, ...outputTokens.slice(0, state.generated)];
    const isPrefill = state.generated === 0;
    matrix.replaceChildren();
    matrix.style.setProperty("--causal-token-count", String(tokens.length));

    const header = document.createElement("div");
    header.className = "causal-attention__row causal-attention__row--head";
    header.setAttribute("role", "row");
    header.append(makeCausalCell("Q ↓ / K →", "causal-attention__axis", "Queries are rows and Keys are columns", "columnheader"));
    tokens.forEach((token) => header.append(makeCausalCell(token, "causal-attention__token", `Key for ${token}`, "columnheader")));
    matrix.append(header);

    tokens.forEach((queryToken, rowIndex) => {
      const row = document.createElement("div");
      const isActiveDecodeRow = !isPrefill && rowIndex === tokens.length - 1;
      row.className = `causal-attention__row${isActiveDecodeRow ? " is-active" : ""}${!isPrefill && !isActiveDecodeRow ? " is-cached" : ""}`;
      row.setAttribute("role", "row");
      row.append(makeCausalCell(queryToken, "causal-attention__token", `Query for ${queryToken}`, "rowheader"));
      tokens.forEach((keyToken, columnIndex) => {
        const isVisible = columnIndex <= rowIndex;
        const isSelf = columnIndex === rowIndex;
        const className = isSelf
          ? "causal-attention__cell is-self"
          : isVisible
            ? "causal-attention__cell is-visible"
            : "causal-attention__cell is-masked";
        const ariaLabel = isVisible
          ? `Query ${queryToken} can attend to Key ${keyToken}${isSelf ? "; this is self-attention" : ""}`
          : `Query ${queryToken} cannot attend to future Key ${keyToken}`;
        row.append(makeCausalCell(isSelf ? "SELF" : isVisible ? "●" : "×", className, ariaLabel));
      });
      matrix.append(row);
    });

    setText("[data-causal-title]", isPrefill ? "Each token sees itself and the past" : `“${tokens.at(-1)}” sees the cached prefix and itself`);
    setText(
      "[data-causal-note]",
      isPrefill
        ? "Prefill computes the full causal triangle in parallel. The diagonal is self-attention; future tokens are masked."
        : `Only the newest Query row is computed now. It reads ${tokens.length - 1} cached K/V rows and its newly created K/V row.`,
    );
    matrix.setAttribute(
      "aria-label",
      isPrefill
        ? `Causal attention matrix for ${tokens.length} prompt tokens. Every token attends to itself and earlier tokens.`
        : `Decode attention matrix. The new token ${tokens.at(-1)} attends to the cached prefix and itself.`,
    );
  }

  function projectionCell(kind, index) {
    const cell = document.createElement("span");
    cell.className = `projection-cell ${kind}`;
    cell.title = `${kind.replace("is-", "")} token row ${index + 1}`;
    return cell;
  }

  function renderProjectionRow(selector, count, kind, newLast = false) {
    const row = query(selector);
    row.replaceChildren();
    const visible = Math.min(count, 10);
    for (let index = 0; index < visible; index += 1) {
      const cellKind = newLast && index === visible - 1 ? "is-new" : kind;
      row.append(projectionCell(cellKind, index));
    }
  }

  function renderComparison() {
    const tokenCount = promptTokens.length + state.generated;
    const isPrefill = state.generated === 0;
    const baselineRows = tokenCount;
    const cacheNewRows = isPrefill ? tokenCount : 1;
    renderProjectionRow("[data-baseline-k]", baselineRows, isPrefill ? "" : "is-recomputed");
    renderProjectionRow("[data-baseline-v]", baselineRows, isPrefill ? "" : "is-recomputed");
    renderProjectionRow("[data-cache-k]", tokenCount, isPrefill ? "is-new" : "is-cached", !isPrefill);
    renderProjectionRow("[data-cache-v]", tokenCount, isPrefill ? "is-new" : "is-cached", !isPrefill);
    setText("[data-baseline-count]", `${baselineRows} token rows`);
    setText("[data-baseline-count-copy]", `${baselineRows} token rows`);
    setText("[data-cache-count]", `${tokenCount} resident rows`);
    setText("[data-cache-count-copy]", `${tokenCount} resident rows`);
    setText("[data-baseline-projections]", formatNumber(baselineRows * 2));
    setText("[data-cache-projections]", formatNumber(cacheNewRows * 2));
    setText("[data-baseline-note]", isPrefill ? "All prompt K/V projections are required." : `All ${tokenCount} prefix rows are projected again.`);
    setText("[data-cache-note]", isPrefill ? "Prefill writes all prompt K/V rows once." : "Past rows are read; one new row is appended.");
    const saving = isPrefill ? 0 : Math.round((1 - 1 / tokenCount) * 100);
    setText("[data-projection-saving]", `${saving}%`);
  }

  function renderCalculator() {
    const perRequest = 2 * state.layers * state.context * state.kvHeads * state.headDim * state.bytes;
    const total = perRequest * state.requests;
    const fits = Math.max(0, Math.floor(availableKvBytes / perRequest));
    const weightsShare = weightBytes / deviceBytes * 100;
    const runtimeShare = workspaceBytes / deviceBytes * 100;
    const kvShare = total / deviceBytes * 100;
    const freeBytes = Math.max(0, deviceBytes - weightBytes - workspaceBytes - total);
    const overflowBytes = Math.max(0, weightBytes + workspaceBytes + total - deviceBytes);
    setText('[data-output="context"]', formatNumber(state.context));
    setText('[data-output="requests"]', formatNumber(state.requests));
    setText('[data-output="layers"]', formatNumber(state.layers));
    setText('[data-output="kvHeads"]', formatNumber(state.kvHeads));
    setText('[data-output="headDim"]', formatNumber(state.headDim));
    const precision = state.bytes === 1 ? "FP8 · 1 byte" : state.bytes === 2 ? "BF16 · 2 bytes" : "FP32 · 4 bytes";
    setText('[data-output="bytes"]', precision);
    setText("[data-formula-values]", `2 × ${state.layers} × ${formatNumber(state.context)} × ${state.kvHeads} × ${state.headDim} × ${state.bytes}`);
    setText("[data-memory-request]", formatBytes(perRequest));
    setText("[data-memory-weights]", formatBytes(weightBytes));
    setText("[data-memory-runtime]", formatBytes(workspaceBytes));
    setText("[data-memory-total]", formatBytes(total));
    setText("[data-memory-free]", formatBytes(freeBytes));
    setText(
      "[data-memory-caption]",
      overflowBytes > 0
        ? `The allocation exceeds device capacity by ${formatBytes(overflowBytes)}.`
        : `Weights stay resident; ${formatNumber(state.requests)} active ${state.requests === 1 ? "cache leaves" : "caches leave"} ${formatBytes(freeBytes)} free.`,
    );
    setText("[data-requests-fit]", formatNumber(fits));
    query("[data-memory-weights-fill]").style.width = `${weightsShare}%`;
    query("[data-memory-runtime-fill]").style.width = `${runtimeShare}%`;
    query("[data-memory-kv-fill]").style.width = `${Math.max(0.6, kvShare)}%`;
    const track = query("[data-memory-track]");
    track.classList.toggle("is-over", overflowBytes > 0);
    track.setAttribute(
      "aria-label",
      `GPU memory allocation: ${formatBytes(weightBytes)} model weights, ${formatBytes(workspaceBytes)} runtime reserve, ${formatBytes(total)} KV cache, and ${formatBytes(freeBytes)} free.`,
    );
  }

  function renderStory() {
    const current = story[state.step];
    const tokenCount = promptTokens.length + state.generated;
    const exploreCallout = state.generated === 0
      ? story[0].callout
      : `Decode token ${state.generated + 1}: the uncached path reprojects ${tokenCount} prefix rows for K and V; the cached path appends only the newest row.`;
    setText("[data-story-progress]", `${state.step + 1} / ${story.length}`);
    setText("[data-story-act]", current.act);
    setText("[data-story-title]", current.title);
    setText("[data-story-body]", current.body);
    setText("[data-story-takeaway]", current.takeaway);
    setText("[data-workspace-callout]", state.mode === "explore" ? exploreCallout : current.callout);
    queryAll("[data-story-step]").forEach((button) => button.classList.toggle("is-active", Number(button.dataset.storyStep) === state.step));
  }

  function renderButtons() {
    const nextToken = query("[data-next-token]");
    const guided = state.mode === "guided";
    nextToken.disabled = guided;
    nextToken.innerHTML = guided
      ? "Manual tokens unlock in Explore mode"
      : state.generated >= outputTokens.length
        ? 'Reset tokens <span aria-hidden="true">↺</span>'
        : `Generate token ${state.generated + 1} <span aria-hidden="true">→</span>`;
    queryAll("[data-mode-choice]").forEach((button) => {
      const active = button.dataset.modeChoice === state.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    queryAll("[data-lens-choice]").forEach((button) => {
      const active = button.dataset.lensChoice === state.lens;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.body.dataset.mode = state.mode;
    document.body.dataset.lens = state.lens;
  }

  function render() {
    renderTimeline();
    renderCausalAttention();
    renderComparison();
    renderCalculator();
    renderStory();
    renderButtons();
  }

  function syncControls() {
    Object.entries(controls).forEach(([name, control]) => { control.value = String(state[name]); });
  }

  function selectStoryStep(step) {
    state.step = Math.max(0, Math.min(story.length - 1, step));
    const current = story[state.step];
    state.generated = current.generated;
    state.lens = current.lens;
    if (current.requests) state.requests = current.requests;
    syncControls();
    render();
  }

  queryAll("[data-story-step]").forEach((button) => button.addEventListener("click", () => selectStoryStep(Number(button.dataset.storyStep))));
  queryAll("[data-attention-step-button]").forEach((button) => button.addEventListener("click", () => renderAttentionStep(Number(button.dataset.attentionStepButton))));
  query("[data-attention-next]")?.addEventListener("click", () => renderAttentionStep((attentionStep + 1) % attentionExplanations.length));
  query("[data-previous-step]").addEventListener("click", () => selectStoryStep(state.step - 1));
  query("[data-next-step]").addEventListener("click", () => selectStoryStep(state.step + 1));
  query("[data-next-token]").addEventListener("click", () => {
    state.generated = state.generated >= outputTokens.length ? 0 : state.generated + 1;
    state.mode = "explore";
    render();
  });
  queryAll("[data-mode-choice]").forEach((button) => button.addEventListener("click", () => {
    state.mode = button.dataset.modeChoice;
    renderButtons();
  }));
  queryAll("[data-lens-choice]").forEach((button) => button.addEventListener("click", () => {
    state.lens = button.dataset.lensChoice;
    state.mode = "explore";
    renderButtons();
  }));
  Object.entries(controls).forEach(([name, control]) => control.addEventListener("input", () => {
    state[name] = Number(control.value);
    state.mode = "explore";
    renderCalculator();
    renderButtons();
  }));
  query("[data-reset-controls]").addEventListener("click", () => {
    Object.assign(state, defaults, { generated: 0, step: 0, lens: "compute", mode: "guided" });
    syncControls();
    render();
  });

  syncControls();
  renderAttentionStep(0);
  render();
})();

(() => {
  const quizzes = [...document.querySelectorAll("[data-concept-quiz]")];
  quizzes.forEach((quiz) => {
    const questions = [...quiz.querySelectorAll("[data-quiz-question]")];
    const score = quiz.querySelector("[data-quiz-score]");

    quiz.addEventListener("submit", (event) => {
      event.preventDefault();
      const unanswered = questions.filter((question) => !question.querySelector("input:checked"));
      questions.forEach((question) => question.classList.toggle("is-unanswered", unanswered.includes(question)));
      if (unanswered.length) {
        score.textContent = `Choose one answer for ${unanswered.length === 1 ? "the remaining question" : `the remaining ${unanswered.length} questions`}.`;
        score.classList.remove("is-perfect");
        unanswered[0].querySelector("input")?.focus();
        return;
      }

      let correctCount = 0;
      questions.forEach((question) => {
        const inputs = [...question.querySelectorAll("input[type='radio']")];
        const selected = inputs.find((input) => input.checked);
        const isCorrect = selected?.hasAttribute("data-correct");
        if (isCorrect) correctCount += 1;
        inputs.forEach((input) => {
          const label = input.closest("label");
          label.classList.toggle("is-correct", input.hasAttribute("data-correct"));
          label.classList.toggle("is-selected-wrong", input.checked && !input.hasAttribute("data-correct"));
          input.disabled = true;
        });
        const explanation = question.querySelector("[data-quiz-explanation]");
        if (explanation) explanation.hidden = false;
      });
      score.textContent = correctCount === questions.length
        ? "3 / 3 correct. The concept is solid."
        : `${correctCount} / ${questions.length} correct. Review the explanations, then try again.`;
      score.classList.toggle("is-perfect", correctCount === questions.length);
      if (correctCount === questions.length) {
        const slug = document.body.dataset.conceptLesson || (document.body.dataset.lesson === "kv-cache" ? "kv-cache-memory" : "");
        if (slug) {
          try {
            const completed = new Set(JSON.parse(localStorage.getItem("llm-inference-completed-v1") || "[]"));
            completed.add(slug);
            localStorage.setItem("llm-inference-completed-v1", JSON.stringify([...completed]));
          } catch (_) {
            // Progress is optional when storage is unavailable.
          }
        }
      }
    });

    quiz.addEventListener("reset", () => {
      questions.forEach((question) => {
        question.classList.remove("is-unanswered");
        question.querySelectorAll("label").forEach((label) => label.classList.remove("is-correct", "is-selected-wrong"));
        question.querySelectorAll("input").forEach((input) => { input.disabled = false; });
        const explanation = question.querySelector("[data-quiz-explanation]");
        if (explanation) explanation.hidden = true;
      });
      score.textContent = "Answer all three, then check your reasoning.";
      score.classList.remove("is-perfect");
    });
  });
})();

(() => {
  if (!document.body.dataset.conceptLesson) return;

  const dataElement = document.querySelector("#concept-lesson-data");
  if (!dataElement) return;
  const lesson = JSON.parse(dataElement.textContent);
  const steps = [...document.querySelectorAll("[data-concept-step]")];
  const previous = document.querySelector("[data-concept-previous]");
  const next = document.querySelector("[data-concept-next]");
  let stage = 0;

  function setText(selector, value) {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  }

  function render() {
    const current = lesson.stages[stage];
    document.body.dataset.stage = String(stage);
    setText("[data-concept-label]", current.label);
    setText("[data-concept-title]", current.title);
    setText("[data-concept-body]", current.body);
    setText("[data-concept-caption]", current.caption);
    setText("[data-concept-progress]", `${stage + 1} / ${lesson.stages.length}`);
    steps.forEach((button, index) => {
      const active = index === stage;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    previous.disabled = stage === 0;
    next.textContent = stage === lesson.stages.length - 1 ? "Restart lesson" : "Next idea →";
  }

  function selectStage(index) {
    stage = Math.max(0, Math.min(lesson.stages.length - 1, index));
    render();
  }

  function setupAutoregressiveSimulation() {
    const root = document.querySelector("[data-autoregressive-sim]");
    if (!root) return;

    const continuation = ["jumps", "over", "the", "lazy", "dog"];
    const distributions = [
      [["jumps", 72], ["runs", 17], ["sleeps", 7], ["other", 4]],
      [["over", 61], ["above", 18], ["around", 12], ["other", 9]],
      [["the", 84], ["a", 8], ["this", 5], ["other", 3]],
      [["lazy", 58], ["small", 20], ["brown", 14], ["other", 8]],
      [["dog", 77], ["fence", 10], ["field", 8], ["other", 5]],
      [["EOS", 89], ["and", 6], ["today", 3], ["other", 2]],
    ];
    const frames = [{ phase: "prefill", tokenIndex: -1, committed: 0 }];
    continuation.forEach((token, tokenIndex) => {
      frames.push({ phase: "score", token, tokenIndex, committed: tokenIndex });
      frames.push({ phase: "select", token, tokenIndex, committed: tokenIndex });
      frames.push({ phase: "append", token, tokenIndex, committed: tokenIndex + 1 });
    });
    frames.push({ phase: "stop", token: "EOS", tokenIndex: continuation.length, committed: continuation.length });

    const rows = [...root.querySelectorAll("[data-ar-logit-row]")];
    const previousButton = root.querySelector("[data-ar-previous]");
    const nextButton = root.querySelector("[data-ar-next]");
    const playButton = root.querySelector("[data-ar-play]");
    const resetButton = root.querySelector("[data-ar-reset]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frameIndex = 0;
    let timer = null;

    function setRootText(selector, value) {
      const element = root.querySelector(selector);
      if (element) element.textContent = value;
    }

    function stopPlayback() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function historyFor(committed) {
      return ["A", "quick", "brown", "fox", ...continuation.slice(0, committed)].join(" ");
    }

    function phaseCopy(frame) {
      if (frame.phase === "prefill") return {
        label: "Prefill the prompt",
        question: "Process all four prompt tokens together",
        pass: "Prompt pass",
        status: "<strong>Prefill:</strong> process the four prompt tokens together and build the initial state.",
      };
      if (frame.phase === "score") return {
        label: `Decode token ${frame.tokenIndex + 1} · score`,
        question: `What comes after “${historyFor(frame.committed)}”?`,
        pass: `Decode pass ${frame.tokenIndex + 1}`,
        status: `<strong>1 · Run model:</strong> one forward pass produces logits for the next token.`,
      };
      if (frame.phase === "select") return {
        label: `Decode token ${frame.tokenIndex + 1} · select`,
        question: `Choose one token from the distribution`,
        pass: `Decode pass ${frame.tokenIndex + 1}`,
        status: `<strong>2 · Select:</strong> the decoding rule chooses “${frame.token}” from the scored candidates.`,
      };
      if (frame.phase === "append") return {
        label: `Decode token ${frame.tokenIndex + 1} · append`,
        question: `Append “${frame.token}”, then call the model again`,
        pass: `Loop ${frame.tokenIndex + 1} complete`,
        status: `<strong>3 · Append and repeat:</strong> “${frame.token}” joins the history and becomes context for the next pass.`,
      };
      return {
        label: "Stop condition",
        question: "EOS ends the decode loop",
        pass: "Stop check",
        status: "<strong>Stop:</strong> EOS is selected, so the server returns the accumulated answer and releases request state.",
      };
    }

    function renderFrame() {
      const frame = frames[frameIndex];
      const copy = phaseCopy(frame);
      const distribution = frame.phase === "prefill" ? null : distributions[frame.tokenIndex];
      root.dataset.arPhase = frame.phase;
      setRootText("[data-ar-phase-label]", copy.label);
      setRootText("[data-ar-question]", copy.question);
      setRootText("[data-ar-pass]", copy.pass);
      setRootText("[data-ar-progress]", `${frameIndex + 1} / ${frames.length}`);
      const status = root.querySelector("[data-ar-status]");
      if (status) status.innerHTML = copy.status;

      root.querySelectorAll("[data-ar-token]").forEach((element) => {
        element.hidden = Number(element.dataset.arToken) >= frame.committed;
      });
      const stopToken = root.querySelector("[data-ar-stop]");
      if (stopToken) stopToken.hidden = frame.phase !== "stop";

      rows.forEach((row, index) => {
        const candidate = distribution?.[index];
        row.querySelector("[data-ar-logit-label]").textContent = candidate?.[0] || "waiting";
        row.querySelector("[data-ar-logit-score]").textContent = candidate ? `${candidate[1]}%` : "…";
        row.querySelector("i").style.setProperty("--score", candidate ? `${candidate[1]}%` : "0%");
      });

      if (frame.phase === "prefill") {
        setRootText("[data-ar-commit-label]", "Model state");
        setRootText("[data-ar-commit]", "KV");
        setRootText("[data-ar-commit-note]", "prompt context ready");
      } else if (frame.phase === "score") {
        setRootText("[data-ar-commit-label]", "Not selected yet");
        setRootText("[data-ar-commit]", "…");
        setRootText("[data-ar-commit-note]", "logits first");
      } else if (frame.phase === "select") {
        setRootText("[data-ar-commit-label]", "Decoding rule selects");
        setRootText("[data-ar-commit]", frame.token);
        setRootText("[data-ar-commit-note]", "one token chosen");
      } else if (frame.phase === "append") {
        setRootText("[data-ar-commit-label]", "Committed to history");
        setRootText("[data-ar-commit]", frame.token);
        setRootText("[data-ar-commit-note]", "loop again ↻");
      } else {
        setRootText("[data-ar-commit-label]", "Decoding rule selects");
        setRootText("[data-ar-commit]", "EOS");
        setRootText("[data-ar-commit-note]", "generation stops");
      }

      previousButton.disabled = frameIndex === 0 || Boolean(timer);
      nextButton.disabled = Boolean(timer);
      nextButton.textContent = frameIndex === frames.length - 1 ? "Restart loop" : "Next phase →";
      playButton.textContent = timer ? "Pause loop" : frameIndex === frames.length - 1 ? "Replay token loop" : reducedMotion ? "Advance phase" : "Play token loop";
    }

    function moveTo(index) {
      frameIndex = Math.max(0, Math.min(frames.length - 1, index));
      renderFrame();
    }

    function advance(fromTimer = false) {
      if (frameIndex === frames.length - 1) {
        if (fromTimer) stopPlayback();
        else {
          moveTo(0);
          if (stage !== 1) selectStage(1);
        }
      } else {
        moveTo(frameIndex + 1);
        if (frameIndex === frames.length - 1) {
          if (fromTimer) stopPlayback();
          if (stage !== 3) selectStage(3);
        } else if (stage !== 2) {
          selectStage(2);
        }
      }
      renderFrame();
    }

    function startPlayback() {
      if (reducedMotion) {
        advance();
        return;
      }
      if (timer) {
        stopPlayback();
        renderFrame();
        return;
      }
      if (frameIndex === frames.length - 1) frameIndex = 0;
      timer = window.setInterval(() => advance(true), 850);
      advance(true);
      renderFrame();
    }

    previousButton.addEventListener("click", () => {
      stopPlayback();
      moveTo(frameIndex - 1);
      if (stage !== (frameIndex === 0 ? 1 : 2)) selectStage(frameIndex === 0 ? 1 : 2);
    });
    nextButton.addEventListener("click", () => { stopPlayback(); advance(); });
    playButton.addEventListener("click", startPlayback);
    resetButton.addEventListener("click", () => {
      stopPlayback();
      moveTo(0);
      if (stage !== 1) selectStage(1);
    });

    const stageObserver = new MutationObserver(() => {
      const conceptStage = Number(document.body.dataset.stage);
      if (conceptStage === 2 && frameIndex === 0 && !timer && !reducedMotion) startPlayback();
      if (conceptStage === 3) { stopPlayback(); moveTo(frames.length - 1); }
      if (conceptStage < 2) { stopPlayback(); moveTo(0); }
    });
    stageObserver.observe(document.body, { attributes: true, attributeFilter: ["data-stage"] });
    renderFrame();
  }

  function setupSpeculativeSimulation() {
    const root = document.querySelector("[data-speculative-sim]");
    if (!root) return;

    const baseContext = ["A", "quick", "brown", "fox"];
    const continuation = ["jumps", "over", "the", "lazy", "dog"];
    const wrongGuess = { jumps: "runs", over: "under", the: "a", lazy: "sleepy", dog: "cat" };
    const slider = root.querySelector("[data-spec-hit-rate]");
    const stepButton = root.querySelector("[data-spec-step]");
    const playButton = root.querySelector("[data-spec-play]");
    const resetButton = root.querySelector("[data-spec-reset]");
    const draftRoot = root.querySelector("[data-spec-draft]");
    const verifyRoot = root.querySelector("[data-spec-verify]");
    const targetInputRoot = root.querySelector("[data-spec-target-input]");
    const committedRoot = root.querySelector("[data-spec-committed]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let position = 0;
    let targetPasses = 0;
    let lastRound = null;
    let timer = null;

    function setRootText(selector, value) {
      const element = root.querySelector(selector);
      if (element) element.textContent = value;
    }

    function token(label, className = "") {
      const element = document.createElement("i");
      element.textContent = label;
      if (className) element.className = className;
      return element;
    }

    function currentHitRate() {
      return Number(slider.value);
    }

    function createRound() {
      const startPosition = position;
      const remaining = continuation.slice(position, position + 3);
      const acceptedBudget = Math.floor((currentHitRate() / 100) * 3);
      const accepted = Math.min(acceptedBudget, remaining.length);
      const rejected = accepted < remaining.length;
      const proposals = [];
      for (let index = 0; index < 3; index += 1) {
        const actual = continuation[position + index];
        if (!actual) proposals.push("⟨eos⟩");
        else if (index < accepted) proposals.push(actual);
        else proposals.push(wrongGuess[actual]);
      }
      const committed = rejected ? remaining.slice(0, accepted + 1) : remaining;
      return { startPosition, accepted, rejected, proposals, actual: remaining, committed };
    }

    function renderDraft(round) {
      draftRoot.replaceChildren();
      round.proposals.forEach((proposal, index) => {
        const className = index >= round.actual.length ? "is-discarded" : "";
        draftRoot.append(token(proposal, className));
      });
    }

    function renderVerification(round) {
      verifyRoot.replaceChildren();
      const prefix = baseContext.concat(continuation.slice(0, round.startPosition));
      const verificationSources = round.proposals.map((proposal, index) => index === 0 ? prefix[prefix.length - 1] : round.proposals[index - 1]);
      function appendResult(label, className, index) {
        const result = token(label, className);
        result.dataset.checkAfter = verificationSources[index] || "prefix";
        verifyRoot.append(result);
      }
      if (!lastRound) {
        round.proposals.forEach((proposal, index) => {
          appendResult(index >= round.actual.length ? "—" : `${proposal} ?`, index >= round.actual.length ? "is-discarded" : "", index);
        });
        setRootText("[data-spec-verdict]", "Run the target to accept or correct the draft.");
        return;
      }
      round.proposals.forEach((proposal, index) => {
        if (index >= round.actual.length) {
          appendResult("—", "is-discarded", index);
        } else if (index < round.accepted) {
          appendResult(proposal, "is-accepted", index);
        } else if (index === round.accepted && round.rejected) {
          appendResult(`${proposal} → ${round.actual[index]}`, "is-corrected", index);
        } else {
          appendResult(proposal, "is-discarded", index);
        }
      });
      const corrected = round.rejected ? `; corrected “${round.proposals[round.accepted]}” to “${round.actual[round.accepted]}”` : "";
      setRootText("[data-spec-verdict]", `${round.accepted} draft ${round.accepted === 1 ? "word" : "words"} accepted${corrected}.`);
    }

    function renderTargetInput(round) {
      targetInputRoot.replaceChildren();
      const prefix = baseContext.concat(continuation.slice(0, round.startPosition));
      prefix.forEach((word) => targetInputRoot.append(token(word, "is-context")));
      const separator = document.createElement("b");
      separator.textContent = "+ draft";
      separator.setAttribute("aria-hidden", "true");
      targetInputRoot.append(separator);
      round.proposals.slice(0, round.actual.length).forEach((word) => targetInputRoot.append(token(word, "is-proposal")));
    }

    function renderCommitted() {
      committedRoot.replaceChildren();
      if (position === 0) {
        const waiting = document.createElement("em");
        waiting.textContent = "waiting for generation";
        committedRoot.append(waiting);
      } else {
        continuation.slice(0, position).forEach((word) => committedRoot.append(token(word)));
      }
    }

    function renderMetrics() {
      const hitRate = currentHitRate();
      const hit = hitRate / 100;
      const expected = 1 + hit + hit ** 2;
      const roundLatency = 54;
      const baselineItl = 45;
      const itl = roundLatency / expected;
      const throughput = 1000 / itl;
      const speedup = baselineItl / itl;
      const itlPass = itl <= 25;
      const throughputPass = throughput >= 40;
      setRootText("[data-spec-hit-output]", `${hitRate}%`);
      setRootText("[data-spec-expected]", expected.toFixed(2));
      setRootText("[data-spec-itl]", `${itl.toFixed(1)} ms`);
      setRootText("[data-spec-throughput]", `${throughput.toFixed(1)} tok/s`);
      setRootText("[data-spec-speedup]", `${speedup.toFixed(2)}×`);
      setRootText("[data-spec-speedup-note]", speedup >= 1 ? "Net win" : "Slower than baseline");
      setRootText("[data-spec-itl-slo]", `${itl.toFixed(1)} ms · ${itlPass ? "pass" : "fail"}`);
      setRootText("[data-spec-throughput-slo]", `${throughput.toFixed(1)} tok/s · ${throughputPass ? "pass" : "fail"}`);
      root.querySelector('[data-spec-slo="itl"]').classList.toggle("is-fail", !itlPass);
      root.querySelector('[data-spec-slo="throughput"]').classList.toggle("is-fail", !throughputPass);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
      playButton.setAttribute("aria-pressed", "false");
      playButton.textContent = position >= continuation.length ? "Replay full sentence" : "Play full sentence";
    }

    function renderSimulation() {
      const displayRound = lastRound || createRound();
      renderDraft(displayRound);
      renderTargetInput(displayRound);
      renderVerification(displayRound);
      renderCommitted();
      renderMetrics();
      const complete = position >= continuation.length;
      stepButton.disabled = complete || Boolean(timer);
      stepButton.textContent = complete ? "Sentence complete" : "Run next 3-word draft";
      resetButton.disabled = position === 0 && !lastRound;
      if (complete && timer) stop();
    }

    function runRound() {
      if (position >= continuation.length) return;
      const round = createRound();
      lastRound = round;
      position += round.committed.length;
      targetPasses += 1;
      const normalPasses = position;
      const correction = round.rejected ? `, including the target correction “${round.actual[round.accepted]}”` : "";
      setRootText("[data-spec-status]", `Round ${targetPasses}: committed ${round.committed.length} ${round.committed.length === 1 ? "word" : "words"}${correction}. Normal decode would have used ${normalPasses} target ${normalPasses === 1 ? "pass" : "passes"} so far.`);
      renderSimulation();
    }

    function reset() {
      stop();
      position = 0;
      targetPasses = 0;
      lastRound = null;
      setRootText("[data-spec-status]", "Ready: the draft proposes “jumps over a”.");
      renderSimulation();
    }

    stepButton.addEventListener("click", runRound);
    resetButton.addEventListener("click", reset);
    playButton.addEventListener("click", () => {
      if (timer) {
        stop();
        return;
      }
      if (position >= continuation.length) reset();
      playButton.setAttribute("aria-pressed", "true");
      playButton.textContent = "Pause simulation";
      runRound();
      if (reducedMotion) {
        playButton.setAttribute("aria-pressed", "false");
        playButton.textContent = position >= continuation.length ? "Replay full sentence" : "Advance simulation";
      } else if (position < continuation.length) {
        timer = window.setInterval(runRound, 1200);
      }
    });
    slider.addEventListener("input", reset);
    renderSimulation();
  }

  function setupGpuLayerAnimation() {
    const root = document.querySelector("[data-gpu-layer-animation]");
    if (!root) return;

    const phaseItems = [...root.querySelectorAll("[data-gpu-phase-item]")];
    const playButton = root.querySelector("[data-gpu-play]");
    const status = root.querySelector("[data-gpu-status]");
    const kvState = root.querySelector("[data-gpu-kv-state]");
    const activationState = root.querySelector("[data-gpu-activation-state]");
    const workspaceState = root.querySelector("[data-gpu-workspace-state]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phases = [
      "CPU DRAM keeps the host-side checkpoint and request state; this layer's weights, token activation, and active KV cache are resident in HBM.",
      "HBM streams the needed weight tiles, past K/V rows, and the current activation into fast on-chip SRAM.",
      "Tensor cores multiply the activation by WQ, WK, and WV. The layer creates Qₜ, Kₜ, and Vₜ.",
      "Qₜ scores the cached Keys, softmax weights the Values, and o_proj produces the attention output.",
      "The MLP streams its own weight tiles through SRAM and transforms the attention output.",
      "Kₜ and Vₜ are appended to the HBM cache, the next-layer activation is written back, and temporary SRAM values are discarded.",
    ];
    let phase = 0;
    let timer = null;
    let autoStartTimeout = null;
    let userInteracted = false;

    function markUserInteraction() {
      userInteracted = true;
      if (autoStartTimeout) window.clearTimeout(autoStartTimeout);
      autoStartTimeout = null;
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
      root.classList.remove("is-playing");
      playButton.setAttribute("aria-pressed", "false");
      renderPhase();
    }

    function renderPhase() {
      root.dataset.gpuPhase = String(phase);
      status.textContent = phases[phase];
      phaseItems.forEach((item, index) => {
        item.classList.toggle("is-active", index === phase);
        item.classList.toggle("is-done", index < phase);
        if (index === phase) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      });
      kvState.textContent = phase === 5 ? "append Kₜ + Vₜ" : phase >= 1 ? "stream past rows" : "read past rows";
      activationState.textContent = phase === 5 ? "next layer input" : phase >= 1 ? "active token" : "layer input";
      workspaceState.textContent = phase === 5 ? "released" : phase >= 2 ? "holding intermediates" : "available";
      playButton.textContent = timer ? "Pause animation" : phase === phases.length - 1 ? "Replay animation" : reducedMotion ? "Advance phase" : "Play animation";
    }

    function advance() {
      if (phase >= phases.length - 1) {
        stop();
        return;
      }
      phase += 1;
      renderPhase();
    }

    function togglePlay() {
      if (reducedMotion) {
        phase = phase >= phases.length - 1 ? 0 : phase + 1;
        renderPhase();
        return;
      }
      if (timer) {
        stop();
        return;
      }
      if (phase >= phases.length - 1) phase = 0;
      root.classList.add("is-playing");
      playButton.setAttribute("aria-pressed", "true");
      timer = window.setInterval(advance, 1450);
      renderPhase();
    }

    root.querySelector("[data-gpu-prev]").addEventListener("click", () => {
      markUserInteraction();
      stop();
      phase = Math.max(0, phase - 1);
      renderPhase();
    });
    root.querySelector("[data-gpu-next]").addEventListener("click", () => {
      markUserInteraction();
      stop();
      phase = phase >= phases.length - 1 ? 0 : phase + 1;
      renderPhase();
    });
    root.querySelector("[data-gpu-reset]").addEventListener("click", () => {
      markUserInteraction();
      stop();
      phase = 0;
      renderPhase();
    });
    playButton.addEventListener("click", () => {
      markUserInteraction();
      togglePlay();
    });

    if (!reducedMotion && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        if (userInteracted) return;
        autoStartTimeout = window.setTimeout(() => {
          autoStartTimeout = null;
          if (!userInteracted) togglePlay();
        }, 450);
      }, { threshold: 0.35 });
      observer.observe(root);
    }

    renderPhase();
  }

  function setupQuantizationLab() {
    const root = document.querySelector("[data-quantization-lab]");
    if (!root) return;

    const formats = {
      bf16: { label: "BF16", bytes: "2 bytes", formula: "175B × 2 bytes = 350 GB", memory: "≈ 350 GB", size: "350 GB", reduction: "Baseline arithmetic", fill: 100, gpus: 5 },
      int8: { label: "8-bit (INT8 or FP8)", bytes: "1 byte", formula: "175B × 1 byte = 175 GB", memory: "≈ 175 GB", size: "175 GB", reduction: "−50% weight bytes", fill: 50, gpus: 3 },
      int4: { label: "4-bit (INT4 or FP4)", bytes: "0.5 byte", formula: "175B × 0.5 byte = 87.5 GB", memory: "≈ 87.5 GB", size: "87.5 GB", reduction: "−75% weight bytes", fill: 25, gpus: 2 },
    };
    const storyPresets = [
      { format: "bf16", scope: "weights" },
      { format: "int8", scope: "weights" },
      { format: "int8", scope: "both" },
      { format: "int4", scope: "both" },
    ];
    let format = "bf16";
    let scope = "weights";

    function setText(selector, value) {
      const element = root.querySelector(selector);
      if (element) element.textContent = value;
    }

    function renderQuantization() {
      const selected = formats[format];
      const quantized = format !== "bf16";
      const quantizedActivations = quantized && scope === "both";
      root.dataset.quantFormat = format;
      root.dataset.quantScope = scope;
      setText("[data-quant-formula]", selected.formula);
      setText("[data-quant-memory]", selected.memory);
      setText("[data-quant-reduction]", selected.reduction);
      setText("[data-quant-selected-label]", `Selected · ${selected.label}`);
      setText("[data-quant-selected-size]", selected.size);
      setText("[data-quant-gpu-count]", `${selected.gpus} × 80 GB`);
      root.querySelector("[data-quant-memory-fill]").style.width = `${selected.fill}%`;
      root.querySelector("[data-quant-reduction]").classList.toggle("is-saving", quantized);

      const gpuList = root.querySelector("[data-quant-gpus]");
      gpuList.replaceChildren();
      for (let index = 1; index <= selected.gpus; index += 1) {
        const gpu = document.createElement("i");
        gpu.textContent = `GPU ${index}`;
        gpuList.append(gpu);
      }

      root.querySelectorAll("[data-quant-format-choice]").forEach((button) => {
        const active = button.dataset.quantFormatChoice === format;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      root.querySelectorAll("[data-quant-scope-choice]").forEach((button) => {
        const active = button.dataset.quantScopeChoice === scope;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      root.querySelectorAll("[data-quant-weight]").forEach((element) => element.classList.toggle("is-quantized", quantized));
      root.querySelectorAll("[data-quant-activation]").forEach((element) => element.classList.toggle("is-quantized", quantizedActivations));
      root.querySelector("[data-quant-activation-list]").classList.toggle("is-enabled", quantizedActivations);

      const activationFormat = !quantizedActivations ? "BF16" : format === "int4" ? "INT8 / FP8" : "INT8 / FP8";
      const weightFormat = format === "bf16" ? "BF16" : format === "int8" ? "INT8 / FP8" : "INT4 / FP4";
      setText("[data-quant-activation-format]", activationFormat);
      setText("[data-quant-op-activation]", `${activationFormat} activation`);
      setText("[data-quant-op-weight]", `${weightFormat} weight`);
      setText(
        "[data-quant-kernel]",
        !quantized ? "BF16 tensor-core matmul" : quantizedActivations ? (format === "int4" ? "W4A8 mixed-precision matmul" : "W8A8 / FP8 matmul") : "fused dequant + matmul",
      );
      setText(
        "[data-quant-activation-note]",
        quantizedActivations ? `Linear inputs use ${activationFormat}; outputs return to higher precision.` : "Currently kept in BF16.",
      );
    }

    function applyPreset(preset) {
      format = preset.format;
      scope = preset.scope;
      renderQuantization();
    }

    root.querySelectorAll("[data-quant-format-choice]").forEach((button) => button.addEventListener("click", () => {
      format = button.dataset.quantFormatChoice;
      if (format === "bf16") scope = "weights";
      renderQuantization();
    }));
    root.querySelectorAll("[data-quant-scope-choice]").forEach((button) => button.addEventListener("click", () => {
      scope = button.dataset.quantScopeChoice;
      if (scope === "both" && format === "bf16") format = "int8";
      renderQuantization();
    }));

    const stageObserver = new MutationObserver(() => {
      const preset = storyPresets[Number(document.body.dataset.stage)];
      if (preset) applyPreset(preset);
    });
    stageObserver.observe(document.body, { attributes: true, attributeFilter: ["data-stage"] });
    applyPreset(storyPresets[Number(document.body.dataset.stage)] || storyPresets[0]);
  }

  function setupSloLab() {
    const root = document.querySelector("[data-slo-lab]");
    if (!root) return;
    const control = root.querySelector("[data-slo-control]");
    const loadOutput = root.querySelector("[data-slo-load]");

    function setAll(selector, value) {
      root.querySelectorAll(selector).forEach((element) => { element.textContent = value; });
    }

    function setGate(name, passing) {
      const gate = root.querySelector(`[data-slo-gate="${name}"]`);
      if (!gate) return;
      gate.classList.toggle("is-pass", passing);
      gate.classList.toggle("is-fail", !passing);
      gate.querySelector("[data-slo-gate-result]").textContent = passing ? "passing" : "failing";
    }

    function renderSloLab() {
      const load = Number(control.value);
      const ttft = Math.round(120 + (load * load * 4));
      const tpot = Math.round(25 + (load * 2.7));
      const e2e = ttft + (tpot * 5);
      const throughput = Math.min(180, Math.round(load * 18));
      const attainment = load <= 6 ? 100 : Math.max(34, Math.round(100 - ((load - 6) * 11)));
      const goodput = (load * attainment / 100).toFixed(1);
      const ttftPassing = ttft <= 300;
      const tpotPassing = tpot <= 50;
      loadOutput.textContent = `${load} req/s`;
      setAll("[data-slo-ttft]", `${ttft} ms`);
      setAll("[data-slo-itl]", `${tpot} ms`);
      setAll("[data-slo-tpot]", `${tpot} ms/token`);
      setAll("[data-slo-e2e]", `${e2e} ms`);
      setAll("[data-slo-throughput]", `${throughput} tok/s`);
      setAll("[data-slo-attainment]", `${attainment}%`);
      setAll("[data-slo-goodput]", `${goodput} req/s`);
      const attainmentBar = root.querySelector(".slo-attainment i");
      if (attainmentBar) attainmentBar.style.setProperty("--attainment", `${attainment}%`);
      root.dataset.sloPressure = load <= 6 ? "healthy" : load <= 9 ? "warning" : "overloaded";
      setGate("ttft", ttftPassing);
      setGate("tpot", tpotPassing);
    }

    control.addEventListener("input", renderSloLab);
    renderSloLab();
  }

  steps.forEach((button, index) => button.addEventListener("click", () => selectStage(index)));
  previous.addEventListener("click", () => selectStage(stage - 1));
  next.addEventListener("click", () => selectStage(stage === lesson.stages.length - 1 ? 0 : stage + 1));
  document.querySelector(".concept-steps")?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const target = (stage + direction + lesson.stages.length) % lesson.stages.length;
    selectStage(target);
    steps[target].focus();
  });
  render();
  setupAutoregressiveSimulation();
  setupSpeculativeSimulation();
  setupGpuLayerAnimation();
  setupQuantizationLab();
  setupSloLab();
})();
