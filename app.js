const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const typeNames = {
  A1: "操作系统管理与维护",
  B1: "网络配置与管理",
  C1: "软件开发与调试",
  D: "人工智能应用",
};

const defaults = {
  name: "张三",
  title: "全栈老司机",
  gender: "男",
  level: "资深键盘驾驶员",
  birthday: "2002-01-01",
  issueDate: "2025-07-18",
  licenseType: "C1",
  licenseTypeName: "软件开发与调试",
  issuer: "互联网民间梗图研究所",
};

const easterEggs = [
  { name: "李四", title: "Bug 驯服师", gender: "保密", level: "删库前会备份", birthday: "1998-06-12", issueDate: "2020-10-24", licenseType: "C1", licenseTypeName: typeNames.C1 },
  { name: "王五", title: "机房夜行侠", gender: "男", level: "能独立装系统", birthday: "1995-09-05", issueDate: "2018-04-04", licenseType: "A1", licenseTypeName: typeNames.A1 },
  { name: "赵六", title: "提示词驾驶员", gender: "女", level: "资深键盘驾驶员", birthday: "2000-12-12", issueDate: "2023-11-30", licenseType: "D", licenseTypeName: typeNames.D },
  { name: "陈七", title: "Wi-Fi 捕手", gender: "看代码风格", level: "刚会开机", birthday: "2004-05-20", issueDate: "2026-01-01", licenseType: "B1", licenseTypeName: typeNames.B1 },
];

const elements = {
  form: $("#licenseForm"),
  name: $("#nameInput"),
  title: $("#titleInput"),
  gender: $("#genderInput"),
  level: $("#levelInput"),
  birthday: $("#birthdayInput"),
  issueDate: $("#issueDateInput"),
  issuer: $("#issuerInput"),
  licenseType: $("#licenseTypeInput"),
  licenseTypeName: $("#licenseTypeNameInput"),
  avatarInput: $("#avatarInput"),
  avatarThumb: $("#avatarThumb"),
  avatarInitial: $("#avatarInitial"),
  cardPhotoImage: $("#cardPhotoImage"),
  cardInitial: $("#cardInitial"),
  toast: $("#toast"),
  toastText: $("#toastText"),
};

let avatarDataUrl = "";
let toastTimer;

function sanitize(value, fallback = "未填写") {
  const text = String(value || "").trim();
  return text || fallback;
}

function getState() {
  return {
    name: sanitize(elements.name.value),
    title: sanitize(elements.title.value),
    gender: sanitize(elements.gender.value),
    level: sanitize(elements.level.value),
    birthday: elements.birthday.value || "未设置",
    issueDate: elements.issueDate.value || "未设置",
    licenseType: sanitize(elements.licenseType.value, "DIY"),
    licenseTypeName: sanitize(elements.licenseTypeName.value, "自定义电脑技能"),
    issuer: sanitize(elements.issuer.value, "民间梗图研究所"),
  };
}

function getInitial(name) {
  return [...sanitize(name, "电")][0] || "电";
}

function makeNumber(state) {
  const date = state.issueDate.replaceAll("-", "") || "00000000";
  const typeCode = state.licenseType.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 8) || "DIY";
  return `FUN-${date}-${typeCode}`;
}

function setText(selector, value) {
  $(selector).textContent = value;
}

function updatePreview() {
  const state = getState();
  setText("#cardName", state.name);
  setText("#cardTitle", state.title);
  setText("#cardGender", state.gender);
  setText("#cardLevel", state.level);
  setText("#cardBirthday", state.birthday);
  setText("#cardIssueDate", state.issueDate);
  setText("#cardType", state.licenseType);
  setText("#cardTypeName", state.licenseTypeName);
  setText("#cardIssuer", state.issuer);
  setText("#cardNumber", makeNumber(state));

  const initial = getInitial(state.name);
  elements.avatarInitial.textContent = initial;
  elements.cardInitial.textContent = initial;
  updateCategoryHighlight(state.licenseType);
  saveLocally(state);
}

function updateCategoryHighlight(type) {
  const rows = $$(".category-table > div:not(.table-title)");
  rows.forEach((row) => row.classList.remove("active"));
  const pairIndex = type === "A1" || type === "B1" ? 0 : type === "C1" || type === "D" ? 1 : type === "E" || type === "F" ? 2 : -1;
  if (pairIndex >= 0) rows[pairIndex]?.classList.add("active");
}

function showToast(message) {
  elements.toastText.textContent = message;
  elements.toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 2200);
}

function saveLocally(state) {
  try { localStorage.setItem("computerLicenseState", JSON.stringify(state)); } catch (_) {}
}

function applyState(state) {
  elements.name.value = state.name ?? defaults.name;
  elements.title.value = state.title ?? defaults.title;
  elements.gender.value = state.gender ?? defaults.gender;
  elements.level.value = state.level ?? defaults.level;
  elements.birthday.value = state.birthday ?? defaults.birthday;
  elements.issueDate.value = state.issueDate ?? defaults.issueDate;
  elements.issuer.value = state.issuer ?? defaults.issuer;
  elements.licenseType.value = state.licenseType ?? defaults.licenseType;
  elements.licenseTypeName.value = state.licenseTypeName ?? typeNames[state.licenseType] ?? defaults.licenseTypeName;
  syncPresetSelection();
  updatePreview();
}

function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  if (!params.has("n")) return null;
  return {
    name: params.get("n") || defaults.name,
    title: params.get("t") || defaults.title,
    gender: params.get("g") || defaults.gender,
    level: params.get("l") || defaults.level,
    birthday: params.get("b") || defaults.birthday,
    issueDate: params.get("i") || defaults.issueDate,
    licenseType: params.get("c") || defaults.licenseType,
    licenseTypeName: params.get("cn") || typeNames[params.get("c")] || defaults.licenseTypeName,
    issuer: params.get("u") || defaults.issuer,
  };
}

function loadState() {
  const urlState = stateFromUrl();
  if (urlState) return applyState(urlState);
  try {
    const stored = JSON.parse(localStorage.getItem("computerLicenseState"));
    if (stored) return applyState(stored);
  } catch (_) {}
  applyState(defaults);
}

function makeFakeQr() {
  const container = $("#fakeQr");
  const fixed = new Set();
  const size = 11;
  const addFinder = (x, y) => {
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const edge = row === 0 || row === 4 || col === 0 || col === 4;
        const center = row >= 2 && row <= 2 && col >= 2 && col <= 2;
        if (edge || center) fixed.add((y + row) * size + x + col);
      }
    }
  };
  addFinder(0, 0); addFinder(6, 0); addFinder(0, 6);
  for (let index = 0; index < size * size; index += 1) {
    const cell = document.createElement("i");
    const seeded = ((index * 17 + 13) % 7 < 3) || ((index * 11 + 5) % 13 === 0);
    if (fixed.has(index) || seeded) cell.classList.add("on");
    container.appendChild(cell);
  }
}

function handleAvatar(file) {
  if (!file) return;
  if (!file.type.startsWith("image/")) return showToast("请选择图片文件");
  if (file.size > 8 * 1024 * 1024) return showToast("图片请控制在 8MB 以内");
  const reader = new FileReader();
  reader.onload = () => {
    avatarDataUrl = reader.result;
    [elements.avatarThumb, elements.cardPhotoImage].forEach((img) => {
      img.src = avatarDataUrl;
      img.style.display = "block";
    });
    showToast("头像已更新，仅在本机处理");
  };
  reader.readAsDataURL(file);
}

function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

function drawMonitor(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#0d6287";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeRect(0, 0, 72, 52);
  ctx.beginPath(); ctx.moveTo(20, 70); ctx.lineTo(55, 70); ctx.moveTo(37, 52); ctx.lineTo(37, 70); ctx.stroke();
  roundRect(ctx, 84, 12, 24, 62, 5, null, "#0d6287");
  ctx.beginPath(); ctx.moveTo(92, 25); ctx.lineTo(100, 25); ctx.stroke();
  ctx.restore();
}

function drawChip(ctx, x, y, width, height) {
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
  gradient.addColorStop(0, "#b28a44"); gradient.addColorStop(.45, "#f0d494"); gradient.addColorStop(1, "#9b7032");
  roundRect(ctx, x, y, width, height, 20, gradient, "#71501e");
  ctx.strokeStyle = "rgba(94,65,22,.75)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + width / 2, y); ctx.lineTo(x + width / 2, y + height); ctx.moveTo(x, y + height / 2); ctx.lineTo(x + width, y + height / 2); ctx.stroke();
  roundRect(ctx, x + width * .33, y + height * .28, width * .34, height * .44, 10, "rgba(255,255,255,.09)", "rgba(94,65,22,.75)");
}

function drawAvatar(ctx, x, y, width, height, state, done) {
  if (avatarDataUrl) {
    const image = new Image();
    image.onload = () => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip();
      const ratio = Math.max(width / image.width, height / image.height);
      const drawW = image.width * ratio; const drawH = image.height * ratio;
      ctx.drawImage(image, x + (width - drawW) / 2, y + (height - drawH) / 2, drawW, drawH);
      ctx.restore(); ctx.strokeStyle = "#2e6076"; ctx.lineWidth = 2; ctx.strokeRect(x, y, width, height); done();
    };
    image.onerror = () => { drawAvatarPlaceholder(ctx, x, y, width, height, state); done(); };
    image.src = avatarDataUrl;
  } else {
    drawAvatarPlaceholder(ctx, x, y, width, height, state); done();
  }
}

function drawAvatarPlaceholder(ctx, x, y, width, height, state) {
  const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
  gradient.addColorStop(0, "#8eb7c8"); gradient.addColorStop(1, "#315f75");
  ctx.fillStyle = gradient; ctx.fillRect(x, y, width, height);
  ctx.fillStyle = "rgba(255,255,255,.94)"; ctx.font = `800 ${Math.round(width * .36)}px ${getFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(getInitial(state.name), x + width / 2, y + height / 2);
  ctx.strokeStyle = "#2e6076"; ctx.lineWidth = 2; ctx.strokeRect(x, y, width, height);
}

function getFont() { return '"Microsoft YaHei", "PingFang SC", sans-serif'; }

function drawDetails(ctx, state) {
  const labels = ["姓名", "称号", "性别", "出生日期", "初次领证", "准驾车型", "驾龄等级", "发证单位"];
  const values = [state.name, state.title, state.gender, state.birthday, state.issueDate, `${state.licenseType} · ${state.licenseTypeName}`, state.level, state.issuer];
  let y = 290;
  labels.forEach((label, index) => {
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#28576c"; ctx.font = `800 20px ${getFont()}`; ctx.fillText(label, 365, y);
    ctx.fillStyle = index === 5 ? "#bd4544" : "#13232b"; ctx.font = `700 22px ${getFont()}`; ctx.fillText(values[index], 500, y);
    y += 47;
  });
}

function drawTable(ctx, selectedType) {
  const x = 70, y = 705, w = 620, h = 205;
  roundRect(ctx, x, y, w, h, 8, "rgba(255,255,255,.34)", "rgba(40,82,101,.55)");
  ctx.strokeStyle = "rgba(40,82,101,.35)"; ctx.lineWidth = 1;
  [y + 48, y + 100, y + 152].forEach((lineY) => { ctx.beginPath(); ctx.moveTo(x, lineY); ctx.lineTo(x + w, lineY); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(x + 78, y + 48); ctx.lineTo(x + 78, y + h); ctx.moveTo(x + 310, y + 48); ctx.lineTo(x + 310, y + h); ctx.moveTo(x + 388, y + 48); ctx.lineTo(x + 388, y + h); ctx.stroke();
  ctx.fillStyle = "#194b63"; ctx.font = `900 19px ${getFont()}`; ctx.textAlign = "center"; ctx.fillText("准驾车型代码规定", x + w / 2, y + 31);
  const rows = [["A1","操作系统管理","B1","网络配置管理"],["C1","软件开发调试","D","人工智能应用"],["E","嵌入式开发","F","表格与文档"]];
  rows.forEach((row, r) => {
    const cy = y + 82 + r * 52;
    if ((r === 0 && ["A1","B1"].includes(selectedType)) || (r === 1 && ["C1","D"].includes(selectedType))) {
      ctx.fillStyle = "rgba(13,98,135,.08)"; ctx.fillRect(x + 1, y + 49 + r * 52, w - 2, 51);
    }
    ctx.font = `800 18px ${getFont()}`; ctx.textAlign = "center"; ctx.fillStyle = "#17394a"; ctx.fillText(row[0], x + 39, cy); ctx.fillText(row[2], x + 349, cy);
    ctx.font = `500 17px ${getFont()}`; ctx.textAlign = "left"; ctx.fillText(row[1], x + 94, cy); ctx.fillText(row[3], x + 404, cy);
  });
}

function drawQr(ctx, x, y, cell) {
  const size = 11; ctx.fillStyle = "white"; ctx.fillRect(x - 10, y - 10, cell * size + 20, cell * size + 20);
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const inFinder = (fx, fy) => col >= fx && col < fx + 5 && row >= fy && row < fy + 5;
      const finderOn = (fx, fy) => {
        if (!inFinder(fx, fy)) return false;
        const rx = col - fx, ry = row - fy;
        return rx === 0 || rx === 4 || ry === 0 || ry === 4 || (rx === 2 && ry === 2);
      };
      const on = finderOn(0,0) || finderOn(6,0) || finderOn(0,6) || (((row * 11 + col) * 17 + 13) % 7 < 3);
      if (on) { ctx.fillStyle = "#13232b"; ctx.fillRect(x + col * cell, y + row * cell, cell, cell); }
    }
  }
}

function renderCanvas() {
  const state = getState();
  const canvas = document.createElement("canvas");
  canvas.width = 1600; canvas.height = 1000;
  const ctx = canvas.getContext("2d");
  const bg = ctx.createLinearGradient(0, 0, 1600, 1000);
  bg.addColorStop(0, "#f8fcff"); bg.addColorStop(.5, "#e7f1f6"); bg.addColorStop(1, "#f6fbfd");
  roundRect(ctx, 8, 8, 1584, 984, 42, bg, "rgba(44,92,112,.6)");
  ctx.save(); ctx.beginPath(); ctx.roundRect(8, 8, 1584, 984, 42); ctx.clip();
  ctx.fillStyle = "#c94c4b"; ctx.fillRect(0, 0, 1600, 34);
  ctx.fillStyle = "rgba(20,78,102,.035)";
  for (let i = -1000; i < 2000; i += 24) { ctx.fillRect(i, 0, 1, 1000); ctx.save(); ctx.translate(0, i); ctx.rotate(-.15); ctx.fillRect(0, 0, 1600, 1); ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = "white"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `900 15px ${getFont()}`; ctx.fillText("ENTERTAINMENT ONLY · 仅供娱乐", 800, 17);
  drawMonitor(ctx, 72, 83, 1.15);
  ctx.fillStyle = "#17394a"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.font = `900 57px ${getFont()}`; ctx.fillText("计算机驾驶证", 790, 132);
  ctx.font = `600 21px Arial, sans-serif`; ctx.letterSpacing = "4px"; ctx.fillText("COMPUTER DRIVER LICENSE", 790, 169);
  ctx.textAlign = "right"; ctx.fillStyle = "#6c7f8b"; ctx.font = `700 17px ${getFont()}`; ctx.fillText("娱乐编号", 1520, 115);
  ctx.fillStyle = "#17394a"; ctx.font = `800 21px Arial, sans-serif`; ctx.fillText(makeNumber(state), 1520, 148);
  drawChip(ctx, 75, 320, 215, 165);
  drawDetails(ctx, state);

  return new Promise((resolve) => {
    drawAvatar(ctx, 1240, 230, 275, 350, state, () => {
      ctx.fillStyle = "#6c7f8b"; ctx.textAlign = "center"; ctx.font = `500 13px ${getFont()}`; ctx.fillText("头像仅在本机处理", 1377, 605);
      drawTable(ctx, state.licenseType);
      roundRect(ctx, 725, 705, 430, 205, 12, "rgba(255,255,255,.4)", "rgba(40,82,101,.55)");
      ctx.textAlign = "left"; ctx.fillStyle = "#194b63"; ctx.font = `900 20px ${getFont()}`; ctx.fillText("持证须知", 755, 742);
      ctx.fillStyle = "#17394a"; ctx.font = `500 17px ${getFont()}`;
      ["1. 改代码前，请先做好备份；", "2. 遇到报错，先读完整日志；", "3. 离开工位，记得锁屏；", "4. 本证纯属娱乐，请勿当真。"].forEach((line, i) => ctx.fillText(line, 755, 780 + i * 31));
      drawQr(ctx, 1225, 730, 13);
      ctx.fillStyle = "#17394a"; ctx.textAlign = "center"; ctx.font = `700 13px ${getFont()}`; ctx.fillText("扫码也查不到", 1296, 897);
      ctx.strokeStyle = "rgba(40,82,101,.25)"; ctx.beginPath(); ctx.moveTo(70, 943); ctx.lineTo(1530, 943); ctx.stroke();
      ctx.fillStyle = "#28576c"; ctx.font = `800 13px ${getFont()}`; ctx.textAlign = "left"; ctx.fillText("本卡不具备任何证明效力", 70, 968); ctx.textAlign = "right"; ctx.fillText("VALID FOR MEMES ONLY", 1530, 968);
      resolve(canvas);
    });
  });
}

async function downloadImage() {
  const button = $("#downloadBtn");
  const original = button.innerHTML;
  button.disabled = true; button.textContent = "正在生成…";
  try {
    const canvas = await renderCanvas();
    const link = document.createElement("a");
    link.download = `计算机驾驶证-${getState().name}.png`;
    link.href = canvas.toDataURL("image/png", 1);
    link.click();
    showToast("高清 PNG 已生成");
  } catch (error) {
    console.error(error); showToast("生成失败，请稍后再试");
  } finally {
    button.disabled = false; button.innerHTML = original;
  }
}

async function copyShareLink() {
  const state = getState();
  const url = new URL(location.href);
  url.search = "";
  const mapping = { n: state.name, t: state.title, g: state.gender, l: state.level, b: state.birthday, i: state.issueDate, c: state.licenseType, cn: state.licenseTypeName, u: state.issuer };
  Object.entries(mapping).forEach(([key, value]) => url.searchParams.set(key, value));
  try {
    await navigator.clipboard.writeText(url.toString());
    showToast("分享链接已复制（不包含头像）");
  } catch (_) {
    const area = document.createElement("textarea");
    area.value = url.toString(); document.body.appendChild(area); area.select(); document.execCommand("copy"); area.remove();
    showToast("分享链接已复制（不包含头像）");
  }
}

function syncPresetSelection() {
  $$("input[name='licensePreset']").forEach((radio) => {
    radio.checked = radio.value === elements.licenseType.value.trim() && typeNames[radio.value] === elements.licenseTypeName.value.trim();
  });
}

function applyLicensePreset(code) {
  elements.licenseType.value = code;
  elements.licenseTypeName.value = typeNames[code];
  syncPresetSelection();
  updatePreview();
}

elements.form.addEventListener("input", updatePreview);
elements.form.addEventListener("change", updatePreview);
$$("input[name='licensePreset']").forEach((radio) => {
  radio.addEventListener("change", () => {
    if (radio.checked) applyLicensePreset(radio.value);
  });
});
[elements.licenseType, elements.licenseTypeName].forEach((input) => input.addEventListener("input", syncPresetSelection));
$("#uploadBtn").addEventListener("click", () => elements.avatarInput.click());
elements.avatarInput.addEventListener("change", (event) => handleAvatar(event.target.files[0]));
$("#downloadBtn").addEventListener("click", downloadImage);
$("#shareBtn").addEventListener("click", copyShareLink);
$("#generateBtn").addEventListener("click", () => {
  updatePreview();
  $("#licenseCard").animate([{ transform: "scale(.985)" }, { transform: "scale(1)" }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
  showToast("驾照已更新，可以下载啦");
});
$("#randomizeBtn").addEventListener("click", () => {
  const choice = easterEggs[Math.floor(Math.random() * easterEggs.length)];
  applyState(choice); showToast("已换上一组彩蛋资料");
});
$("#resetBtn").addEventListener("click", () => {
  setTimeout(() => { applyState(defaults); avatarDataUrl = ""; [elements.avatarThumb, elements.cardPhotoImage].forEach((img) => { img.removeAttribute("src"); img.style.display = "none"; }); showToast("已恢复默认资料"); }, 0);
});

makeFakeQr();
loadState();
