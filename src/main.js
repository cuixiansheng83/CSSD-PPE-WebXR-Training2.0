import { loadPpeConfig, createPpeLookup } from "./ppe-data.js";
import { TrainingFlow } from "./training-flow.js";
import { buildScore } from "./score-manager.js";
import { UiManager } from "./ui-manager.js";

const itemLayout = {
  cap: { number: "01", color: "#008c80", position: "-2.15 1.85 0.55" },
  mask: { number: "02", color: "#c94c61", position: "2.15 1.85 0.55" },
  shield: { number: "03", color: "#008c80", position: "-2.2 1.22 0.72" },
  gloves: { number: "04", color: "#c94c61", position: "2.2 1.22 0.72" },
  gown: { number: "05", color: "#765096", position: "-2.0 0.62 0.85" },
  shoes: { number: "06", color: "#d59b2d", position: "2.0 0.62 0.85" },
};

const scene = document.querySelector("#training-scene");
const ppeItemsRoot = document.querySelector("#ppe-items");
const boardRoot = document.querySelector("#vr-message-board");
const scoreClose = document.querySelector("#score-close");
const startButtons = [...document.querySelectorAll("[data-start-mode]")];
const controlButtons = {
  learn: document.querySelector("#learn-button"),
  wear: document.querySelector("#wear-button"),
  remove: document.querySelector("#remove-button"),
  reset: document.querySelector("#reset-button"),
};

let config;
let ppeLookup;
let flow;
let ui;
let activeTimer = null;
const itemEntities = new Map();

boot();

async function boot() {
  try {
    config = await loadPpeConfig();
    ppeLookup = createPpeLookup(config.items);
    flow = new TrainingFlow(config);
    ui = new UiManager();

    buildPpeItems(config.items);
    createVrBoard();
    bindEvents();
    startMode("learn", { keepHome: true });
    ui.showPpeInfo(config.items[0]);
    ui.showToast("教学程序已加载，可选择学习、穿戴或脱卸训练。");
  } catch (error) {
    console.error(error);
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="toast visible">程序加载失败：${error.message}</div>`,
    );
  }
}

function bindEvents() {
  startButtons.forEach((button) => {
    button.addEventListener("click", () => startMode(button.dataset.startMode));
  });

  controlButtons.learn.addEventListener("click", () => startMode("learn"));
  controlButtons.wear.addEventListener("click", () => startMode("wear"));
  controlButtons.remove.addEventListener("click", () => startMode("remove"));
  controlButtons.reset.addEventListener("click", () => startMode(flow.mode));
  scoreClose.addEventListener("click", () => ui.hideScore());

  scene.addEventListener("enter-vr", () => {
    document.body.classList.add("vr-active");
  });
  scene.addEventListener("exit-vr", () => {
    document.body.classList.remove("vr-active");
  });
}

function startMode(mode, options = {}) {
  clearInterval(activeTimer);
  flow.startMode(mode);
  if (!options.keepHome) ui.hideHome();

  if (mode === "learn") {
    setAllGearVisible(true);
    setAllItemsActive(true);
    ui.showPpeInfo(config.items[0]);
    setVrBoard("学习模式", "选择任意 PPE 物品，查看防护部位、主要作用和穿戴注意事项。");
  }

  if (mode === "wear") {
    setAllGearVisible(false);
    setAllItemsActive(true);
    setVrBoard("穿戴训练", "请按照配置文件中的穿戴顺序选择 PPE 物品。");
  }

  if (mode === "remove") {
    setAllGearVisible(true);
    setAllItemsActive(true);
    setVrBoard("脱卸训练", "请按照配置文件中的脱卸顺序操作，避免污染面接触皮肤和衣物。");
  }

  updateHud();
  activeTimer = setInterval(updateHud, 1000);
}

function buildPpeItems(items) {
  for (const item of items) {
    const layout = itemLayout[item.id] ?? { number: "--", color: "#2d8fc7", position: "0 1 0" };
    const root = document.createElement("a-entity");
    root.setAttribute("position", layout.position);
    root.setAttribute("data-ppe-id", item.id);

    const label = document.createElement("a-plane");
    label.classList.add("clickable");
    label.setAttribute("width", "1.24");
    label.setAttribute("height", "0.34");
    label.setAttribute("position", "0 0.08 0.02");
    label.setAttribute("material", {
      src: makeLabelTexture(layout.number, item.name, layout.color),
      transparent: true,
      side: "double",
    });
    label.addEventListener("click", () => handlePpeSelection(item.id));
    root.appendChild(label);

    createPpeGeometry(item.id, root, layout.color);
    ppeItemsRoot.appendChild(root);
    itemEntities.set(item.id, root);
  }
}

function createPpeGeometry(id, root, color) {
  const entity = document.createElement("a-entity");
  entity.classList.add("clickable");
  entity.setAttribute("position", "0 -0.23 0");
  entity.addEventListener("click", () => handlePpeSelection(id));

  if (id === "cap") {
    entity.innerHTML = `<a-sphere radius="0.15" scale="1 0.5 1" color="${color}"></a-sphere>`;
  } else if (id === "mask") {
    entity.innerHTML = `<a-box width="0.38" height="0.18" depth="0.035" color="#c7edf4"></a-box><a-box position="0 0.04 0.025" width="0.3" height="0.012" depth="0.012" color="${color}"></a-box>`;
  } else if (id === "shield") {
    entity.innerHTML = `<a-plane width="0.42" height="0.32" color="#d9f7ff" opacity="0.48" material="transparent: true"></a-plane><a-box position="0 0.18 0.02" width="0.46" height="0.035" depth="0.035" color="${color}"></a-box>`;
  } else if (id === "gloves") {
    entity.innerHTML = `<a-sphere position="-0.12 0 0" radius="0.09" color="#fffaf0"></a-sphere><a-sphere position="0.12 0 0" radius="0.09" color="#fffaf0"></a-sphere>`;
  } else if (id === "gown") {
    entity.innerHTML = `<a-cylinder radius="0.18" height="0.38" color="#4aa9d8"></a-cylinder>`;
  } else if (id === "shoes") {
    entity.innerHTML = `<a-box position="-0.12 0 0" width="0.22" height="0.1" depth="0.34" color="#e5e1d3"></a-box><a-box position="0.12 0 0" width="0.22" height="0.1" depth="0.34" color="#e5e1d3"></a-box>`;
  }

  root.appendChild(entity);
}

function handlePpeSelection(itemId) {
  const item = ppeLookup.get(itemId);
  if (!item) return;

  const result = flow.selectItem(itemId);
  ui.showPpeInfo(item);

  if (result.type === "learn") {
    ui.showToast(`${item.name}：${item.protectionPart}`);
    setVrBoard(item.name, `${item.protectionPart}\n${item.purpose}`);
    return;
  }

  if (result.type === "wrong") {
    ui.showToast(result.message);
    setVrBoard("步骤提示", result.message);
    updateHud(result.message);
    return;
  }

  if (flow.mode === "wear") setGearVisible(itemId, true);
  if (flow.mode === "remove") setGearVisible(itemId, false);
  flashItem(itemId);

  if (result.completed) {
    const score = buildScore(flow.records, config);
    ui.showScore(score);
    ui.showToast("训练完成，已生成评分反馈。");
    setVrBoard("训练完成", `总分 ${score.totalScore}\n${score.advice}`);
  } else {
    const next = ppeLookup.get(result.state.expected);
    const message = next ? `正确。下一步：${next.name}` : "正确。";
    ui.showToast(message);
    setVrBoard("步骤正确", message);
  }

  updateHud();
}

function updateHud(message = "") {
  if (!ui || !flow) return;
  ui.updateHud(flow.getState(), config, ppeLookup, message);
  updateItemHighlights();
}

function updateItemHighlights() {
  const state = flow.getState();
  for (const [id, entity] of itemEntities.entries()) {
    const isExpected = state.expected === id && state.mode !== "learn";
    entity.setAttribute("scale", isExpected ? "1.12 1.12 1.12" : "1 1 1");
  }
}

function setGearVisible(itemId, visible) {
  const gear = document.querySelector(`#gear-${itemId}`);
  if (gear) gear.setAttribute("visible", visible);
}

function setAllGearVisible(visible) {
  document.querySelectorAll(".ppe-gear").forEach((gear) => {
    gear.setAttribute("visible", visible);
  });
}

function setAllItemsActive(active) {
  itemEntities.forEach((entity) => {
    entity.setAttribute("visible", active);
  });
}

function flashItem(itemId) {
  const entity = itemEntities.get(itemId);
  if (!entity) return;

  entity.removeAttribute("animation__pulse");
  entity.setAttribute("animation__pulse", {
    property: "scale",
    to: "1.22 1.22 1.22",
    dur: 180,
    dir: "alternate",
    loop: 2,
    easing: "easeOutSine",
  });
}

function createVrBoard() {
  const panel = document.createElement("a-plane");
  panel.setAttribute("id", "board-panel");
  panel.setAttribute("width", "2.1");
  panel.setAttribute("height", "0.86");
  panel.setAttribute("material", {
    src: makeBoardTexture("学习模式", "选择任意 PPE 物品，查看教学说明。"),
    transparent: true,
    side: "double",
  });
  boardRoot.appendChild(panel);
}

function setVrBoard(title, message) {
  const panel = document.querySelector("#board-panel");
  if (!panel) return;
  panel.setAttribute("material", {
    src: makeBoardTexture(title, message),
    transparent: true,
    side: "double",
  });
}

function makeLabelTexture(number, text, accent) {
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");

  roundedRect(ctx, 8, 8, 744, 204, 28, "rgba(255,255,255,0.94)");
  ctx.strokeStyle = "rgba(23,33,28,0.16)";
  ctx.lineWidth = 6;
  ctx.stroke();

  roundedRect(ctx, 30, 48, 104, 104, 24, accent);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 42px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(number, 82, 100);

  ctx.fillStyle = accent;
  ctx.textAlign = "left";
  ctx.font = text.length > 5 ? "800 48px sans-serif" : "800 62px sans-serif";
  ctx.fillText(text, 162, 104);
  return canvas.toDataURL("image/png");
}

function makeBoardTexture(title, message) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 520;
  const ctx = canvas.getContext("2d");
  roundedRect(ctx, 12, 12, 1176, 496, 30, "rgba(255,255,255,0.92)");
  ctx.strokeStyle = "rgba(23,33,28,0.18)";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = "#008c80";
  ctx.font = "800 48px sans-serif";
  ctx.fillText(title, 70, 88);

  ctx.fillStyle = "#17211c";
  ctx.font = "42px sans-serif";
  wrapText(ctx, message, 70, 170, 1060, 58);

  ctx.fillStyle = "#5c8f3e";
  ctx.font = "800 34px sans-serif";
  ctx.fillText("规范穿脱、阻断暴露、守护安全", 70, 455);
  return canvas.toDataURL("image/png");
}

function roundedRect(ctx, x, y, width, height, radius, fillStyle) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.arcTo(x + width, y, x + width, y + height, safeRadius);
  ctx.arcTo(x + width, y + height, x, y + height, safeRadius);
  ctx.arcTo(x, y + height, x, y, safeRadius);
  ctx.arcTo(x, y, x + width, y, safeRadius);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = "";
  let lineY = y;
  for (const char of text) {
    if (char === "\n") {
      ctx.fillText(line, x, lineY);
      line = "";
      lineY += lineHeight;
      continue;
    }

    const candidate = line + char;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = char;
      lineY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) ctx.fillText(line, x, lineY);
}
