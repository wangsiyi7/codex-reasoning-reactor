import { BUDGET_SCOPES, CODEX_MODELS, ENERGY_LEVELS } from "./energy-spec.mjs";

const INSTALLER_VERSION = "0.1.0";

export function buildInjectionExpression(assetUrls) {
  const payload = {
    version: INSTALLER_VERSION,
    models: CODEX_MODELS.map((model) => ({
      ...model,
      imageUrl: assetUrls[model.image],
      lowImageUrl: assetUrls[model.lowImage],
      trailUrl: assetUrls[model.trail],
    })),
    levels: ENERGY_LEVELS.map((level) => ({
      ...level,
      imageUrl: level.image ? assetUrls[level.image] : null,
    })),
    scopes: BUDGET_SCOPES,
  };

  return `(${installCodexEnergySelector.toString()})(${JSON.stringify(payload)})`;
}

function installCodexEnergySelector(payload) {
  const STYLE_ID = "codex-reasoning-energy-style";
  const ROOT_MARKER = "data-codex-energy-installed";
  const delay = (milliseconds) =>
    new Promise((resolve) => window.setTimeout(resolve, milliseconds));

  const css = String.raw`
    :root[${ROOT_MARKER}] {
      --codex-energy-accent: #21dcff;
      --codex-energy-accent-soft: #94efff;
      --codex-energy-glow: rgba(20, 210, 255, 0.62);
    }

    [data-codex-energy-menu="true"] {
      width: min(372px, calc(100vw - 20px)) !important;
      min-width: min(372px, calc(100vw - 20px)) !important;
      overflow: hidden !important;
      padding: 5px !important;
      border: 1px solid color-mix(in srgb, var(--codex-energy-accent) 44%, #263140) !important;
      border-radius: 18px !important;
      color: #122033 !important;
      background:
        radial-gradient(circle at 82% 6%, color-mix(in srgb, var(--codex-energy-glow) 24%, transparent), transparent 42%),
        linear-gradient(145deg, rgba(255, 255, 255, .98), rgba(240, 246, 253, .96)) !important;
      box-shadow:
        0 14px 38px rgba(38, 67, 101, .18),
        0 0 28px color-mix(in srgb, var(--codex-energy-glow) 22%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, .86) !important;
      backdrop-filter: blur(20px) saturate(1.2) !important;
      transition: border-color 650ms cubic-bezier(.2,.8,.2,1), box-shadow 650ms cubic-bezier(.2,.8,.2,1) !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] {
      height: 164px !important;
      min-height: 164px !important;
      overflow: hidden !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-panel="true"],
    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-simple="true"] {
      height: 164px !important;
      min-height: 164px !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-track="true"] {
      position: relative !important;
      display: block !important;
      height: 164px !important;
      min-height: 164px !important;
      transform: none !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-panel="true"] {
      position: absolute !important;
      inset: 0 0 auto !important;
      display: block !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-track="true"] > [data-active] {
      display: none !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-track="true"] > [data-codex-energy-panel="true"] {
      display: block !important;
      opacity: 1 !important;
      visibility: visible !important;
      pointer-events: auto !important;
      transform: none !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-simple="true"] {
      position: relative !important;
      overflow: hidden !important;
      border-radius: 14px !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-reasoning-slider="true"] {
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      margin: -1px !important;
      padding: 0 !important;
      clip: rect(0 0 0 0) !important;
      clip-path: inset(50%) !important;
      overflow: hidden !important;
      white-space: nowrap !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-model-picker-power-slider=""] {
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      overflow: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-controls="true"] {
      display: none !important;
    }

    [data-codex-energy-shell="true"][data-codex-energy-display="energy"] [data-codex-energy-original-hint="true"] {
      display: none !important;
    }

    .codex-energy-selector {
      --energy-index: 1;
      --energy-progress: 20%;
      position: absolute;
      inset: 0;
      z-index: 2;
      display: grid;
      grid-template-rows: 30px 92px 42px;
      overflow: hidden;
      padding: 0 10px;
      font-family: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace;
      color: #122033;
      isolation: isolate;
    }

    .codex-energy-selector::before {
      position: absolute;
      inset: 0;
      z-index: -2;
      content: "";
      background:
        radial-gradient(circle at 83% 46%, color-mix(in srgb, var(--codex-energy-glow) 36%, transparent), transparent 35%),
        linear-gradient(100deg, rgba(79,140,255,.07), transparent 34% 68%, rgba(243,111,37,.06));
      opacity: .92;
      transition: background 650ms cubic-bezier(.2,.8,.2,1);
    }

    .codex-energy-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 2px 3px 0;
      color: var(--codex-energy-accent-soft);
      font-size: 8px;
      font-weight: 720;
      letter-spacing: .14em;
      text-transform: uppercase;
    }

    .codex-energy-kicker {
      color: rgba(55, 78, 106, .62);
      font-size: 7px;
      letter-spacing: .12em;
    }

    .codex-energy-models {
      display: flex;
      min-width: 0;
      align-items: center;
      gap: 3px;
    }

    .codex-energy-model {
      min-width: 58px;
      height: 24px;
      padding: 0 8px;
      border: 1px solid rgba(221, 233, 246, .12);
      border-radius: 999px;
      color: rgba(48, 70, 96, .64);
      background: rgba(255, 255, 255, .6);
      font: inherit;
      font-size: 7px;
      font-weight: 760;
      letter-spacing: .12em;
      cursor: pointer;
      transition: color 250ms ease, border-color 250ms ease, background 250ms ease, box-shadow 250ms ease;
    }

    .codex-energy-model:hover,
    .codex-energy-model[aria-checked="true"] {
      border-color: color-mix(in srgb, var(--codex-energy-accent) 54%, transparent);
      color: #10233a;
      background: color-mix(in srgb, var(--codex-energy-accent-soft) 52%, white);
      box-shadow: 0 0 12px color-mix(in srgb, var(--codex-energy-glow) 28%, transparent);
    }

    .codex-energy-model:focus-visible {
      outline: 2px solid var(--codex-energy-accent);
      outline-offset: 1px;
    }

    .codex-energy-header strong {
      margin-left: auto;
      color: #14243a;
      font-size: 10px;
      letter-spacing: .12em;
    }

    .codex-energy-header small {
      display: none;
    }

    .codex-energy-stage {
      position: relative;
      min-width: 0;
      overflow: hidden;
      border: 1px solid color-mix(in srgb, var(--codex-energy-accent) 24%, rgba(255,255,255,.08));
      border-radius: 12px;
      background:
        radial-gradient(ellipse at 72% 50%, color-mix(in srgb, var(--codex-energy-glow) 24%, transparent), transparent 56%),
        linear-gradient(115deg, rgba(226, 238, 250, .9), rgba(251, 247, 244, .82));
      box-shadow: inset 0 0 26px rgba(75, 110, 151, .11), 0 0 22px color-mix(in srgb, var(--codex-energy-glow) 13%, transparent);
    }

    .codex-energy-stage::before {
      position: absolute;
      inset: -35% -10%;
      z-index: 0;
      content: "";
      background: radial-gradient(ellipse at 50% 50%, color-mix(in srgb, var(--codex-energy-glow) 30%, transparent), transparent 60%);
      opacity: .72;
      transform: translateX(-12%) scale(.94);
      animation: codex-energy-aurora 3.4s ease-in-out infinite alternate;
      pointer-events: none;
    }

    .codex-energy-stage::after {
      position: absolute;
      inset: 6px;
      z-index: 0;
      border: 1px solid rgba(255,255,255,.045);
      border-radius: 9px;
      content: "";
      pointer-events: none;
    }

    .codex-energy-rail {
      position: absolute;
      top: 50%;
      right: 38px;
      left: 38px;
      z-index: 1;
      height: 50px;
      transform: translateY(-50%);
    }

    .codex-energy-baseline {
      position: absolute;
      top: 50%;
      right: 0;
      left: 0;
      height: 2px;
      overflow: visible;
      border-radius: 999px;
      background: rgba(83, 112, 145, .2);
      box-shadow: 0 0 9px rgba(121, 154, 190, .18);
      transform: translateY(-50%);
    }

    .codex-energy-fill {
      position: absolute;
      top: 50%;
      left: 0;
      width: var(--energy-progress);
      height: 34px;
      overflow: hidden;
      border: 1px solid color-mix(in srgb, var(--codex-energy-accent) 52%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--codex-energy-glow) 21%, rgba(255,255,255,.62));
      box-shadow:
        inset 0 0 14px color-mix(in srgb, var(--codex-energy-glow) 28%, transparent),
        0 0 14px color-mix(in srgb, var(--codex-energy-glow) 34%, transparent);
      transform: translateY(-50%);
      filter: drop-shadow(0 0 7px var(--codex-energy-glow));
      transition:
        width 650ms cubic-bezier(.2,.8,.2,1),
        border-color 650ms cubic-bezier(.2,.8,.2,1),
        background 650ms cubic-bezier(.2,.8,.2,1),
        filter 650ms cubic-bezier(.2,.8,.2,1);
    }

    .codex-energy-fill img {
      position: absolute;
      top: 50%;
      left: 0;
      width: 100%;
      min-width: 326px;
      height: 34px;
      object-fit: fill;
      mix-blend-mode: screen;
      transform: translateY(-50%);
      opacity: .92;
      transition: opacity 350ms ease;
      animation: codex-energy-current 2.4s ease-in-out infinite alternate;
    }

    .codex-energy-fill::after {
      position: absolute;
      inset: 0;
      content: "";
      border-radius: inherit;
      background: linear-gradient(100deg, transparent 0 38%, rgba(255,255,255,.72) 48%, transparent 58% 100%);
      mix-blend-mode: screen;
      transform: translateX(-110%);
      animation: codex-energy-sweep 2.2s ease-in-out infinite;
      pointer-events: none;
    }

    .codex-energy-ticks {
      position: absolute;
      inset: 0;
      z-index: 3;
    }

    .codex-energy-tick {
      position: absolute;
      top: 50%;
      display: grid;
      width: 44px;
      height: 44px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      place-items: center;
      color: rgba(55, 78, 106, .62);
      background: transparent;
      cursor: pointer;
      transform: translate(-50%, -50%);
    }

    .codex-energy-tick::before {
      width: 7px;
      height: 7px;
      border: 1px solid rgba(214, 229, 245, .36);
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 0 0 3px rgba(241, 246, 251, .9);
      content: "";
      transition: border-color 250ms ease, box-shadow 250ms ease, transform 250ms ease;
    }

    .codex-energy-tick:hover::before,
    .codex-energy-tick[aria-checked="true"]::before {
      border-color: var(--codex-energy-accent);
      box-shadow: 0 0 0 3px rgba(255,255,255,.92), 0 0 13px var(--codex-energy-glow);
      transform: scale(1.28);
    }

    .codex-energy-tick:focus-visible {
      outline: 2px solid var(--codex-energy-accent);
      outline-offset: -4px;
    }

    .codex-energy-tick span {
      position: absolute;
      top: 32px;
      opacity: 0;
      font-size: 8px;
      pointer-events: none;
    }

    .codex-energy-orb {
      position: absolute;
      top: 50%;
      left: var(--energy-progress);
      z-index: 4;
      width: 70px;
      height: 70px;
      overflow: hidden;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      filter: drop-shadow(0 0 12px var(--codex-energy-glow));
      pointer-events: none;
      transition: left 650ms cubic-bezier(.2,.8,.2,1), filter 650ms cubic-bezier(.2,.8,.2,1);
    }

    .codex-energy-orb::after {
      position: absolute;
      inset: 7px;
      border: 1px solid color-mix(in srgb, var(--codex-energy-accent) 48%, transparent);
      border-radius: 50%;
      content: "";
      opacity: .52;
      box-shadow: 0 0 20px var(--codex-energy-glow);
      animation: codex-energy-breathe 2.8s ease-in-out infinite;
    }

    .codex-energy-orb img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      object-position: center;
      mix-blend-mode: multiply;
      transform: scale(1.58);
      transition: opacity 240ms ease, transform 650ms cubic-bezier(.2,.8,.2,1);
    }

    .codex-energy-selector[data-level="low"] .codex-energy-orb img {
      transform: scale(1.95);
    }

    .codex-energy-selector[data-level="medium"] .codex-energy-orb img {
      transform: scale(1.72);
    }

    .codex-energy-selector[data-level="ultra"] .codex-energy-orb img {
      transform: scale(1.24);
    }

    .codex-energy-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px 2px 2px;
    }

    .codex-energy-readout {
      display: grid;
      width: 100%;
      min-width: 0;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px;
      transition: border-color 650ms cubic-bezier(.2,.8,.2,1), background 650ms cubic-bezier(.2,.8,.2,1);
    }

    .codex-energy-metric {
      min-width: 0;
      padding: 4px 5px 3px;
      border: 1px solid rgba(55, 88, 126, .12);
      border-radius: 9px;
      background: rgba(255,255,255,.58);
    }

    .codex-energy-metric small,
    .codex-energy-metric b {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .codex-energy-metric small {
      color: rgba(55, 78, 106, .58);
      font-size: 6px;
      font-weight: 760;
      letter-spacing: .08em;
    }

    .codex-energy-metric b {
      margin-top: 1px;
      color: #122033;
      font-size: 8px;
      font-weight: 790;
    }

    [data-codex-energy-trigger="true"] {
      --trigger-energy-accent: var(--codex-energy-accent);
      --trigger-energy-glow: var(--codex-energy-glow);
      border-color: color-mix(in srgb, var(--trigger-energy-accent) 35%, transparent) !important;
      background: color-mix(in srgb, var(--trigger-energy-glow) 9%, transparent) !important;
      box-shadow: 0 0 18px color-mix(in srgb, var(--trigger-energy-glow) 20%, transparent) !important;
      transition: border-color 500ms ease, background 500ms ease, box-shadow 500ms ease !important;
    }

    @keyframes codex-energy-breathe {
      0%, 100% { opacity: .32; transform: scale(.92); }
      50% { opacity: .76; transform: scale(1.05); }
    }

    @keyframes codex-energy-aurora {
      from { opacity: .46; transform: translateX(-12%) scale(.94); }
      to { opacity: .92; transform: translateX(12%) scale(1.08); }
    }

    @keyframes codex-energy-current {
      from { filter: brightness(.92) saturate(.92); opacity: .74; }
      to { filter: brightness(1.3) saturate(1.22); opacity: 1; }
    }

    @keyframes codex-energy-sweep {
      0%, 18% { transform: translateX(-110%); opacity: 0; }
      42% { opacity: .9; }
      72%, 100% { transform: translateX(110%); opacity: 0; }
    }

    @keyframes codex-energy-orbit {
      from { transform: scale(1.24) rotate(0deg); }
      to { transform: scale(1.24) rotate(360deg); }
    }

    .codex-energy-selector[data-level="ultra"] .codex-energy-orb img {
      animation: codex-energy-orbit 14s linear infinite;
    }

    @media (max-width: 520px) {
      [data-codex-energy-menu="true"] {
        width: calc(100vw - 16px) !important;
        min-width: calc(100vw - 16px) !important;
      }

      .codex-energy-selector {
        padding-right: 10px;
        padding-left: 10px;
      }

      .codex-energy-rail {
        right: 45px;
        left: 45px;
      }

      .codex-energy-orb { width: 66px; height: 66px; }

      .codex-energy-readout {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      [data-codex-energy-menu="true"],
      .codex-energy-fill,
      .codex-energy-orb,
      .codex-energy-orb img,
      .codex-energy-readout,
      .codex-energy-tick::before {
        transition-duration: 0.01ms !important;
      }

      .codex-energy-orb::after {
        animation: none !important;
      }

      .codex-energy-stage::before,
      .codex-energy-fill::after,
      .codex-energy-fill img,
      .codex-energy-selector[data-level="ultra"] .codex-energy-orb img {
        animation: none !important;
      }
    }
  `;

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = css;
  document.documentElement.setAttribute(ROOT_MARKER, payload.version);
  document
    .querySelectorAll('[data-codex-energy-controls="true"]')
    .forEach((element) => element.removeAttribute("data-codex-energy-controls"));
  document
    .querySelectorAll('[data-codex-energy-original-hint="true"]')
    .forEach((element) =>
      element.removeAttribute("data-codex-energy-original-hint"),
    );

  function getNativeActions(sliderRoot) {
    const fiberKey = Object.keys(sliderRoot).find((key) =>
      key.startsWith("__reactFiber"),
    );
    let fiber = fiberKey ? sliderRoot[fiberKey] : null;
    let selectPower = null;
    let selectServiceTier = null;
    let selectedServiceTier = null;
    let toggleMenuView = null;

    while (fiber) {
      const props = fiber.memoizedProps;
      if (
        !selectPower &&
        typeof props?.onSelectPower === "function" &&
        Array.isArray(props?.powerSelections) &&
        !Array.isArray(props?.serviceTierOptions)
      ) {
        selectPower = props.onSelectPower;
      }
      if (
        !selectServiceTier &&
        typeof props?.onSelectServiceTier === "function" &&
        Array.isArray(props?.serviceTierOptions)
      ) {
        selectServiceTier = props.onSelectServiceTier;
        selectedServiceTier = props.selectedServiceTier;
      }
      if (!toggleMenuView && typeof props?.onToggleMenuView === "function") {
        toggleMenuView = props.onToggleMenuView;
      }
      fiber = fiber.return;
    }

    return {
      selectPower,
      selectServiceTier,
      selectedServiceTier,
      toggleMenuView,
    };
  }

  function getDirectMenuItems(sliderRoot) {
    const menu = sliderRoot.closest('[role="menu"]');
    return menu
      ? [...menu.querySelectorAll('[role="menuitem"]')].filter(
          (item) => item.closest('[role="menu"]') === menu,
        )
      : [];
  }

  function getSelectedServiceTier(sliderRoot) {
    const speedText = getDirectMenuItems(sliderRoot).at(-1)?.innerText || "";
    if (speedText.includes("快速") || /\bfast\b/i.test(speedText)) {
      return "priority";
    }
    if (speedText.includes("标准") || /\bstandard\b/i.test(speedText)) {
      return null;
    }
    return getNativeActions(sliderRoot).selectedServiceTier;
  }

  function getNativeState(sliderRoot) {
    const menu = sliderRoot.closest('[role="menu"]');
    const directItems = getDirectMenuItems(sliderRoot);
    const triggerText = getTrigger()?.innerText?.trim() || "";
    const modelText =
      menu
        ?.querySelector("[data-model-picker-model-row]")
        ?.closest('[role="menuitem"]')?.innerText ||
      directItems.at(-3)?.innerText ||
      triggerText ||
      "";
    const triggerReasoningText = triggerText.split("\n").slice(1).join(" ").trim();
    const reasoningText = triggerReasoningText || directItems.at(-2)?.innerText || "";

    const model =
      payload.models.find((candidate) =>
        modelText.includes(candidate.displayLabel),
      ) || payload.models.at(-1);

    const matchOrder = ["max", "xhigh", "low", "medium", "high"];
    let level = payload.levels.find((candidate) => candidate.key === "medium");
    for (const key of matchOrder) {
      const candidate = payload.levels.find((item) => item.key === key);
      if (
        candidate?.localizedLabels.some((label) =>
          reasoningText.trim().toLowerCase().endsWith(label.toLowerCase()),
        )
      ) {
        level = candidate;
        break;
      }
    }

    if (level.key === "xhigh" && getSelectedServiceTier(sliderRoot) === "priority") {
      level = payload.levels.find((candidate) => candidate.key === "ultra");
    }

    return { model, level };
  }

  function getTrigger() {
    return [...document.querySelectorAll("button")].find((button) => {
      const text = button.innerText?.trim() || "";
      return (
        payload.models.some((model) => text.includes(model.displayLabel)) &&
        text.split("\n").length >= 2
      );
    });
  }

  function setGlobalTheme(level) {
    document.documentElement.style.setProperty("--codex-energy-accent", level.accent);
    document.documentElement.style.setProperty(
      "--codex-energy-accent-soft",
      level.accentSoft,
    );
    document.documentElement.style.setProperty("--codex-energy-glow", level.glow);
    const trigger = getTrigger();
    if (trigger) {
      trigger.setAttribute("data-codex-energy-trigger", "true");
      trigger.style.setProperty("--trigger-energy-accent", level.accent);
      trigger.style.setProperty("--trigger-energy-glow", level.glow);
    }
  }

  async function applyNativeSelection(sliderRoot, model, level) {
    const { selectPower } = getNativeActions(sliderRoot);
    if (!selectPower) return false;

    const nativeEffort =
      level.key === "ultra"
        ? model.key === "luna"
          ? "xhigh"
          : "ultra"
        : level.reasoningEffort;
    selectPower({ model: model.value, reasoningEffort: nativeEffort });
    await delay(240);

    const targetTier = level.key === "ultra" ? "priority" : null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const currentSlider =
        document.querySelector('[data-model-picker-power-slider=""]') ||
        sliderRoot;
      if (getSelectedServiceTier(currentSlider) === targetTier) break;
      getNativeActions(currentSlider).selectServiceTier?.(targetTier);
      await delay(260);
    }
    return true;
  }

  async function selectVisualLevel(scene, sliderRoot, visualIndex) {
    const model =
      payload.models.find((candidate) => candidate.key === scene.dataset.modelKey) ||
      payload.models.at(-1);
    const level = payload.levels[visualIndex];
    scene.dataset.pending = "true";
    updateScene(scene, sliderRoot, { model, level });
    await applyNativeSelection(sliderRoot, model, level);
    await delay(110);
    delete scene.dataset.pending;
    const activeSlider =
      document.querySelector('[data-model-picker-power-slider=""]') || sliderRoot;
    const activeScene =
      document.querySelector(".codex-energy-selector") || scene;
    delete activeScene.dataset.pending;
    updateScene(activeScene, activeSlider, { model, level });
  }

  async function selectModel(scene, sliderRoot, modelIndex) {
    const model = payload.models[modelIndex];
    const level =
      payload.levels.find((candidate) => candidate.key === scene.dataset.levelKey) ||
      payload.levels[1];
    scene.dataset.pending = "true";
    updateScene(scene, sliderRoot, { model, level });
    await applyNativeSelection(sliderRoot, model, level);
    await delay(110);
    delete scene.dataset.pending;
    const activeSlider =
      document.querySelector('[data-model-picker-power-slider=""]') || sliderRoot;
    const activeScene =
      document.querySelector(".codex-energy-selector") || scene;
    delete activeScene.dataset.pending;
    updateScene(activeScene, activeSlider, { model, level });
  }

  function createScene(sliderRoot) {
    const scene = document.createElement("section");
    scene.className = "codex-energy-selector";
    scene.setAttribute("aria-label", "Codex 模型与推理能量档位");

    const header = document.createElement("div");
    header.className = "codex-energy-header";
    header.innerHTML =
      '<span class="codex-energy-kicker">MODEL</span><div class="codex-energy-models" role="radiogroup" aria-label="Codex 5.6 模型"></div><strong data-energy-counter>2/6</strong>';

    const modelGroup = header.querySelector(".codex-energy-models");
    payload.models.forEach((model, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "codex-energy-model";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-label", model.displayLabel);
      button.dataset.modelIndex = String(index);
      button.textContent = model.label;
      button.addEventListener("click", () => selectModel(scene, sliderRoot, index));
      button.addEventListener("keydown", (event) => {
        let targetIndex = null;
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          targetIndex = Math.max(0, index - 1);
        } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          targetIndex = Math.min(payload.models.length - 1, index + 1);
        } else if (event.key === "Home") {
          targetIndex = 0;
        } else if (event.key === "End") {
          targetIndex = payload.models.length - 1;
        }
        if (targetIndex == null) return;
        event.preventDefault();
        selectModel(scene, sliderRoot, targetIndex).then(() => {
          scene
            .querySelector(`[data-model-index="${targetIndex}"]`)
            ?.focus({ preventScroll: true });
        });
      });
      modelGroup.appendChild(button);
    });

    const stage = document.createElement("div");
    stage.className = "codex-energy-stage";

    const rail = document.createElement("div");
    rail.className = "codex-energy-rail";
    rail.innerHTML =
      '<div class="codex-energy-baseline"></div><div class="codex-energy-fill"><img alt="" aria-hidden="true" data-energy-trail></div>';

    const tickGroup = document.createElement("div");
    tickGroup.className = "codex-energy-ticks";
    tickGroup.setAttribute("role", "radiogroup");
    tickGroup.setAttribute("aria-label", "推理强度");

    payload.levels.forEach((level, index) => {
      const tick = document.createElement("button");
      tick.type = "button";
      tick.className = "codex-energy-tick";
      tick.style.left = `${index * 20}%`;
      tick.setAttribute("role", "radio");
      tick.setAttribute(
        "aria-label",
        `${level.counter} ${level.label}`,
      );
      tick.dataset.energyIndex = String(index);
      tick.innerHTML = `<span>${index + 1}</span>`;
      tick.addEventListener("click", () =>
        selectVisualLevel(scene, sliderRoot, index),
      );
      tick.addEventListener("keydown", (event) => {
        let targetIndex = null;
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          targetIndex = Math.max(0, index - 1);
        } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          targetIndex = Math.min(payload.levels.length - 1, index + 1);
        } else if (event.key === "Home") {
          targetIndex = 0;
        } else if (event.key === "End") {
          targetIndex = payload.levels.length - 1;
        }
        if (targetIndex == null) return;
        event.preventDefault();
        selectVisualLevel(scene, sliderRoot, targetIndex).then(() => {
          scene
            .querySelector(`[data-energy-index="${targetIndex}"]`)
            ?.focus({ preventScroll: true });
        });
      });
      tickGroup.appendChild(tick);
    });

    const orb = document.createElement("div");
    orb.className = "codex-energy-orb";
    orb.innerHTML = '<img alt="" aria-hidden="true" data-energy-orb>';

    rail.appendChild(tickGroup);
    rail.appendChild(orb);
    stage.appendChild(rail);

    const footer = document.createElement("div");
    footer.className = "codex-energy-footer";
    footer.innerHTML =
      '<div class="codex-energy-readout" aria-live="polite">' +
      '<div class="codex-energy-metric"><small>TIME</small><b data-budget-time>—</b></div>' +
      '<div class="codex-energy-metric"><small>QUOTA</small><b data-budget-quota>—</b></div>' +
      '<div class="codex-energy-metric"><small>SPEED</small><b data-budget-speed>—</b></div>' +
      '<div class="codex-energy-metric"><small>FIT</small><b data-budget-fit>—</b></div>' +
      '</div>';

    scene.appendChild(header);
    scene.appendChild(stage);
    scene.appendChild(footer);
    return scene;
  }

  function visibleComposerText() {
    const candidates = [
      ...document.querySelectorAll('textarea, [contenteditable="true"]'),
    ].filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 80 && rect.height > 20;
    });
    const composer = candidates.at(-1);
    return String(composer?.value || composer?.innerText || "").trim();
  }

  function formatBudgetSeconds(seconds) {
    if (seconds < 90) return `${Math.max(10, Math.round(seconds / 5) * 5)}s`;
    const minutes = seconds / 60;
    return `${minutes < 10 ? Math.round(minutes * 2) / 2 : Math.round(minutes)}m`;
  }

  function estimateNativeBudget(model, level) {
    const summary = visibleComposerText();
    const fileCount = Math.max(
      1,
      document.querySelectorAll('[data-attachment], [data-file-id], [aria-label*="附件"]').length,
    );
    const complexHits = (
      summary.match(/重构|迁移|架构|调试|验证|研究|比较|安全|性能|兼容|refactor|migrate|architecture|debug|verify|research|security|performance/gi) ||
      []
    ).length;
    const parallelizable =
      fileCount >= 6 ||
      /并行|多个模块|多文件|全面|分别|同时|parallel|multiple|multi-file|independent/i.test(summary);
    const scopeKey =
      summary.length < 80 && fileCount <= 2
        ? "tiny"
        : summary.length < 280 && fileCount <= 5
          ? "small"
          : summary.length > 900 || fileCount >= 20
            ? "large"
            : "medium";
    const scope = payload.scopes[scopeKey] || payload.scopes.medium;
    const complexityFactor = 1 + Math.min(complexHits, 8) * 0.075;
    const fileFactor = 1 + Math.log2(fileCount) * 0.09;
    const parallelBenefit = level.key === "ultra" && parallelizable ? 0.72 : 1;
    const midpoint =
      scope.seconds *
      model.timeFactor *
      level.timeFactor *
      complexityFactor *
      fileFactor *
      parallelBenefit *
      (level.key === "ultra" ? 1.12 : 1);
    const uncertainty = summary.length > 30 ? 0.24 : 0.36;
    const quota = Math.round(
      model.quotaFactor *
        level.quotaFactor *
        (1 + Math.min(complexHits, 8) * 0.035) *
        10,
    ) / 10;
    let fit = model.baseFit + level.fitDelta;
    if (model.key === "luna" && (complexHits >= 3 || scopeKey === "large")) fit -= 16;
    if (model.key === "sol" && scopeKey === "tiny") fit -= 8;
    if (level.key === "ultra" && !parallelizable) fit -= 18;
    fit = Math.max(42, Math.min(99, Math.round(fit)));
    const highSeconds = midpoint * (1 + uncertainty);
    return {
      time: `${formatBudgetSeconds(midpoint * (1 - uncertainty))}–${formatBudgetSeconds(highSeconds)}`,
      quota: `~${quota}×`,
      speed: highSeconds <= 120 ? "FAST" : highSeconds <= 480 ? "MID" : highSeconds <= 1_200 ? "SLOW+" : "SLOW",
      fit: `${fit}%`,
      summary: `${model.displayLabel} · ${level.label} · ${scope.label}`,
    };
  }

  function updateScene(scene, sliderRoot, forcedState = null) {
    const nativeState = getNativeState(sliderRoot);
    const model = forcedState?.model || nativeState.model;
    const level = forcedState?.level || nativeState.level;
    const index = level.index;
    const progress = `${index * 20}%`;
    const ratio = Math.max(0.12, index * 0.2);

    scene.dataset.level = level.key;
    scene.dataset.levelKey = level.key;
    scene.dataset.modelKey = model.key;
    scene.dataset.visualIndex = String(index);
    scene.style.setProperty("--energy-index", String(index));
    scene.style.setProperty("--energy-progress", progress);
    scene.style.setProperty("--energy-progress-ratio", String(ratio));

    scene.querySelector("[data-energy-counter]").textContent = `${level.counter} · ${level.label}`;

    const budget = estimateNativeBudget(model, level);
    scene.querySelector("[data-budget-time]").textContent = budget.time;
    scene.querySelector("[data-budget-quota]").textContent = budget.quota;
    scene.querySelector("[data-budget-speed]").textContent = budget.speed;
    scene.querySelector("[data-budget-fit]").textContent = budget.fit;
    scene.querySelector("[data-budget-time]").closest(".codex-energy-readout").title =
      `${budget.summary}. Local estimate; not OpenAI billing.`;

    const orbImage = scene.querySelector("[data-energy-orb]");
    const trailImage = scene.querySelector("[data-energy-trail]");
    const orbUrl =
      level.imageUrl || (index === 0 ? model.lowImageUrl : model.imageUrl);
    if (orbImage.src !== orbUrl) orbImage.src = orbUrl;
    if (trailImage.src !== model.trailUrl) trailImage.src = model.trailUrl;
    trailImage.style.width = `${100 / ratio}%`;

    scene.querySelectorAll("[data-model-index]").forEach((button) => {
      const checked = payload.models[Number(button.dataset.modelIndex)] === model;
      button.setAttribute("aria-checked", String(checked));
      button.tabIndex = checked ? 0 : -1;
    });

    scene.querySelectorAll("[data-energy-index]").forEach((tick) => {
      const checked = Number(tick.dataset.energyIndex) === index;
      tick.setAttribute("aria-checked", String(checked));
      tick.tabIndex = checked ? 0 : -1;
    });

    setGlobalTheme(level);
  }

  function enhanceSlider(sliderRoot) {
    const alreadyReady = sliderRoot.dataset.codexEnergyReady === payload.version;
    const simpleView = sliderRoot.parentElement;
    const panel = simpleView?.parentElement;
    const track = panel?.parentElement;
    const shell = track?.parentElement;
    const menu = sliderRoot.closest('[role="menu"]');
    if (!simpleView || !panel || !track || !shell || !menu) return;

    sliderRoot.dataset.codexEnergyReady = payload.version;
    menu.setAttribute("data-codex-energy-menu", "true");
    shell.setAttribute("data-codex-energy-shell", "true");
    if (!shell.dataset.codexEnergyDisplay) {
      shell.dataset.codexEnergyDisplay = "energy";
    }
    if (shell.dataset.codexEnergyDisplay === "energy") {
      panel.removeAttribute("inert");
      panel.setAttribute("aria-hidden", "false");
    }
    track.setAttribute("data-codex-energy-track", "true");
    panel.setAttribute("data-codex-energy-panel", "true");
    simpleView.setAttribute("data-codex-energy-simple", "true");

    const controls =
      [...track.children].find((child) =>
        [...child.children].some((directChild) =>
          directChild.matches?.('[data-model-picker-view-toggle="true"]'),
        ),
      ) || [...track.children].find((child) => !child.hasAttribute("data-active"));
    if (controls) {
      controls.setAttribute("data-codex-energy-controls", "true");
      [...controls.children]
        .filter(
          (child) =>
            !child.matches?.('[data-model-picker-view-toggle="true"]') &&
            !child.matches?.('[data-fast-mode-enabled]'),
        )
        .forEach((child) =>
          child.setAttribute("data-codex-energy-original-hint", "true"),
        );
    }

    if (
      alreadyReady &&
      simpleView.querySelector(".codex-energy-selector")
    ) {
      return;
    }

    simpleView.querySelector(".codex-energy-selector")?.remove();
    const scene = createScene(sliderRoot);
    simpleView.appendChild(scene);
    updateScene(scene, sliderRoot);

    let nativeSyncTimer = null;
    const nativeObserver = new MutationObserver((records) => {
      if (scene.dataset.pending === "true") return;
      const onlyEnergyUiChanged = records.every((record) => {
        const element =
          record.target.nodeType === Node.ELEMENT_NODE
            ? record.target
            : record.target.parentElement;
        return element?.closest?.(".codex-energy-selector");
      });
      if (onlyEnergyUiChanged) return;
      window.clearTimeout(nativeSyncTimer);
      nativeSyncTimer = window.setTimeout(() => {
        if (scene.dataset.pending !== "true") {
          updateScene(scene, sliderRoot);
        }
      }, 40);
    });
    nativeObserver.observe(menu, {
      attributes: true,
      attributeFilter: ["aria-checked", "aria-label", "data-state"],
      characterData: true,
      childList: true,
      subtree: true,
    });

    const lifecycleObserver = new MutationObserver(() => {
      if (!scene.isConnected || !sliderRoot.isConnected) {
        window.clearTimeout(nativeSyncTimer);
        nativeObserver.disconnect();
        lifecycleObserver.disconnect();
      }
    });
    lifecycleObserver.observe(document.body, { childList: true, subtree: true });
  }

  function scan() {
    document
      .querySelectorAll('[data-model-picker-power-slider=""]')
      .forEach(enhanceSlider);

    const existingSlider = document.querySelector(
      '[data-model-picker-power-slider=""]',
    );
    if (existingSlider) {
      setGlobalTheme(getNativeState(existingSlider).level);
    }
  }

  globalThis.__codexEnergyObserver?.disconnect?.();
  globalThis.__codexEnergyObserver = new MutationObserver(scan);
  globalThis.__codexEnergyObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
  globalThis.__codexEnergyScan = scan;
  scan();

  return {
    installed: true,
    version: payload.version,
    models: payload.models.length,
    levels: payload.levels.length,
  };
}
