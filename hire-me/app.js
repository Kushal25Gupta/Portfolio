(() => {
  "use strict";

  const RECIPIENT_EMAIL = "kushal2510gupta@gmail.com";
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

  const form = document.querySelector("#hire-form");
  const submitButton = document.querySelector("#submit-button");
  const submitLabel = document.querySelector("#submit-label");
  const formStatus = document.querySelector("#form-status");
  const confirmationCard = document.querySelector("#confirmation-card");
  const confirmBadge = document.querySelector("#confirm-badge");
  const confirmTitle = document.querySelector("#confirm-title");
  const confirmCopy = document.querySelector("#confirm-copy");
  const confirmSummary = document.querySelector("#confirm-summary");
  const confirmMailto = document.querySelector("#confirm-mailto");
  const confirmCopyBtn = document.querySelector("#confirm-copy-btn");
  const sendAnotherBtn = document.querySelector("#send-another-btn");
  const copyEmailBtn = document.querySelector("#copy-email-btn");

  const conditionalSections = {
    "Full-Time Software Engineer": document.querySelector("#fulltime-fields"),
    "Japan / Relocation Opportunity": document.querySelector("#japan-fields"),
    "Contract / Technical Collaboration": document.querySelector("#contract-fields")
  };

  let lastPlainTextSummary = "";

  function toggleConditionalFields() {
    const selected = form?.querySelector('input[name="opportunityType"]:checked')?.value || "";
    Object.entries(conditionalSections).forEach(([key, section]) => {
      if (!section) return;
      section.hidden = key !== selected;
    });
  }

  form?.querySelectorAll('input[name="opportunityType"]').forEach((radio) => {
    radio.addEventListener("change", toggleConditionalFields);
  });

  function showFormStatus(message, isInfo = false) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.toggle("is-info", isInfo);
    formStatus.hidden = false;
  }

  function clearFormStatus() {
    if (!formStatus) return;
    formStatus.textContent = "";
    formStatus.hidden = true;
  }

  function buildPayload() {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const company = String(data.get("company") || "").trim();
    const role = String(data.get("role") || "").trim();
    const opportunityType = String(data.get("opportunityType") || "").trim();
    const timeline = String(data.get("timeline") || "").trim();
    const message = String(data.get("message") || "").trim();
    const honey = String(data.get("_honey") || "").trim();

    const extraDetails = [];
    if (opportunityType === "Full-Time Software Engineer") {
      const workMode = String(data.get("workMode") || "").trim();
      const teamFocus = String(data.get("teamFocus") || "").trim();
      if (workMode) extraDetails.push(`Work mode: ${workMode}`);
      if (teamFocus) extraDetails.push(`Focus: ${teamFocus}`);
    } else if (opportunityType === "Japan / Relocation Opportunity") {
      const city = String(data.get("japanCity") || "").trim();
      const visa = String(data.get("visaSupport") || "").trim();
      if (city) extraDetails.push(`City: ${city}`);
      if (visa) extraDetails.push(`Relocation/Visa: ${visa}`);
    } else if (opportunityType === "Contract / Technical Collaboration") {
      const area = String(data.get("projectArea") || "").trim();
      const duration = String(data.get("projectDuration") || "").trim();
      if (area) extraDetails.push(`Area: ${area}`);
      if (duration) extraDetails.push(`Duration: ${duration}`);
    }

    const subject = `[Portfolio Hire Me] ${company || name} — ${role || opportunityType || "Hiring Inquiry"}`;
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${company}`,
      role ? `Role / Team: ${role}` : null,
      `Opportunity: ${opportunityType}`,
      extraDetails.length ? `Details: ${extraDetails.join(" · ")}` : null,
      `Timeline: ${timeline}`,
      "",
      "Message:",
      message
    ].filter((line) => line !== null);

    return {
      name,
      email,
      company,
      role,
      opportunityType,
      extraDetails: extraDetails.join(" · "),
      timeline,
      message,
      honey,
      subject,
      plainText: bodyLines.join("\n"),
      mailtoUrl: `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`
    };
  }

  function validatePayload(payload) {
    if (!payload.name) return "Please enter your name.";
    if (!payload.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      return "Please enter a valid work email address.";
    }
    if (!payload.company) return "Please enter your company or organization name.";
    if (!payload.opportunityType) return "Please select an opportunity type.";
    if (!payload.timeline) return "Please select a hiring timeline.";
    if (!payload.message || payload.message.length < 5) {
      return "Please add a short message or role description.";
    }
    return "";
  }

  function renderConfirmation(payload, mode) {
    lastPlainTextSummary = payload.plainText;

    const rows = [
      ["From", `${payload.name} (${payload.email})`],
      ["Company", payload.role ? `${payload.company} · ${payload.role}` : payload.company],
      ["Opportunity", payload.extraDetails ? `${payload.opportunityType} (${payload.extraDetails})` : payload.opportunityType],
      ["Timeline", payload.timeline],
      ["Message", payload.message]
    ];

    confirmSummary.replaceChildren(
      ...rows.map(([label, value]) => {
        const div = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        div.append(dt, dd);
        return div;
      })
    );

    confirmMailto.href = payload.mailtoUrl;

    if (mode === "sent") {
      confirmBadge.textContent = "✓ Inquiry Sent";
      confirmBadge.classList.remove("is-warn");
      confirmTitle.textContent = "Your inquiry is on its way to Kushal.";
      confirmCopy.innerHTML = `Thanks, <strong>${escapeHtml(payload.name)}</strong> — your details have been dispatched to <strong>${RECIPIENT_EMAIL}</strong>. Expect a reply within 24 hours.`;
      confirmMailto.hidden = true;
    } else if (mode === "activation") {
      confirmBadge.textContent = "Activation Required Once";
      confirmBadge.classList.add("is-warn");
      confirmTitle.textContent = "One-time inbox verification triggered.";
      confirmCopy.innerHTML = `FormSubmit sent a one-time activation link to <strong>${RECIPIENT_EMAIL}</strong> for this host. You can also send your message immediately using the pre-filled email button below.`;
      confirmMailto.hidden = false;
    } else {
      confirmBadge.textContent = "Ready via Email App";
      confirmBadge.classList.add("is-warn");
      confirmTitle.textContent = "Send directly from your email client.";
      confirmCopy.innerHTML = `Automated delivery couldn't reach the mail relay from this network. Click below to open a pre-filled email to <strong>${RECIPIENT_EMAIL}</strong> or copy your inquiry summary.`;
      confirmMailto.hidden = false;
    }

    form.hidden = true;
    confirmationCard.hidden = false;
    confirmationCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormStatus();

    const payload = buildPayload();
    if (payload.honey) {
      renderConfirmation(payload, "sent");
      return;
    }

    const validationError = validatePayload(payload);
    if (validationError) {
      showFormStatus(validationError);
      return;
    }

    submitButton.disabled = true;
    submitLabel.textContent = "Sending inquiry…";

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          company: payload.company,
          role: payload.role || "Not specified",
          opportunity_type: payload.opportunityType,
          details: payload.extraDetails || "None specified",
          timeline: payload.timeline,
          message: payload.message,
          _replyto: payload.email,
          _subject: payload.subject,
          _template: "table"
        })
      });

      const result = await response.json().catch(() => ({}));
      const succeeded = response.ok && (result.success === true || result.success === "true");
      const needsActivation = typeof result.message === "string" && /activat/i.test(result.message);

      if (succeeded) {
        renderConfirmation(payload, "sent");
      } else if (needsActivation) {
        renderConfirmation(payload, "activation");
      } else {
        renderConfirmation(payload, "fallback");
      }
    } catch {
      renderConfirmation(payload, "fallback");
    } finally {
      submitButton.disabled = false;
      submitLabel.textContent = "Send inquiry to Kushal";
    }
  });

  sendAnotherBtn?.addEventListener("click", () => {
    form.reset();
    toggleConditionalFields();
    clearFormStatus();
    confirmationCard.hidden = true;
    form.hidden = false;
    document.querySelector("#sender-name")?.focus();
  });

  async function copyText(text, button, defaultLabel) {
    try {
      await navigator.clipboard.writeText(text);
      button.classList.add("is-copied");
      const original = button.innerHTML;
      button.textContent = "Copied ✓";
      window.setTimeout(() => {
        button.classList.remove("is-copied");
        button.innerHTML = original || defaultLabel;
      }, 2000);
    } catch {
      window.prompt("Copy to clipboard:", text);
    }
  }

  copyEmailBtn?.addEventListener("click", () => {
    copyText(RECIPIENT_EMAIL, copyEmailBtn, "Copy Email");
  });

  confirmCopyBtn?.addEventListener("click", () => {
    copyText(lastPlainTextSummary, confirmCopyBtn, "Copy inquiry summary");
  });
})();
