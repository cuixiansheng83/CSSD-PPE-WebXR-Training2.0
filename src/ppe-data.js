export async function loadPpeConfig(path = "./data/ppe-config.json") {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`无法读取 PPE 配置文件：${response.status}`);
  }

  const config = await response.json();
  validateConfig(config);
  return config;
}

export function createPpeLookup(items) {
  return new Map(items.map((item) => [item.id, item]));
}

function validateConfig(config) {
  const itemIds = new Set((config.items ?? []).map((item) => item.id));
  const missing = [];

  for (const sequenceName of ["wearSequence", "removeSequence"]) {
    if (!Array.isArray(config[sequenceName]) || config[sequenceName].length === 0) {
      throw new Error(`${sequenceName} 必须在 data/ppe-config.json 中配置`);
    }

    for (const id of config[sequenceName]) {
      if (!itemIds.has(id)) missing.push(`${sequenceName}:${id}`);
    }
  }

  if (missing.length > 0) {
    throw new Error(`配置中存在未定义的 PPE 项目：${missing.join(", ")}`);
  }
}
