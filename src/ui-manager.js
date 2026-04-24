import { formatSeconds } from "./score-manager.js";

const modeNames = {
  learn: "学习模式",
  wear: "穿戴训练",
  remove: "脱卸训练",
};

export class UiManager {
  constructor() {
    this.elements = {
      home: document.querySelector("#home-panel"),
      hud: document.querySelector("#hud"),
      modeLabel: document.querySelector("#mode-label"),
      stepTitle: document.querySelector("#step-title"),
      stepMessage: document.querySelector("#step-message"),
      progressLabel: document.querySelector("#progress-label"),
      errorLabel: document.querySelector("#error-label"),
      timerLabel: document.querySelector("#timer-label"),
      infoName: document.querySelector("#info-name"),
      infoPart: document.querySelector("#info-part"),
      infoPurpose: document.querySelector("#info-purpose"),
      infoNotes: document.querySelector("#info-notes"),
      scorePanel: document.querySelector("#score-panel"),
      scoreWear: document.querySelector("#score-wear"),
      scoreRemove: document.querySelector("#score-remove"),
      scoreErrors: document.querySelector("#score-errors"),
      scoreTime: document.querySelector("#score-time"),
      scoreTotal: document.querySelector("#score-total"),
      scoreAdvice: document.querySelector("#score-advice"),
      toast: document.querySelector("#toast"),
    };
    this.toastTimer = null;
  }

  hideHome() {
    this.elements.home.style.display = "none";
  }

  showHome() {
    this.elements.home.style.display = "block";
  }

  updateHud(state, config, lookup, message = "") {
    const activeRecord = state.activeRecord;
    const expected = state.expected ? lookup.get(state.expected) : null;
    const elapsed = activeRecord?.startedAt
      ? ((activeRecord.completedAt ?? Date.now()) - activeRecord.startedAt) / 1000
      : 0;

    this.elements.modeLabel.textContent = modeNames[state.mode] ?? "学习模式";
    this.elements.stepTitle.textContent =
      state.mode === "learn"
        ? "选择一种防护用品"
        : expected
          ? `第 ${state.stepIndex + 1} 步：${expected.name}`
          : "训练完成";
    this.elements.stepMessage.textContent =
      message || defaultMessage(state.mode, expected, config.removeSafetyTips);
    this.elements.progressLabel.textContent = `进度 ${Math.min(state.stepIndex, state.totalSteps)}/${state.totalSteps || config.items.length}`;
    this.elements.errorLabel.textContent = `错误 ${activeRecord?.errors ?? 0}`;
    this.elements.timerLabel.textContent = `用时 ${formatSeconds(elapsed)}`;
  }

  showPpeInfo(item) {
    this.elements.infoName.textContent = item.name;
    this.elements.infoPart.textContent = item.protectionPart;
    this.elements.infoPurpose.textContent = item.purpose;
    this.elements.infoNotes.textContent = item.wearNotes;
  }

  showScore(score) {
    this.elements.scoreWear.textContent = `${score.wearRate}%`;
    this.elements.scoreRemove.textContent = `${score.removeRate}%`;
    this.elements.scoreErrors.textContent = String(score.errorCount);
    this.elements.scoreTime.textContent = formatSeconds(score.totalSeconds);
    this.elements.scoreTotal.textContent = String(score.totalScore);
    this.elements.scoreAdvice.textContent = score.advice;
    this.elements.scorePanel.classList.add("visible");
  }

  hideScore() {
    this.elements.scorePanel.classList.remove("visible");
  }

  showToast(message) {
    clearTimeout(this.toastTimer);
    this.elements.toast.textContent = message;
    this.elements.toast.classList.add("visible");
    this.toastTimer = setTimeout(() => {
      this.elements.toast.classList.remove("visible");
    }, 2400);
  }
}

function defaultMessage(mode, expected, safetyTips) {
  if (mode === "learn") return "点击场景中的 PPE 物品，查看教学说明。";
  if (!expected) return "本轮训练已完成，请查看评分反馈。";
  if (mode === "remove") return safetyTips?.[expected.id] ?? "按规范顺序脱卸，避免污染面接触皮肤和衣物。";
  return "请按照规范穿戴顺序选择 PPE 物品。";
}
