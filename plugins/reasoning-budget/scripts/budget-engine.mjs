export const MODELS = [
  {
    key: "luna",
    value: "gpt-5.6-luna",
    label: "LUNA",
    displayLabel: "5.6 Luna",
    role: "清晰、重复、批量任务",
    timeFactor: 0.72,
    quotaFactor: 0.68,
    baseFit: 82,
    image: "luna-medium.png",
    lowImage: "luna-low.png",
    trail: "trail-luna.png",
  },
  {
    key: "terra",
    value: "gpt-5.6-terra",
    label: "TERRA",
    displayLabel: "5.6 Terra",
    role: "日常工程与均衡工具调用",
    timeFactor: 0.96,
    quotaFactor: 1,
    baseFit: 89,
    image: "terra-high.png",
    lowImage: "terra-high.png",
    trail: "trail-terra.png",
  },
  {
    key: "sol",
    value: "gpt-5.6-sol",
    label: "SOL",
    displayLabel: "5.6 Sol",
    role: "复杂、开放、高价值任务",
    timeFactor: 1.22,
    quotaFactor: 1.28,
    baseFit: 95,
    image: "sol-xhigh.png",
    lowImage: "sol-xhigh.png",
    trail: "trail-sol.png",
  },
];

export const LEVELS = [
  {
    key: "low",
    index: 0,
    counter: "1/6",
    label: "LIGHT",
    nativeLabel: "low",
    reasoningEffort: "low",
    timeFactor: 0.55,
    quotaFactor: 0.52,
    fitDelta: -12,
    accent: "#8AA8C6",
    accentSoft: "#DCE9F5",
    glow: "rgba(115, 157, 199, 0.42)",
    semantics: "快速完成范围明确的轻任务",
    localizedLabels: ["轻度", "Light", "Low"],
  },
  {
    key: "medium",
    index: 1,
    counter: "2/6",
    label: "MEDIUM",
    nativeLabel: "medium",
    reasoningEffort: "medium",
    timeFactor: 0.78,
    quotaFactor: 0.76,
    fitDelta: -5,
    accent: "#54A9F8",
    accentSoft: "#D5EDFF",
    glow: "rgba(65, 157, 242, 0.46)",
    semantics: "速度、深度和额度的日常平衡",
    localizedLabels: ["中", "Medium"],
  },
  {
    key: "high",
    index: 2,
    counter: "3/6",
    label: "HIGH",
    nativeLabel: "high",
    reasoningEffort: "high",
    timeFactor: 1,
    quotaFactor: 1,
    fitDelta: 0,
    accent: "#23B8E6",
    accentSoft: "#CFF6FF",
    glow: "rgba(28, 181, 226, 0.5)",
    semantics: "多步骤任务的稳定默认档",
    localizedLabels: ["高", "High"],
  },
  {
    key: "xhigh",
    index: 3,
    counter: "4/6",
    label: "XHIGH",
    nativeLabel: "xhigh",
    reasoningEffort: "xhigh",
    timeFactor: 1.34,
    quotaFactor: 1.38,
    fitDelta: 5,
    accent: "#15C8D8",
    accentSoft: "#BDF7F8",
    glow: "rgba(13, 195, 209, 0.52)",
    semantics: "困难任务的更深规划与检查",
    localizedLabels: ["极高", "Extra high", "XHigh"],
  },
  {
    key: "max",
    index: 4,
    counter: "5/6",
    label: "MAX",
    nativeLabel: "max",
    reasoningEffort: "max",
    timeFactor: 1.86,
    quotaFactor: 1.94,
    fitDelta: 8,
    accent: "#F5A524",
    accentSoft: "#FFE6B7",
    glow: "rgba(239, 151, 27, 0.55)",
    semantics: "给单个任务更多思考时间",
    localizedLabels: ["最高", "Max"],
  },
  {
    key: "ultra",
    index: 5,
    counter: "6/6",
    label: "ULTRA",
    nativeLabel: "ultra",
    reasoningEffort: "ultra",
    timeFactor: 1.32,
    quotaFactor: 2.8,
    fitDelta: 11,
    parallelAgents: 3,
    accent: "#F36F25",
    accentSoft: "#FFD2B8",
    glow: "rgba(239, 92, 29, 0.6)",
    image: "sol-ultra.png",
    semantics: "通过多个子代理并行处理可拆分任务",
    localizedLabels: ["Ultra"],
  },
];

export const SCOPES = {
  tiny: { seconds: 55, label: "很小" },
  small: { seconds: 150, label: "较小" },
  medium: { seconds: 420, label: "中等" },
  large: { seconds: 1_080, label: "大型" },
};

const COMPLEXITY_TERMS = [
  /重构|迁移|架构|调试|验证|研究|比较|安全|性能|兼容|端到端/gi,
  /refactor|migrate|architecture|debug|verify|research|compare|security|performance|compatib|end-to-end/gi,
];

const PARALLEL_TERMS = [
  /并行|多个模块|多文件|全局|全面|分别|同时|调研/gi,
  /parallel|multiple|multi-file|across|comprehensive|independent|research/gi,
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function countMatches(text, patterns) {
  return patterns.reduce((total, pattern) => total + (text.match(pattern)?.length || 0), 0);
}

function roundSeconds(seconds) {
  if (seconds < 90) return Math.max(10, Math.round(seconds / 5) * 5);
  if (seconds < 600) return Math.round(seconds / 15) * 15;
  return Math.round(seconds / 60) * 60;
}

function formatDuration(seconds) {
  if (seconds < 90) return `${seconds} 秒`;
  const minutes = seconds / 60;
  if (minutes < 10) return `${Math.round(minutes * 2) / 2} 分钟`;
  return `${Math.round(minutes)} 分钟`;
}

export function getModel(key = "sol") {
  return MODELS.find((model) => model.key === key) || MODELS.at(-1);
}

export function getLevel(key = "medium") {
  return LEVELS.find((level) => level.key === key) || LEVELS[1];
}

export function estimateBudget(input = {}, calibration = {}) {
  const model = getModel(input.model);
  const level = getLevel(input.level);
  const scopeKey = SCOPES[input.scope] ? input.scope : "medium";
  const scope = SCOPES[scopeKey];
  const summary = String(input.taskSummary || input.task_summary || "").trim();
  const filesCount = clamp(Number(input.filesCount ?? input.files_count ?? 1) || 1, 1, 200);
  const contextTokens = clamp(Number(input.contextTokens ?? input.context_tokens ?? 0) || 0, 0, 2_000_000);
  const complexityHits = countMatches(summary, COMPLEXITY_TERMS);
  const parallelHits = countMatches(summary, PARALLEL_TERMS);
  const textFactor = 1 + Math.min(summary.length, 2_000) / 8_000;
  const fileFactor = 1 + Math.log2(filesCount) * 0.09;
  const contextFactor = 1 + Math.min(contextTokens, 500_000) / 2_000_000;
  const complexityFactor = 1 + Math.min(complexityHits, 8) * 0.075;
  const parallelizable = input.parallelizable ?? (parallelHits > 0 || filesCount >= 6);
  const ultraParallelBenefit = level.key === "ultra" && parallelizable ? 0.72 : 1;
  const ultraOverhead = level.key === "ultra" ? 1.12 : 1;
  const timeCalibration = clamp(Number(calibration.timeFactor) || 1, 0.55, 2.2);
  const quotaCalibration = clamp(Number(calibration.quotaFactor) || 1, 0.6, 2.4);
  const midpoint =
    scope.seconds *
    model.timeFactor *
    level.timeFactor *
    textFactor *
    fileFactor *
    contextFactor *
    complexityFactor *
    ultraParallelBenefit *
    ultraOverhead *
    timeCalibration;
  const uncertainty = summary.length > 30 ? 0.24 : 0.36;
  const lowSeconds = roundSeconds(midpoint * (1 - uncertainty));
  const highSeconds = roundSeconds(midpoint * (1 + uncertainty));
  const quotaMultiplier = clamp(
    model.quotaFactor *
      level.quotaFactor *
      (1 + Math.min(complexityHits, 8) * 0.035) *
      (1 + Math.log2(filesCount) * 0.025) *
      quotaCalibration,
    0.2,
    9.9,
  );

  let fit = model.baseFit + level.fitDelta;
  if (model.key === "luna" && (complexityHits >= 3 || scopeKey === "large")) fit -= 16;
  if (model.key === "sol" && scopeKey === "tiny") fit -= 8;
  if (level.key === "ultra" && !parallelizable) fit -= 18;
  if (level.key === "max" && scopeKey === "tiny") fit -= 12;
  fit = Math.round(clamp(fit, 42, 99));

  const speed = highSeconds <= 120 ? "快" : highSeconds <= 480 ? "中等" : highSeconds <= 1_200 ? "较慢" : "慢";
  const timeRange = `${formatDuration(lowSeconds)}–${formatDuration(highSeconds)}`;

  return {
    schemaVersion: 1,
    input: {
      taskSummary: summary,
      model: model.key,
      level: level.key,
      scope: scopeKey,
      filesCount,
      contextTokens,
      parallelizable: Boolean(parallelizable),
    },
    selection: {
      model: model.key,
      modelValue: model.value,
      modelLabel: model.displayLabel,
      level: level.key,
      levelLabel: level.label,
      counter: level.counter,
      nativeReasoningEffort: level.reasoningEffort,
      semantics: level.semantics,
    },
    estimate: {
      timeRange,
      lowSeconds,
      highSeconds,
      midpointSeconds: roundSeconds(midpoint),
      quotaMultiplier: Math.round(quotaMultiplier * 10) / 10,
      quotaLabel: `约 ${Math.round(quotaMultiplier * 10) / 10}×`,
      speed,
      fit,
      fitLabel: `${fit}%`,
      confidence: summary.length > 30 ? "中" : "低",
      calibrationSamples: Number(calibration.samples) || 0,
    },
    guidance:
      level.key === "ultra" && !parallelizable
        ? "这个任务不明显可拆分，Max 通常比 Ultra 更省额度。"
        : `${model.displayLabel} · ${level.label}：${level.semantics}。`,
    disclaimer: "耗时与额度为本地启发式估算，不是 OpenAI 账单或额度承诺。",
  };
}

export function summarizeProfiles() {
  return {
    models: MODELS.map(({ key, value, label, displayLabel, role }) => ({ key, value, label, displayLabel, role })),
    levels: LEVELS.map(({ key, counter, label, reasoningEffort, semantics, parallelAgents }) => ({
      key,
      counter,
      label,
      reasoningEffort,
      semantics,
      parallelAgents: parallelAgents || 1,
    })),
  };
}
