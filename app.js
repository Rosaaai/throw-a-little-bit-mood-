const modes = {
  bomb: {
    eyebrow: "怒气爆破场",
    title: "把气人玩意儿炸成渣",
    inputTitle: "今天谁又在挑战你的血压？",
    inputHint: "放心写，写完就炸，不留脸面。",
    placeholder: "把今天的火气倒这儿，比如：那个甩锅大王又把锅精准投递到我桌上。",
    points: 5,
    feedback: ["爽，火气已拆迁。", "解气，今日怒气就地爆破。", "终于倒完了，这口气先不欠着。"]
  },
  can: {
    eyebrow: "沉底密封处",
    title: "把委屈封罐，别让它继续加班",
    inputTitle: "哪里有点委屈？倒进罐头就行。",
    inputHint: "不用写得好，写出来就算它下班。",
    placeholder: "比如：明明已经很努力了，结果还是被一句话整破防。",
    points: 3,
    feedback: ["委屈已密封，不准再偷偷加戏。", "罐头已收走，下次难过再倒。", "这罐先沉底，今天别让它冒泡。"]
  },
  bubble: {
    eyebrow: "小烦恼放飞区",
    title: "碎碎念一下，烦恼自己滚远",
    inputTitle: "今天有什么小破事？",
    inputHint: "随便念，念完它就飘走。",
    placeholder: "比如：奶茶少放糖还齁甜，离谱得很稳定。",
    points: 1,
    feedback: ["小破事已飘走，别回头看。", "吐槽已放飞，剩下交给空气。", "这事不大，但它确实欠吐槽。"]
  }
};

const tags = ["甩锅大王", "画饼大师", "杠精本精", "无效领导", "已读乱回", "阴阳怪气", "会议刺客", "流程黑洞"];
const topics = ["打工人的倒霉日常", "奶茶翻车现场", "地铁极限求生", "人类迷惑行为", "周一精神损耗", "生活小型塌方"];
const rewards = [
  { id: "egg", name: "臭鸡蛋投掷特效", desc: "炸药包里多砸两下，主打一个虚拟但痛快。", cost: 18 },
  { id: "horn", name: "吐槽喇叭", desc: "输入时随机播放嘴替音效文案。", cost: 25 },
  { id: "truck", name: "荧光垃圾车皮肤", desc: "让垃圾走得更有排面。", cost: 36 },
  { id: "shredder", name: "高速碎纸机皮肤", desc: "销毁怒气时更像在处理大案。", cost: 48 }
];

const storageKey = "dump-trash-app-state-v1";
const defaultState = {
  mode: "bomb",
  points: 0,
  logs: [],
  tags: {},
  recycle: [],
  rewards: [],
  lastDump: "",
  soundEnabled: true
};

let state = loadState();
let lastEntry = null;
let audioContext = null;

const $ = (selector) => document.querySelector(selector);
const els = {
  points: $("#points"),
  streakText: $("#streakText"),
  modeEyebrow: $("#modeEyebrow"),
  modeTitle: $("#modeTitle"),
  inputTitle: $("#inputTitle"),
  inputHint: $("#inputHint"),
  trashInput: $("#trashInput"),
  dumpBtn: $("#dumpBtn"),
  dumpLabel: $("#dumpLabel"),
  shredBtn: $("#shredBtn"),
  clearBtn: $("#clearBtn"),
  charCount: $("#charCount"),
  stage: $("#stage"),
  animationLayer: $("#animationLayer"),
  feedback: $("#feedback"),
  rewardList: $("#rewardList"),
  recycleList: $("#recycleList"),
  reportSummary: $("#reportSummary"),
  bars: $("#bars"),
  rank: $("#rank"),
  saveBtn: $("#saveBtn"),
  soundBtn: $("#soundBtn"),
  tagDialog: $("#tagDialog"),
  tagOptions: $("#tagOptions")
};

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function setMode(mode) {
  state.mode = mode;
  const config = modes[mode];
  document.querySelectorAll(".mode-button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === mode);
  });
  document.querySelectorAll(".trash-visual").forEach((visual) => {
    visual.classList.toggle("is-visible", visual.dataset.visual === mode);
  });
  els.modeEyebrow.textContent = config.eyebrow;
  els.modeTitle.textContent = config.title;
  els.inputTitle.textContent = config.inputTitle;
  els.inputHint.textContent = config.inputHint;
  els.trashInput.placeholder = config.placeholder;
  els.shredBtn.hidden = mode !== "bomb";
  els.feedback.textContent = mode === "bomb" ? "垃圾桶已就位，等你开倒。" : "写完点倾倒，它会自己消失。";
  saveState();
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function updateCharCount() {
  els.charCount.textContent = `${els.trashInput.value.length}/700`;
}

function updatePoints() {
  els.points.textContent = state.points;
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = state.logs.filter((log) => log.date.startsWith(today)).length;
  els.streakText.textContent = todayCount ? `今天已倒 ${todayCount} 次，桶很忙。` : "今天还没开倒";
}

function cleanText(text) {
  return text.trim().replace(/\s+/g, " ");
}

function getAudioContext() {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor || !state.soundEnabled) return null;
  if (!audioContext) audioContext = new AudioCtor();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function envelope(gain, start, peak, attack, release, endValue = 0.0001) {
  gain.gain.cancelScheduledValues(start);
  gain.gain.setValueAtTime(endValue, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(peak, endValue), start + attack);
  gain.gain.exponentialRampToValueAtTime(endValue, start + attack + release);
}

function playTone({ type = "sine", frequency = 440, endFrequency, delay = 0, duration = 0.3, volume = 0.12, detune = 0 }) {
  const context = getAudioContext();
  if (!context) return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.detune.setValueAtTime(detune, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  envelope(gain, start, volume, 0.015, Math.max(0.04, duration - 0.015));
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function playNoise({ delay = 0, duration = 0.5, volume = 0.16, filter = 500, type = "lowpass" }) {
  const context = getAudioContext();
  if (!context) return;
  const start = context.currentTime + delay;
  const buffer = context.createBuffer(1, Math.max(1, context.sampleRate * duration), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
  }
  const source = context.createBufferSource();
  const gain = context.createGain();
  const filterNode = context.createBiquadFilter();
  filterNode.type = type;
  filterNode.frequency.setValueAtTime(filter, start);
  filterNode.frequency.exponentialRampToValueAtTime(Math.max(40, filter * 0.28), start + duration);
  envelope(gain, start, volume, 0.01, duration);
  source.buffer = buffer;
  source.connect(filterNode).connect(gain).connect(context.destination);
  source.start(start);
}

function playExplosionSound() {
  playNoise({ duration: 0.78, volume: 0.34, filter: 980, type: "lowpass" });
  playTone({ type: "sawtooth", frequency: 92, endFrequency: 38, duration: 0.55, volume: 0.25 });
  playTone({ type: "square", frequency: 180, endFrequency: 70, delay: 0.05, duration: 0.22, volume: 0.09 });
  playNoise({ delay: 0.12, duration: 0.28, volume: 0.16, filter: 2600, type: "highpass" });
}

function playCryCanSound() {
  playTone({ type: "sine", frequency: 510, endFrequency: 330, duration: 0.42, volume: 0.09 });
  playTone({ type: "sine", frequency: 430, endFrequency: 275, delay: 0.32, duration: 0.46, volume: 0.085, detune: -12 });
  playTone({ type: "triangle", frequency: 860, endFrequency: 1320, delay: 0.84, duration: 0.12, volume: 0.07 });
}

function playBubbleSound() {
  [0, 0.12, 0.24, 0.38].forEach((delay, index) => {
    playTone({
      type: "sine",
      frequency: 360 + index * 130,
      endFrequency: 760 + index * 110,
      delay,
      duration: 0.09,
      volume: 0.08
    });
  });
}

function playShredSound() {
  playNoise({ duration: 0.7, volume: 0.18, filter: 1800, type: "bandpass" });
  playTone({ type: "sawtooth", frequency: 120, endFrequency: 95, duration: 0.72, volume: 0.07 });
  playTone({ type: "square", frequency: 42, delay: 0.08, duration: 0.38, volume: 0.05 });
}

function updateSoundButton() {
  els.soundBtn.textContent = state.soundEnabled ? "声" : "静";
  els.soundBtn.classList.toggle("is-muted", !state.soundEnabled);
  els.soundBtn.title = state.soundEnabled ? "音效已开启" : "音效已关闭";
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  saveState();
  updateSoundButton();
  if (state.soundEnabled) {
    playTone({ type: "triangle", frequency: 660, endFrequency: 990, duration: 0.12, volume: 0.08 });
    showToast("音效开了，准备开倒。");
  } else {
    showToast("已静音，安静倒垃圾。");
  }
}

function dump(mode, method = "dump") {
  const text = cleanText(els.trashInput.value);
  if (!text) {
    showToast("桶空着呢，先倒点什么。");
    return;
  }

  const config = modes[mode];
  const bonus = Math.min(4, Math.floor(text.length / 80));
  const entry = {
    id: crypto.randomUUID(),
    mode,
    text,
    method,
    points: config.points + bonus,
    date: new Date().toISOString()
  };

  state.points += entry.points;
  state.logs.unshift(entry);
  state.lastDump = entry.id;
  lastEntry = entry;
  saveState();

  if (method === "shred") {
    playShredSound();
    playShred(text);
    els.feedback.textContent = "已成功销毁今日怒气！";
  } else if (mode === "bomb") {
    playExplosionSound();
    playBlast(text);
    els.feedback.textContent = randomItem(config.feedback);
    requestTag();
  } else if (mode === "can") {
    playCryCanSound();
    playCan();
    els.feedback.textContent = randomItem(config.feedback);
  } else {
    playBubbleSound();
    playBubbles(text);
    els.feedback.textContent = `${randomItem(config.feedback)} 相关话题：${randomItem(topics)}`;
  }

  els.trashInput.value = "";
  updateCharCount();
  renderAll();
}

function playBlast(text) {
  clearLayer();
  const words = ["爽", "解气", "倒完了", "别来沾边", "已爆破", ...text.slice(0, 22).split("").filter(Boolean)];
  words.slice(0, 28).forEach((word, index) => {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.textContent = word;
    const angle = (Math.PI * 2 * index) / Math.max(12, words.length);
    const distance = 80 + Math.random() * 120;
    particle.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    particle.style.setProperty("--r", `${Math.random() * 220 - 110}deg`);
    els.animationLayer.appendChild(particle);
  });
}

function playShred(text) {
  clearLayer();
  const strips = Math.min(42, Math.max(14, text.length));
  for (let index = 0; index < strips; index += 1) {
    const strip = document.createElement("span");
    strip.className = "paper-strip";
    strip.style.left = `${35 + Math.random() * 30}%`;
    strip.style.setProperty("--x", `${Math.random() * 180 - 90}px`);
    strip.style.setProperty("--r", `${Math.random() * 360}deg`);
    strip.style.animationDelay = `${Math.random() * 160}ms`;
    els.animationLayer.appendChild(strip);
  }
}

function playCan() {
  clearLayer();
  const can = document.createElement("div");
  can.className = "sealed-can";
  can.textContent = "封";
  els.animationLayer.appendChild(can);
}

function playBubbles(text) {
  clearLayer();
  const snippets = [text.slice(0, 16), "摊手", "无语", "算了算了", "离谱"];
  snippets.forEach((snippet, index) => {
    const bubble = document.createElement("span");
    bubble.className = "float-bubble";
    bubble.textContent = snippet;
    bubble.style.left = `${22 + index * 14}%`;
    bubble.style.setProperty("--x", `${Math.random() * 110 - 55}px`);
    bubble.style.animationDelay = `${index * 90}ms`;
    els.animationLayer.appendChild(bubble);
  });
}

function clearLayer() {
  els.animationLayer.replaceChildren();
}

function requestTag() {
  els.tagOptions.replaceChildren();
  tags.forEach((tag) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = tag;
    button.addEventListener("click", () => {
      state.tags[tag] = (state.tags[tag] || 0) + 1;
      if (lastEntry) {
        lastEntry.tag = tag;
        const savedLog = state.logs.find((log) => log.id === lastEntry.id);
        if (savedLog) savedLog.tag = tag;
      }
      saveState();
      renderAll();
      els.tagDialog.close();
      showToast(`已贴标签：${tag}`);
    });
    els.tagOptions.appendChild(button);
  });
  els.tagDialog.showModal();
}

function saveLastToRecycle() {
  const entry = state.logs.find((log) => log.id === state.lastDump);
  if (!entry) {
    showToast("还没有可收藏的垃圾，先倒一条。");
    return;
  }
  if (state.recycle.some((item) => item.sourceId === entry.id)) {
    showToast("这条已经躺在回收站了。");
    return;
  }
  const label = entry.tag ? `被“${entry.tag}”气到的名场面` : modeLabel(entry.mode);
  state.recycle.unshift({
    id: crypto.randomUUID(),
    sourceId: entry.id,
    text: entry.text,
    note: `${formatDate(entry.date)} ${label}`,
    date: new Date().toISOString()
  });
  saveState();
  renderRecycle();
  showToast("已塞进快乐黑历史。");
}

function deleteRecycle(id) {
  state.recycle = state.recycle.filter((item) => item.id !== id);
  saveState();
  renderRecycle();
}

function buyReward(id) {
  const reward = rewards.find((item) => item.id === id);
  if (!reward || state.rewards.includes(id)) return;
  if (state.points < reward.cost) {
    showToast("积分不够，继续倒。");
    return;
  }
  state.points -= reward.cost;
  state.rewards.push(id);
  saveState();
  renderAll();
  showToast(`已解锁：${reward.name}`);
}

function renderRewards() {
  els.rewardList.replaceChildren();
  rewards.forEach((reward) => {
    const owned = state.rewards.includes(reward.id);
    const item = document.createElement("div");
    item.className = "reward-item";
    item.innerHTML = `<div><strong>${reward.name}</strong><span>${reward.desc}</span></div>`;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = owned ? "已解锁" : `${reward.cost} 分`;
    button.disabled = owned || state.points < reward.cost;
    button.addEventListener("click", () => buyReward(reward.id));
    item.appendChild(button);
    els.rewardList.appendChild(item);
  });
}

function renderRecycle() {
  els.recycleList.replaceChildren();
  if (!state.recycle.length) {
    els.recycleList.innerHTML = `<div class="recycle-item"><strong>回收站空空</strong><span>倒完以后点“收”，经典破防就会存这里。</span></div>`;
    return;
  }
  state.recycle.slice(0, 5).forEach((item) => {
    const node = document.createElement("div");
    node.className = "recycle-item";
    node.innerHTML = `<button class="delete-note" type="button" title="删除">×</button><strong>${item.note}</strong><span>${item.text}</span>`;
    node.querySelector("button").addEventListener("click", () => deleteRecycle(item.id));
    els.recycleList.appendChild(node);
  });
}

function renderReport() {
  const month = new Date().toISOString().slice(0, 7);
  const monthLogs = state.logs.filter((log) => log.date.startsWith(month));
  const counts = {
    bomb: monthLogs.filter((log) => log.mode === "bomb").length,
    can: monthLogs.filter((log) => log.mode === "can").length,
    bubble: monthLogs.filter((log) => log.mode === "bubble").length
  };
  const total = monthLogs.length;
  const bombPoints = monthLogs.filter((log) => log.mode === "bomb").reduce((sum, log) => sum + log.points, 0);
  els.reportSummary.innerHTML = `
    <div class="metric"><strong>${total}</strong><span>本月倾倒次数</span></div>
    <div class="metric"><strong>${counts.bomb}</strong><span>炸药包使用</span></div>
    <div class="metric"><strong>${bombPoints}</strong><span>怒气消耗分</span></div>
  `;

  const max = Math.max(1, counts.bomb, counts.can, counts.bubble);
  els.bars.innerHTML = Object.entries(counts)
    .map(([mode, count]) => {
      const color = mode === "bomb" ? "#ff5842" : mode === "can" ? "#4da3ff" : "#2ecf91";
      return `<div class="bar-row"><span>${modeLabel(mode)}</span><div class="bar-track"><div class="bar-fill" style="width:${(count / max) * 100}%;background:${color}"></div></div><span>${count}</span></div>`;
    })
    .join("");

  const tagRanks = Object.entries(state.tags).sort((a, b) => b[1] - a[1]);
  els.rank.innerHTML = tagRanks.length
    ? tagRanks.slice(0, 3).map(([tag, count], index) => `<div class="rank-item"><strong>TOP${index + 1} 气人精：${tag}</strong><span>本月被贴 ${count} 次，建议它自行反省，虽然大概率不会。</span></div>`).join("")
    : `<div class="rank-item"><strong>气人排行榜待开张</strong><span>炸完怒气后贴标签，这里就会开始阴阳怪气。</span></div>`;
}

function renderAll() {
  updatePoints();
  renderRewards();
  renderRecycle();
  renderReport();
}

function modeLabel(mode) {
  return mode === "bomb" ? "炸药包" : mode === "can" ? "委屈罐头" : "碎碎念";
}

function formatDate(date) {
  const value = new Date(date);
  return `${value.getFullYear()}.${value.getMonth() + 1}.${value.getDate()}`;
}

function showToast(message) {
  document.querySelectorAll(".toast").forEach((toast) => toast.remove());
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2300);
}

document.querySelectorAll(".mode-button").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

els.dumpBtn.addEventListener("click", () => dump(state.mode));
els.shredBtn.addEventListener("click", () => dump("bomb", "shred"));
els.clearBtn.addEventListener("click", () => {
  els.trashInput.value = "";
  updateCharCount();
});
els.saveBtn.addEventListener("click", saveLastToRecycle);
els.soundBtn.addEventListener("click", toggleSound);
els.trashInput.addEventListener("input", updateCharCount);

setMode(state.mode);
updateSoundButton();
renderAll();
updateCharCount();
