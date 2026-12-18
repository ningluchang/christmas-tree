import "./style.css";
import { createChristmasScene } from "./scene.js";
const paths = {
  sound:
    '<path d="m11 5-6 4H2v6h3l6 4V5Z M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  snow: '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3"/>',
  rotate:
    '<path d="M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1"/>',
  save: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  star: '<path d="m12 2 2.8 6.5L22 9l-5.5 4.7 1.7 7.3-6.2-3.8L5.8 21l1.7-7.3L2 9l7.2-.5L12 2Z"/>',
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths[n] +
  "</svg>";
document.querySelector("#app").innerHTML =
  '<div class="scene" id="scene" aria-label="可拖动旋转的三维圣诞树"></div><div class="vignette"></div><header><a class="brand" href="./" aria-label="NOËL 首页">NOËL<span>✧</span></a><span class="edition">A LITTLE CHRISTMAS MAGIC · 2026</span><button class="sound pill" id="sound" aria-label="切换音乐" aria-pressed="false">' +
  icon("sound") +
  '<span>声音关闭</span><i></i></button></header><main><section class="intro"><div class="eyebrow"><span></span> THE SEASON OF WONDER</div><h1>Let your<br>wishes <em>glow.</em></h1><p class="chinese-title">把愿望，交给星光。</p><p class="description">在这个冬夜，为你点亮一棵圣诞树。<br>愿所有微小的期待，都闪闪发光。</p><button class="wish-button" id="wish-open">' +
  icon("star") +
  '<span>许下一个心愿</span><span class="arrow">↗</span></button><div class="intro-note">A MOMENT OF MAGIC, JUST FOR YOU.</div></section><div class="tree-caption"><span class="tiny-star">✧</span><span id="tree-label">THE GOLDEN HOUR</span><div>为平凡的日子，添一点奇迹</div></div><aside class="settings" aria-label="场景设置"><div class="panel-heading">MAKE IT YOURS <span>✦</span></div><div class="setting-label">树的色彩 <span>TREE PALETTE</span></div><div class="palettes"><button class="palette selected" data-theme="gold" aria-label="香槟金" aria-pressed="true"><i class="gold"></i><span>香槟金</span></button><button class="palette" data-theme="ice" aria-label="冰晶蓝" aria-pressed="false"><i class="ice"></i><span>冰晶蓝</span></button><button class="palette" data-theme="rose" aria-label="玫瑰红" aria-pressed="false"><i class="rose"></i><span>玫瑰红</span></button></div><div class="panel-divider"></div><div class="toggle-row"><span>' +
  icon("snow") +
  '冬日飘雪</span><button class="switch on" id="snow" role="switch" aria-checked="true" aria-label="冬日飘雪"></button></div><div class="toggle-row"><span>' +
  icon("rotate") +
  '自动旋转</span><button class="switch on" id="rotate" role="switch" aria-checked="true" aria-label="自动旋转"></button></div><div class="panel-divider"></div><button class="save-button" id="save">' +
  icon("save") +
  '保存这份美好<span>↗</span></button></aside></main><footer><div class="christmas">Merry Christmas<span>愿你心有暖意，眼有星光。</span></div><div class="interaction-hint"><span class="mouse"></span>拖动旋转 <b>·</b> 滚动缩放</div><button id="fullscreen" class="fullscreen" aria-label="切换全屏">' +
  icon("expand") +
  '</button></footer><div class="toast" role="status" aria-live="polite"></div><dialog id="wish-dialog"><button class="dialog-close" aria-label="关闭">×</button><div class="dialog-star">✧</div><div class="eyebrow">A WISH UPON A STAR</div><h2>让心愿闪闪发光</h2><p>写下此刻的期待，星光会替你珍藏。</p><form id="wish-form"><label class="sr-only" for="wish-input">你的心愿</label><textarea id="wish-input" maxlength="100" required placeholder="愿新的一年……" rows="3"></textarea><div class="form-meta"><span>仅保存在当前设备</span><span id="count">0 / 100</span></div><button class="wish-button" type="submit">' +
  icon("star") +
  '点亮我的心愿<span class="arrow">↗</span></button></form></dialog>';
const toast = (message) => {
  const n = document.querySelector(".toast");
  n.textContent = message;
  n.classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => n.classList.remove("visible"), 3200);
};
let scene;
try {
  scene = createChristmasScene(document.querySelector("#scene"));
} catch (e) {
  console.error(e);
  document.querySelector("#scene").innerHTML =
    '<div class="fallback">✧<p>星光正在等你</p><small>请使用支持 WebGL 的现代浏览器，并开启硬件加速。</small></div>';
}
const labels = {
  gold: "THE GOLDEN HOUR",
  ice: "A WINTER REVERIE",
  rose: "A ROSY LITTLE CHRISTMAS",
};
document.querySelectorAll(".palette").forEach((button) =>
  button.addEventListener("click", () => {
    document.querySelectorAll(".palette").forEach((b) => {
      b.classList.toggle("selected", b === button);
      b.setAttribute("aria-pressed", String(b === button));
    });
    document.documentElement.dataset.theme = button.dataset.theme;
    document.querySelector("#tree-label").textContent =
      labels[button.dataset.theme];
    scene?.setTheme(button.dataset.theme);
  }),
);
for (const name of ["snow", "rotate"])
  document.querySelector("#" + name).addEventListener("click", (e) => {
    const b = e.currentTarget,
      on = b.getAttribute("aria-checked") !== "true";
    b.setAttribute("aria-checked", String(on));
    b.classList.toggle("on", on);
    scene?.[name === "snow" ? "setSnow" : "setRotate"](on);
  });
const dialog = document.querySelector("#wish-dialog"),
  input = document.querySelector("#wish-input");
document.querySelector("#wish-open").addEventListener("click", () => {
  try {
    input.value = localStorage.getItem("noel-wish") || "";
  } catch {}
  document.querySelector("#count").textContent = input.value.length + " / 100";
  dialog.showModal();
});
document
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
input.addEventListener(
  "input",
  () =>
    (document.querySelector("#count").textContent =
      input.value.length + " / 100"),
);
document.querySelector("#wish-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!input.value.trim()) {
    input.setCustomValidity("写下一个小小的心愿吧");
    input.reportValidity();
    input.setCustomValidity("");
    return;
  }
  let saved = true;
  try {
    localStorage.setItem("noel-wish", input.value.trim());
  } catch {
    saved = false;
  }
  dialog.close();
  scene?.celebrate();
  toast(
    saved
      ? "✦ 心愿已珍藏。愿你所愿，皆有回响。"
      : "✦ 星光已点亮（当前浏览器无法保存心愿）",
  );
});
document.querySelector("#save").addEventListener("click", async () => {
  if (!scene) return toast("当前浏览器无法生成画面");
  try {
    await scene.save();
    toast("你的圣诞星光，已保存为图片");
  } catch {
    toast("图片保存失败，请再试一次");
  }
});
document.querySelector("#fullscreen").addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast("当前浏览器不支持全屏模式");
  }
});
let audio,
  musicTimer,
  playing = false,
  step = 0;
const melody = [
  76, 0, 79, 83, 81, 79, 76, 74, 72, 0, 76, 79, 74, 0, 71, 74, 76, 0, 79, 84,
  83, 79, 81, 0, 79, 76, 74, 71, 72, 0, 0, 0,
];
function musicTick() {
  if (!playing) return;
  const note = melody[step++ % melody.length];
  if (note) {
    const t = audio.currentTime,
      gain = audio.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
    gain.connect(audio.destination);
    [1, 2.001].forEach((ratio, i) => {
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.type = "sine";
      o.frequency.value = 440 * 2 ** ((note - 69) / 12) * ratio;
      g.gain.value = i ? 0.22 : 1;
      o.connect(g);
      g.connect(gain);
      o.start(t);
      o.stop(t + 2);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    });
    setTimeout(() => gain.disconnect(), 2200);
  }
}
document.querySelector("#sound").addEventListener("click", async () => {
  try {
    if (!audio)
      audio = new (window.AudioContext || window.webkitAudioContext)();
    playing = !playing;
    if (playing) {
      await audio.resume();
      musicTick();
      musicTimer = setInterval(musicTick, 480);
    } else {
      clearInterval(musicTimer);
      await audio.suspend();
    }
    const b = document.querySelector("#sound");
    b.setAttribute("aria-pressed", String(playing));
    b.querySelector("span").textContent = playing ? "冬日旋律" : "声音关闭";
    b.classList.toggle("active", playing);
  } catch {
    playing = false;
    toast("当前浏览器无法播放声音");
  }
});
