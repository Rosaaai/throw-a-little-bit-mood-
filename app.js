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
const peekCost = 6;
const mockFriends = [
  {
    id: "friend_momo",
    name: "摸鱼搭子",
    vibe: "职场垃圾偏多",
    pile: [
      { mood: "炸药包", rage: 82, tag: "甩锅大王", topic: "职场锅具展", summary: "某位气人精在某个工作场景里，把一口锅精准投递给了垃圾主人。关键词：已读不回、甩锅、血压上升。" },
      { mood: "碎碎念", rage: 36, tag: "会议刺客", topic: "会议精神损耗", summary: "一场本来可以三句话结束的沟通，被扩写成了大型精神体能测试。" },
      { mood: "委屈罐头", rage: 61, tag: "无效领导", topic: "努力但无人在意", summary: "垃圾主人明明认真处理了很多事，结果被一句轻飘飘的话打包成了空气。" }
    ]
  },
  {
    id: "friend_boba",
    name: "奶茶判官",
    vibe: "生活小破事专家",
    pile: [
      { mood: "碎碎念", rage: 29, tag: "奶茶翻车", topic: "糖分诈骗现场", summary: "某杯饮品在甜度管理上非常叛逆，成功让垃圾主人开始怀疑菜单。" },
      { mood: "炸药包", rage: 74, tag: "阴阳怪气", topic: "人类迷惑行为", summary: "某位不具名选手用几句轻飘飘的话完成了一次精准添堵。" },
      { mood: "委屈罐头", rage: 47, tag: "已读乱回", topic: "消息沟通塌方", summary: "垃圾主人发出的认真表达，被对方用非常随机的方式接住了，接得很歪。" }
    ]
  },
  {
    id: "friend_spark",
    name: "火花同学",
    vibe: "情绪烟花库存充足",
    pile: [
      { mood: "炸药包", rage: 91, tag: "画饼大师", topic: "饼类食品安全", summary: "某个承诺被画得香气扑鼻，但落地时连包装袋都没看见。" },
      { mood: "碎碎念", rage: 33, tag: "流程黑洞", topic: "表格宇宙漂流", summary: "垃圾主人只是想办一件小事，却误入了一串看不到出口的流程。" },
      { mood: "委屈罐头", rage: 58, tag: "杠精本精", topic: "表达被拆台", summary: "一句正常分享被某位选手现场拆成八段，垃圾主人选择把烦躁封罐。" }
    ]
  }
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
  soundEnabled: true,
  privacySettings: {
    allowSanitizedPeek: false
  },
  viewOrders: [],
  pointsLedger: []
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
  allowPeekToggle: $("#allowPeekToggle"),
  friendSelect: $("#friendSelect"),
  peekBtn: $("#peekBtn"),
  socialResult: $("#socialResult"),
  socialLedger: $("#socialLedger"),
  tagDialog: $("#tagDialog"),
  tagOptions: $("#tagOptions")
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    return {
      ...defaultState,
      ...saved,
      privacySettings: {
        ...defaultState.privacySettings,
        ...(saved?.privacySettings || {})
      },
      viewOrders: saved?.viewOrders || [],
      pointsLedger: saved?.pointsLedger || []
    };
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

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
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
  state.pointsLedger.unshift({
    id: crypto.randomUUID(),
    type: "earn_dump",
    amount: entry.points,
    note: `${modeLabel(mode)}倾倒奖励`,
    date: entry.date
  });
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
    node.innerHTML = `<button class="delete-note" type="button" title="删除">×</button><strong>${escapeHtml(item.note)}</strong><span>${escapeHtml(item.text)}</span>`;
    node.querySelector("button").addEventListener("click", () => deleteRecycle(item.id));
    els.recycleList.appendChild(node);
  });
}

function renderFriends() {
  els.friendSelect.replaceChildren();
  mockFriends.forEach((friend) => {
    const option = document.createElement("option");
    option.value = friend.id;
    option.textContent = `${friend.name} · ${friend.vibe}`;
    els.friendSelect.appendChild(option);
  });
}

function maskSensitiveText(text) {
  return cleanText(text)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "某个邮箱")
    .replace(/1[3-9]\d{9}/g, "某个手机号")
    .replace(/[A-Za-z][A-Za-z0-9_-]{5,}/g, "某个账号")
    .replace(/[\u4e00-\u9fa5]{2,3}(?=(今天|昨天|又|在|把|说|给|跟|和|是|：|:))/g, "某位朋友")
    .replace(/(公司|学校|小区|医院|办公室|部门|项目组|群里)/g, "某个地方");
}

function sanitizeOwnEntry(entry) {
  const tag = entry.tag || randomItem(tags);
  const masked = maskSensitiveText(entry.text);
  const short = masked.length > 34 ? `${masked.slice(0, 34)}...` : masked;
  const templates = {
    bomb: `一袋${tag}味的高压垃圾：${short}。原文已打码，只保留血压曲线。`,
    can: `一罐不具名委屈：${short}。细节已密封，朋友只能看到情绪轮廓。`,
    bubble: `一串日常小破事泡泡：${short}。具体人和地点已被垃圾车拉走。`
  };
  return {
    mood: modeLabel(entry.mode),
    rage: Math.min(99, 28 + entry.points * 9),
    tag,
    topic: entry.mode === "bomb" ? "火气样本" : entry.mode === "can" ? "委屈切片" : "碎碎念泡泡",
    summary: templates[entry.mode] || templates.bubble
  };
}

function renderSocial() {
  els.allowPeekToggle.checked = state.privacySettings.allowSanitizedPeek;
  els.peekBtn.textContent = `${peekCost} 分偷翻`;
  els.peekBtn.disabled = state.points < peekCost;

  const visibleCount = state.privacySettings.allowSanitizedPeek ? state.logs.length : 0;
  const lastOrder = state.viewOrders[0];
  if (!lastOrder) {
    els.socialResult.innerHTML = `
      <div class="peek-empty">
        <strong>还没翻过朋友垃圾堆</strong>
        <span>选个朋友，花 ${peekCost} 分随机翻一袋脱敏垃圾。你的原文也默认不会被别人看见。</span>
      </div>
    `;
  } else {
    els.socialResult.innerHTML = renderPeekCard(lastOrder);
  }

  const recentLedger = state.pointsLedger.filter((item) => item.type.startsWith("peek")).slice(0, 3);
  const ledgerRows = recentLedger.length
    ? recentLedger.map((item) => `<div><strong>${item.amount > 0 ? "+" : ""}${item.amount} 分</strong><span>${escapeHtml(item.note)}</span></div>`).join("")
    : `<div><strong>可被翻垃圾：${visibleCount} 袋</strong><span>${state.privacySettings.allowSanitizedPeek ? "好友未来只能看到脱敏摘要。" : "当前关闭，别人翻不到你的垃圾。"}</span></div>`;
  els.socialLedger.innerHTML = ledgerRows;
}

function renderPeekCard(order) {
  const trash = order.trash;
  return `
    <article class="peek-card">
      <div class="peek-card-top">
        <span>${escapeHtml(order.friendName)}</span>
        <strong>怒气值 ${trash.rage}</strong>
      </div>
      <h4>你翻到一袋${escapeHtml(trash.topic)}</h4>
      <p>${escapeHtml(trash.summary)}</p>
      <div class="peek-tags">
        <span>${escapeHtml(trash.mood)}</span>
        <span>${escapeHtml(trash.tag)}</span>
        <span>已脱敏</span>
      </div>
    </article>
  `;
}

function spendPoints(amount, note) {
  state.points -= amount;
  state.pointsLedger.unshift({
    id: crypto.randomUUID(),
    type: "peek_spend",
    amount: -amount,
    note,
    date: new Date().toISOString()
  });
}

function peekFriendTrash() {
  if (state.points < peekCost) {
    showToast("积分不够，先去倒点垃圾攒一攒。");
    return;
  }
  const friend = mockFriends.find((item) => item.id === els.friendSelect.value) || mockFriends[0];
  const trash = randomItem(friend.pile);
  spendPoints(peekCost, `偷偷翻看了${friend.name}的脱敏垃圾`);
  const order = {
    id: crypto.randomUUID(),
    friendId: friend.id,
    friendName: friend.name,
    cost: peekCost,
    trash,
    date: new Date().toISOString()
  };
  state.viewOrders.unshift(order);
  saveState();
  playBubbleSound();
  renderAll();
  showToast("翻到了，放心，只有脱敏版。");
}

function toggleAllowPeek() {
  state.privacySettings.allowSanitizedPeek = els.allowPeekToggle.checked;
  if (state.privacySettings.allowSanitizedPeek && state.logs.length) {
    const latestSanitized = sanitizeOwnEntry(state.logs[0]);
    state.pointsLedger.unshift({
      id: crypto.randomUUID(),
      type: "peek_privacy",
      amount: 0,
      note: `已开放脱敏池，例如：${latestSanitized.tag}`,
      date: new Date().toISOString()
    });
  }
  saveState();
  renderSocial();
  showToast(state.privacySettings.allowSanitizedPeek ? "已开放脱敏垃圾池，原文不出门。" : "已关门，朋友暂时翻不到。");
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
  renderSocial();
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
els.peekBtn.addEventListener("click", peekFriendTrash);
els.allowPeekToggle.addEventListener("change", toggleAllowPeek);
els.trashInput.addEventListener("input", updateCharCount);

setMode(state.mode);
updateSoundButton();
renderFriends();
renderAll();
updateCharCount();
