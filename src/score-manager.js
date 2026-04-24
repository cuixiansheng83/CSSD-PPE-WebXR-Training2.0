export function buildScore(records, config) {
  const wearTotal = config.wearSequence.length;
  const removeTotal = config.removeSequence.length;
  const wearRate = getCorrectRate(records.wear, wearTotal);
  const removeRate = getCorrectRate(records.remove, removeTotal);
  const errorCount = records.wear.errors + records.remove.errors;
  const totalSeconds = getRecordSeconds(records.wear) + getRecordSeconds(records.remove);
  const scoreRules = config.scoreRules ?? {};
  const timeTarget = scoreRules.timeTargetSeconds ?? 180;
  const maxPenalty = scoreRules.maxTimePenalty ?? 15;

  const sequenceScore = Math.round((wearRate + removeRate) * 0.4);
  const completionScore = getCompletionScore(records, wearTotal, removeTotal);
  const timePenalty = Math.min(maxPenalty, Math.max(0, Math.ceil((totalSeconds - timeTarget) / 20)));
  const totalScore = clamp(sequenceScore + completionScore - timePenalty, 0, 100);

  return {
    wearRate,
    removeRate,
    errorCount,
    totalSeconds,
    totalScore,
    advice: buildAdvice({ wearRate, removeRate, errorCount, totalScore }, config),
  };
}

export function formatSeconds(seconds) {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const rest = String(safeSeconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

function getCorrectRate(record, total) {
  if (!record || record.attempts === 0) return 0;
  return Math.round((record.correct / Math.max(record.attempts, total)) * 100);
}

function getCompletionScore(records, wearTotal, removeTotal) {
  const completed = records.wear.correct + records.remove.correct;
  const total = wearTotal + removeTotal;
  return Math.round((completed / total) * 20);
}

function getRecordSeconds(record) {
  if (!record?.startedAt) return 0;
  const end = record.completedAt ?? Date.now();
  return Math.max(0, (end - record.startedAt) / 1000);
}

function buildAdvice(score, config) {
  const excellent = config.scoreRules?.excellentScore ?? 90;
  const pass = config.scoreRules?.passScore ?? 80;

  if (score.totalScore >= excellent && score.errorCount === 0) {
    return "流程掌握良好，可进入污染面识别、异常暴露处置和岗位情境综合训练。";
  }

  if (score.totalScore >= pass) {
    return "总体达到训练要求。建议继续强化脱卸环节，尤其关注污染面不接触皮肤、工作服和清洁物品。";
  }

  if (score.removeRate < score.wearRate) {
    return "脱卸流程风险更高。建议重点练习手套、面屏、隔离衣和口罩的脱卸顺序，避免污染面接触皮肤和衣物。";
  }

  return "建议回到学习模式逐项查看防护作用和注意事项，再按配置顺序完成一次完整穿戴与脱卸训练。";
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
