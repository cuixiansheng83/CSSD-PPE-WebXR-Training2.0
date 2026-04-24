export class TrainingFlow {
  constructor(config) {
    this.config = config;
    this.mode = "learn";
    this.stepIndex = 0;
    this.records = {
      wear: createRecord(),
      remove: createRecord(),
    };
  }

  startMode(mode) {
    this.mode = mode;
    this.stepIndex = 0;

    if (mode === "wear" || mode === "remove") {
      this.records[mode] = createRecord();
      this.records[mode].startedAt = Date.now();
    }

    return this.getState();
  }

  resetCurrentMode() {
    return this.startMode(this.mode);
  }

  selectItem(itemId) {
    if (this.mode === "learn") {
      return {
        type: "learn",
        itemId,
        state: this.getState(),
      };
    }

    const sequence = this.getActiveSequence();
    const expected = sequence[this.stepIndex];
    const record = this.records[this.mode];
    record.attempts += 1;

    if (itemId !== expected) {
      record.errors += 1;
      record.wrongSteps.push({
        step: this.stepIndex + 1,
        expected,
        selected: itemId,
        time: Date.now(),
      });

      return {
        type: "wrong",
        itemId,
        expected,
        message:
          this.mode === "wear"
            ? "当前步骤不正确，请重新判断穿戴顺序。"
            : "该步骤存在污染风险，请重新判断脱卸顺序。",
        state: this.getState(),
      };
    }

    record.correct += 1;
    this.stepIndex += 1;

    const completed = this.stepIndex >= sequence.length;
    if (completed) {
      record.completedAt = Date.now();
    }

    return {
      type: "correct",
      itemId,
      completed,
      step: this.stepIndex,
      state: this.getState(),
    };
  }

  getActiveSequence() {
    if (this.mode === "wear") return this.config.wearSequence;
    if (this.mode === "remove") return this.config.removeSequence;
    return [];
  }

  getState() {
    const sequence = this.getActiveSequence();
    const expected = sequence[this.stepIndex] ?? null;
    const activeRecord = this.records[this.mode] ?? null;

    return {
      mode: this.mode,
      stepIndex: this.stepIndex,
      totalSteps: sequence.length,
      expected,
      sequence,
      activeRecord,
      records: this.records,
    };
  }
}

function createRecord() {
  return {
    startedAt: null,
    completedAt: null,
    attempts: 0,
    correct: 0,
    errors: 0,
    wrongSteps: [],
  };
}
