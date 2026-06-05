/**
 * Android Gaming Compatibility Checker
 *
 * Offline utility that estimates Android gaming suitability from RAM,
 * Android version, and available storage. All logic runs locally in the
 * browser popup — no network calls, no storage, no user data collection.
 */

(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Scoring engine (runs entirely client-side)
  // ---------------------------------------------------------------------------

  const RAM_SCORES = Object.freeze({
    2: 20,
    3: 35,
    4: 50,
    6: 70,
    8: 85,
    12: 95,
    16: 100,
  });

  const ANDROID_SCORES = Object.freeze({
    8: 20,
    9: 35,
    10: 50,
    11: 65,
    12: 80,
    13: 90,
  });

  /** Returns a score for the given Android major version (14+ = 100). */
  function getAndroidScore(version) {
    const v = parseInt(version, 10);
    if (v >= 14) return 100;
    return ANDROID_SCORES[v] ?? 0;
  }

  /** Returns a score based on available storage in gigabytes. */
  function getStorageScore(gb) {
    if (gb < 5) return 10;
    if (gb < 10) return 30;
    if (gb < 20) return 60;
    if (gb < 50) return 85;
    return 100;
  }

  /**
   * Computes component scores and the rounded average (0–100).
   * @param {number} ramGb
   * @param {string|number} androidVersion
   * @param {number} storageGb
   */
  function calculateScore(ramGb, androidVersion, storageGb) {
    const ramScore = RAM_SCORES[ramGb] ?? 0;
    const androidScore = getAndroidScore(androidVersion);
    const storageScore = getStorageScore(storageGb);
    const finalScore = Math.round((ramScore + androidScore + storageScore) / 3);
    return { finalScore, ramScore, androidScore, storageScore };
  }

  // ---------------------------------------------------------------------------
  // Rating tiers (performance, gaming badge, graphics)
  // ---------------------------------------------------------------------------

  const PERFORMANCE_TIERS = Object.freeze([
    { max: 39, level: "Poor", className: "poor" },
    { max: 59, level: "Basic", className: "basic" },
    { max: 79, level: "Good", className: "good" },
    { max: 100, level: "Excellent", className: "excellent" },
  ]);

  const GAMING_TIERS = Object.freeze([
    { max: 39, name: "Bronze Gamer", className: "bronze", icon: "B" },
    { max: 59, name: "Silver Gamer", className: "silver", icon: "S" },
    { max: 79, name: "Gold Gamer", className: "gold", icon: "G" },
    { max: 100, name: "Elite Gamer", className: "elite", icon: "E" },
  ]);

  const GRAPHICS_LEVELS = Object.freeze([
    { max: 39, level: "Low Graphics", className: "graphics-low" },
    { max: 59, level: "Medium Graphics", className: "graphics-medium" },
    { max: 79, level: "High Graphics", className: "graphics-high" },
    { max: 100, level: "Ultra Graphics", className: "graphics-ultra" },
  ]);

  /** Resolves the first matching tier for a numeric score. */
  function resolveTier(tiers, score) {
    return tiers.find((t) => score <= t.max) ?? tiers[tiers.length - 1];
  }

  // ---------------------------------------------------------------------------
  // Optimization tips (context-aware, generated locally)
  // ---------------------------------------------------------------------------

  const BASE_TIPS = Object.freeze([
    "Restart your device before gaming for smoother performance.",
  ]);

  const CONDITIONAL_TIPS = Object.freeze([
    {
      test: (input) => input.ram <= 4,
      text: "Close background apps to free up RAM before launching games.",
    },
    {
      test: (input) => input.storage < 20,
      text: "Free up storage space — keep at least 20 GB available for games.",
    },
    {
      test: (input) => input.storage < 10,
      text: "Remove unused apps and clear cache to recover storage quickly.",
    },
    {
      test: (input) => parseInt(input.androidVersion, 10) < 12,
      text: "Update your Android version for better performance and security.",
    },
    {
      test: (input) => input.ram <= 6,
      text: "Lower in-game graphics settings to reduce lag on your device.",
    },
    {
      test: (input) => input.finalScore >= 60,
      text: "Enable Game Mode or performance mode if your device supports it.",
    },
    {
      test: (input) => input.finalScore < 60,
      text: "Stick to lightweight or older titles for the best experience.",
    },
    {
      test: () => true,
      text: "Keep your device charged or plugged in during long gaming sessions.",
    },
  ]);

  /**
   * Builds a deduplicated list of optimization tips from device inputs.
   * @param {{ ram: number, androidVersion: string, storage: number, finalScore: number }} input
   */
  function generateTips(input) {
    const tips = [...BASE_TIPS];
    const seen = new Set(tips);

    for (const rule of CONDITIONAL_TIPS) {
      if (rule.test(input) && !seen.has(rule.text)) {
        tips.push(rule.text);
        seen.add(rule.text);
      }
    }

    return tips.slice(0, 6);
  }

  // ---------------------------------------------------------------------------
  // DOM references
  // ---------------------------------------------------------------------------

  const form = document.getElementById("checker-form");
  const ramSelect = document.getElementById("ram");
  const androidSelect = document.getElementById("android-version");
  const storageInput = document.getElementById("storage");
  const storageField = storageInput.closest(".field");
  const resetBtn = document.getElementById("reset-btn");
  const guideBtn = document.getElementById("guide-btn");
  const resultsSection = document.getElementById("results");
  const scoreNumber = document.getElementById("score-number");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");
  const progressPercent = document.getElementById("progress-percent");
  const performanceLevel = document.getElementById("performance-level");
  const tierBadge = document.getElementById("tier-badge");
  const tierIcon = document.getElementById("tier-icon");
  const tierName = document.getElementById("tier-name");
  const tierCard = document.getElementById("card-tier");
  const graphicsLevel = document.getElementById("graphics-level");
  const tipsList = document.getElementById("tips-list");

  // Optional external resource — extension works fully without clicking this.
  const GUIDES_URL = "https://gtasanad.org";

  // ---------------------------------------------------------------------------
  // UI rendering
  // ---------------------------------------------------------------------------

  /** Animates the progress bar from 0 to the target score. */
  function animateProgress(score, performanceClass) {
    progressFill.style.width = "0%";
    progressPercent.textContent = "0%";
    progressFill.className = "progress-fill " + performanceClass;
    progressBar.setAttribute("aria-valuenow", "0");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        progressFill.style.width = score + "%";
        progressPercent.textContent = score + "%";
        progressBar.setAttribute("aria-valuenow", String(score));
      });
    });
  }

  /** Renders optimization tips as a list. */
  function renderTips(tips) {
    tipsList.innerHTML = "";
    tips.forEach((tip) => {
      const li = document.createElement("li");
      li.textContent = tip;
      tipsList.appendChild(li);
    });
  }

  /**
   * Displays the full results card.
   * @param {number} score
   * @param {{ ram: number, androidVersion: string, storage: number }} deviceInput
   */
  function displayResults(score, deviceInput) {
    const performance = resolveTier(PERFORMANCE_TIERS, score);
    const gamingTier = resolveTier(GAMING_TIERS, score);
    const graphics = resolveTier(GRAPHICS_LEVELS, score);
    const tips = generateTips({ ...deviceInput, finalScore: score });

    resultsSection.classList.remove("hidden");
    resultsSection.classList.remove("animate");
    void resultsSection.offsetWidth;
    resultsSection.classList.add("animate");

    scoreNumber.textContent = String(score);
    animateProgress(score, performance.className);

    performanceLevel.textContent = performance.level;
    performanceLevel.className = "metric-value " + performance.className;

    tierIcon.textContent = gamingTier.icon;
    tierIcon.className = "tier-icon " + gamingTier.className;
    tierName.textContent = gamingTier.name;
    tierName.className = "tier-name " + gamingTier.className;
    tierCard.className = "metric-card tier-card tier-" + gamingTier.className;

    graphicsLevel.textContent = graphics.level;
    graphicsLevel.className = "metric-value " + graphics.className;

    renderTips(tips);
  }

  /** Clears all inputs and hides the results panel. */
  function resetForm() {
    form.reset();
    storageField.classList.remove("invalid");
    resultsSection.classList.add("hidden");

    scoreNumber.textContent = "0";
    progressFill.style.width = "0%";
    progressPercent.textContent = "0%";
    progressFill.className = "progress-fill";
    progressBar.setAttribute("aria-valuenow", "0");

    performanceLevel.textContent = "—";
    performanceLevel.className = "metric-value";

    tierIcon.textContent = "";
    tierIcon.className = "tier-icon";
    tierName.textContent = "—";
    tierName.className = "tier-name";
    tierCard.className = "metric-card tier-card";

    graphicsLevel.textContent = "—";
    graphicsLevel.className = "metric-value";

    tipsList.innerHTML = "";
  }

  /** Validates form inputs; returns parsed values or null. */
  function parseInputs() {
    const ram = parseInt(ramSelect.value, 10);
    const androidVersion = androidSelect.value;
    const storage = parseFloat(storageInput.value);

    if (!ram || !androidVersion || Number.isNaN(storage) || storage < 0) {
      storageField.classList.add("invalid");
      storageInput.focus();
      return null;
    }

    storageField.classList.remove("invalid");
    return { ram, androidVersion, storage };
  }

  // ---------------------------------------------------------------------------
  // Event listeners
  // ---------------------------------------------------------------------------

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = parseInputs();
    if (!input) return;

    const { finalScore } = calculateScore(input.ram, input.androidVersion, input.storage);
    displayResults(finalScore, input);
  });

  resetBtn.addEventListener("click", resetForm);

  storageInput.addEventListener("input", () => {
    storageField.classList.remove("invalid");
  });

  // Opens an external site only when the user explicitly clicks the button.
  // Uses window.open — no Chrome permissions required.
  guideBtn.addEventListener("click", () => {
    window.open(GUIDES_URL, "_blank", "noopener,noreferrer");
  });
})();
