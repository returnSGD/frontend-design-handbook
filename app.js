"use strict";

document.documentElement.classList.remove("no-js");

/** Required page elements are an explicit contract between the HTML and script. */
function element(selector) {
  const node = document.querySelector(selector);
  if (!node) throw new Error(`页面缺少必要元素：${selector}`);
  return node;
}

const toast = element("#toast");
let toastTimer;
function announce(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
}

async function copyText(text) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API 不可用");
    await navigator.clipboard.writeText(text);
    announce("已复制，可以直接使用。");
  } catch (error) {
    // A visible manual path also works when permission or secure context is missing.
    const dialog = element("#copy-fallback");
    const textarea = element("#fallback-text");
    textarea.value = text;
    dialog.showModal();
    textarea.focus();
    textarea.select();
    console.info("自动复制不可用，已提供手动复制入口。", error.name);
  }
}

document.querySelectorAll("[data-copy-target]").forEach(button => {
  button.addEventListener("click", () => copyText(element(`#${button.dataset.copyTarget}`).textContent.trim()));
});
element("#copy-prompt").addEventListener("click", () => copyText(`请使用 excellent-frontend-design 技能完成前端设计。

开始前，请先明确：受众是谁、页面目标是什么、主要行动是什么、已有内容与素材是否真实可靠。
根据场景选择创意表达或雇主品牌与员工体验路线，建立语义色彩、文字层级、间距、网格和组件状态。
写代码前，先用简短方案和布局草图说明视觉选择与内容的关系。检查首屏主角是否明确，标签、编号和边框是否传递信息；避免仅更换名称就能套给任何项目的表达。
先呈现完整内容与核心操作，再安排有主次的动效；操作反馈清楚，按钮与结果用词一致，支持键盘操作和 prefers-reduced-motion。
交付可维护的 HTML、CSS、JS 文件，实际启动预览，检查桌面、窄屏及异常状态，并如实报告验证结果与未验证项。

我的项目：［填写项目］
目标受众：［填写受众］
主要行动：［填写行动］
内容与品牌约束：［填写约束］`));

function selectButton(buttons, attribute, value) {
  buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset[attribute] === value)));
}

const comparisonContent = {
  overall: {
    badCaption: "每个元素都在争夺注意力", goodCaption: "让重点先被看见",
    bad: "主次不分、间距随意、颜色各说各话。", good: "一个焦点、一套节奏、一个清晰的下一步。",
    title: "设计的第一步，是安排注意力。", text: "先让人知道这是什么，再说明为什么需要它，最后给出下一步行动。"
  },
  hierarchy: {
    badCaption: "标题、正文、标签几乎同等响亮", goodCaption: "字号与字重建立阅读顺序",
    bad: "重点难以辨认，读者需要逐字寻找信息。", good: "标题先表达价值，正文解释，按钮承接行动。",
    title: "层级不靠把所有字放大。", text: "用相对差异表达重要程度。保持辅助信息安静，让主标题和主要行动承担视觉重点。"
  },
  spacing: {
    badCaption: "关系相近的信息被拉开", goodCaption: "组内紧凑，组间留出停顿",
    bad: "相关信息远离，标题、正文与按钮挤作一团。", good: "相同关系采用相同间距，阅读节奏更稳定。",
    title: "留白表达的是信息之间的关系。", text: "先把相互关联的内容放在一起，再增加组与组之间的间距。不要为了填满页面而增加装饰。"
  },
  color: {
    badCaption: "低对比与多个强调色并存", goodCaption: "颜色服务于内容和行动",
    bad: "正文淡到难读，次要操作反而更加醒目。", good: "阅读保持清晰，主要行动有一致的语义色。",
    title: "颜色应有职责，而非轮流抢镜。", text: "区分文字、表面、行动和状态。浅色并不自动等于高级；对比不足会直接影响可读性。"
  }
};
const comparisonButtons = [...document.querySelectorAll("[data-comparison]")];
comparisonButtons.forEach(button => button.addEventListener("click", () => {
  const key = button.dataset.comparison;
  const content = comparisonContent[key];
  element("#comparison-grid").dataset.focus = key;
  selectButton(comparisonButtons, "comparison", key);
  element("#bad-caption").textContent = content.badCaption;
  element("#good-caption").textContent = content.goodCaption;
  element("#bad-takeaway").lastChild.textContent = content.bad;
  element("#good-takeaway").lastChild.textContent = content.good;
  const insight = element("#comparison-insight");
  const strong = document.createElement("strong");
  strong.textContent = content.title;
  insight.replaceChildren(strong, document.createTextNode(` ${content.text}`));
}));

const routeContent = {
  creative: {
    kicker: "适用：作品集 / 产品页 / 数字展览", title: "有记忆点，也有清晰的路径。",
    description: "用一致的构图、字体与视觉母题表达主题，让动效承担揭示、连续性或反馈的任务。保留导航、原生滚动和退出路径。",
    brief: "面向第一次接触产品的独立创作者，用清晰的编辑式排版介绍协作工具，让访客理解用途并开始一个项目。"
  },
  employer: {
    kicker: "适用：招聘 / 入职 / 福利 / 关怀服务", title: "让信息可信，让办事轻松。",
    description: "遵循真实品牌与政策，说明适用人群、条件、日期、联系人和下一步。使用平静的反馈，不把生成的人物当作真实员工，不虚构满意度或保密承诺。",
    brief: "面向刚入职的同事，遵循公司真实品牌与已核实的入职政策，以清晰步骤说明办理事项，让同事快速找到适用信息和负责联系人。"
  }
};
const routeButtons = [...document.querySelectorAll("[data-route]")];
routeButtons.forEach(button => button.addEventListener("click", () => {
  const key = button.dataset.route;
  const content = routeContent[key];
  selectButton(routeButtons, "route", key);
  element("#route-kicker").textContent = content.kicker;
  element("#route-title").textContent = content.title;
  element("#route-description").textContent = content.description;
  element("#brief-text").textContent = content.brief;
}));

const fontSize = element("#font-size");
const lineHeight = element("#line-height");
function updateType() {
  const size = Number(fontSize.value);
  const line = Number(lineHeight.value).toFixed(1);
  element("#type-sample").style.fontSize = `${size}px`;
  element("#type-sample").style.lineHeight = line;
  element("#font-output").value = `${size}px`;
  element("#line-output").value = line;
  element("#type-value").textContent = `${size} / ${line}`;
}
fontSize.addEventListener("input", updateType);
lineHeight.addEventListener("input", updateType);
element("#reset-type").addEventListener("click", () => {
  fontSize.value = "16";
  lineHeight.value = "1.8";
  updateType();
});
element("#spacing").addEventListener("input", event => {
  const value = Number(event.currentTarget.value);
  element("#spacing-preview").style.setProperty("--demo-space", `${value}px`);
  element("#spacing-output").value = `${value}px`;
});

const colorContent = {
  text: ["--color-text: #202620", "承担主要阅读。正文与背景应保持足够对比，弱化信息也不能弱到无法阅读。"],
  surface: ["--color-surface: #ffffff", "承载内容与分组。表面色与页面背景要协调；卡片仅用于有意义的内容分组。"],
  action: ["--color-action: #bd3c18", "标识主要行动。不要把每个按钮都设为重点；还需定义悬停、按下、禁用与焦点。"],
  success: ["--color-success: #356148", "表达已完成或成功。配合明确的文字和图标，避免只靠红绿颜色区分状态。"]
};
const colorButtons = [...document.querySelectorAll("[data-color]")];
colorButtons.forEach(button => button.addEventListener("click", () => {
  const key = button.dataset.color;
  selectButton(colorButtons, "color", key);
  element("#color-token").textContent = colorContent[key][0];
  element("#color-description").textContent = colorContent[key][1];
}));

const noteForm = element("#note-form");
const noteInput = element("#note-title");
const saveButton = element("#save-note");
const failureOption = element("#simulate-failure");
const formStatus = element("#form-status");
let saving = false;
function setFormStatus(state, text) {
  formStatus.dataset.state = state;
  formStatus.setAttribute("role", state === "error" ? "alert" : "status");
  formStatus.setAttribute("aria-live", state === "error" ? "assertive" : "polite");
  formStatus.textContent = text;
}
noteInput.addEventListener("input", () => noteInput.setCustomValidity(""));
noteForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (saving) return;
  if (!noteInput.value.trim()) {
    noteInput.setCustomValidity("请输入笔记标题，不能只包含空格。");
    noteInput.reportValidity();
    setFormStatus("error", "请先填写有效的笔记标题。");
    return;
  }
  if (!noteForm.reportValidity()) return;
  const shouldFail = failureOption.checked;
  saving = true;
  saveButton.disabled = true;
  saveButton.setAttribute("aria-busy", "true");
  noteInput.readOnly = true;
  failureOption.disabled = true;
  element("#save-label").textContent = "正在保存…";
  element("#save-icon").textContent = "◷";
  setFormStatus("loading", "正在模拟保存，请稍候。");
  await new Promise(resolve => setTimeout(resolve, 900));
  saving = false;
  saveButton.disabled = false;
  saveButton.removeAttribute("aria-busy");
  noteInput.readOnly = false;
  failureOption.disabled = false;
  element("#save-label").textContent = shouldFail ? "重试保存" : "再次体验";
  element("#save-icon").textContent = shouldFail ? "↻" : "✓";
  setFormStatus(shouldFail ? "error" : "success", shouldFail
    ? "模拟保存失败。输入已保留；取消“模拟一次请求失败”后可重试。"
    : "模拟保存成功。此演示不会发送或持久保存笔记。");
});
// Keep the static form inert until its simulation handler is available.
noteInput.disabled = false;

const motionContent = {
  feedback: { duration: 180, title: "反馈要跟得上操作。", text: "轻微缩放传达“已按下”。过长的弹跳会让人等待，也可能打断正在进行的任务。", markup: '<div class="animated-target demo-save"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>保存改动</div>' },
  reveal: { duration: 320, title: "揭示内容，保持阅读连续。", text: "小幅位移配合透明度足以表达出现。大幅飞入与旋转会转移注意力；内容不应依赖动画完成才可阅读。", markup: '<div class="animated-target reveal-card"><small>设计笔记</small><strong>让内容自然出现</strong><p>阅读顺序清楚，细节逐步展开。</p></div>' },
  continuity: { duration: 280, title: "位置变化，应有连续的线索。", text: "过渡帮助用户理解同一个对象去了哪里。保持形态与方向连续，比来回摇晃更有解释力。", markup: '<div class="animated-target continuity-card"><span class="continuity-mark" aria-hidden="true">▤</span><div><strong>设计笔记</strong><p>从草稿到已归档</p></div></div>' }
};
const motionButtons = [...document.querySelectorAll("[data-motion]")];
const durationInput = element("#duration");
const easingInput = element("#easing");
const reduceInput = element("#reduce-motion");
const handbookReduceInput = element("#handbook-reduce-motion");
const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let selectedMotion = "feedback";
let animations = [];
let playbackSequence = 0;
const easingNames = { "ease-out": "自然减速", linear: "匀速", "ease-in-out": "平滑进出" };
function cancelAnimations() {
  playbackSequence += 1;
  animations.forEach(animation => animation.cancel());
  animations = [];
  element("#replay-motion").removeAttribute("aria-busy");
}
function updateMotionMeta() {
  const duration = Number(durationInput.value);
  element("#duration-output").value = `${duration}ms`;
  element("#motion-good-meta").textContent = `${duration}ms / ${easingNames[easingInput.value]}`;
}
function reducedMotion() { return systemMotion.matches || reduceInput.checked; }
function syncMotionPreference() {
  cancelAnimations();
  if (systemMotion.matches) reduceInput.checked = true;
  reduceInput.disabled = systemMotion.matches;
  const reduced = reducedMotion();
  handbookReduceInput.checked = reduced;
  handbookReduceInput.disabled = systemMotion.matches;
  document.documentElement.dataset.reducedMotion = String(reduced);
  element("#motion-preference-note").textContent = systemMotion.matches
    ? "系统已启用减少动态效果，本页将尊重该设置。示例保留静态内容。"
    : reduced ? "已减少动态效果：示例保持静止，信息和操作完整保留。" : "效果保持静止，点击重播后开始。";
}
motionButtons.forEach(button => button.addEventListener("click", () => {
  cancelAnimations();
  selectedMotion = button.dataset.motion;
  const content = motionContent[selectedMotion];
  selectButton(motionButtons, "motion", selectedMotion);
  // Markup is fixed local teaching content, never user input or remote HTML.
  element("#motion-bad").innerHTML = content.markup;
  element("#motion-good").innerHTML = content.markup;
  durationInput.value = String(content.duration);
  element("#motion-insight-title").textContent = content.title;
  element("#motion-insight-text").textContent = content.text;
  updateMotionMeta();
}));
durationInput.addEventListener("input", () => { cancelAnimations(); updateMotionMeta(); });
easingInput.addEventListener("change", () => { cancelAnimations(); updateMotionMeta(); });
reduceInput.addEventListener("change", syncMotionPreference);
handbookReduceInput.addEventListener("change", () => {
  reduceInput.checked = handbookReduceInput.checked;
  syncMotionPreference();
});
systemMotion.addEventListener("change", syncMotionPreference);
element("#replay-motion").addEventListener("click", async () => {
  cancelAnimations();
  if (reducedMotion()) {
    announce("已启用减少动态效果，示例保持静止。可以继续阅读两种做法的区别。");
    return;
  }
  if (typeof Element.prototype.animate !== "function") {
    announce("此浏览器不支持动画演示，静态内容与说明仍可阅读。");
    return;
  }
  const bad = element("#motion-bad .animated-target");
  const good = element("#motion-good .animated-target");
  const frames = {
    feedback: {
      bad: [{ transform: "scale(1) rotate(0deg)" }, { transform: "translateY(-30px) scale(1.2) rotate(-9deg)", offset: .35 }, { transform: "translateY(8px) rotate(5deg)", offset: .7 }, { transform: "scale(1) rotate(0deg)" }],
      good: [{ transform: "scale(1)" }, { transform: "scale(.96)", offset: .45 }, { transform: "scale(1)" }]
    },
    reveal: {
      bad: [{ transform: "translateY(90px) rotate(-14deg)", opacity: 0 }, { transform: "translateY(-18px) rotate(7deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }],
      good: [{ transform: "translateY(10px)", opacity: .3 }, { transform: "translateY(0)", opacity: 1 }]
    },
    continuity: {
      bad: [{ transform: "translateX(-80px) rotate(-10deg)", opacity: .2 }, { transform: "translateX(45px) rotate(8deg)", opacity: 1, offset: .4 }, { transform: "translateX(-25px)", offset: .75 }, { transform: "none", opacity: 1 }],
      good: [{ transform: "translateX(-24px)", opacity: .5 }, { transform: "translateX(0)", opacity: 1 }]
    }
  }[selectedMotion];
  animations = [bad.animate(frames.bad, { duration: 1100, easing: "ease-in-out" }), good.animate(frames.good, { duration: Number(durationInput.value), easing: easingInput.value })];
  const sequence = playbackSequence;
  element("#replay-motion").setAttribute("aria-busy", "true");
  // Cancellation is expected when replay, parameters, or the selected example change.
  const results = await Promise.allSettled(animations.map(animation => animation.finished));
  const unexpected = results.find(result => result.status === "rejected" && result.reason?.name !== "AbortError");
  if (unexpected) {
    console.error("动效播放失败。", unexpected.reason);
    announce("动效播放失败，静态示例仍可阅读。");
  }
  if (sequence === playbackSequence) {
    animations = [];
    element("#replay-motion").removeAttribute("aria-busy");
  }
});
syncMotionPreference();

const checklistInputs = [...document.querySelectorAll("[data-check]")];
const checklistKey = "frontend-fieldnotes-checklist-v1";
let storageUsable = true;
function updateChecklist(persist = true) {
  const checked = checklistInputs.filter(input => input.checked).map(input => input.dataset.check);
  element("#check-count").textContent = `已检查 ${checked.length} / ${checklistInputs.length} 项`;
  element("#check-progress").value = checked.length;
  if (persist && storageUsable) {
    try { localStorage.setItem(checklistKey, JSON.stringify(checked)); }
    catch (error) {
      storageUsable = false;
      console.warn("清单记录无法持久保存。", error.name);
      announce("浏览器无法保存记录，本页勾选仍然可用。");
    }
  }
}
try {
  const saved = localStorage.getItem(checklistKey);
  if (saved !== null) {
    const values = JSON.parse(saved);
    const allowed = new Set(checklistInputs.map(input => input.dataset.check));
    if (!Array.isArray(values) || values.some(value => typeof value !== "string" || !allowed.has(value))) {
      throw new TypeError("清单存储格式无效");
    }
    checklistInputs.forEach(input => { input.checked = values.includes(input.dataset.check); });
  }
} catch (error) {
  storageUsable = false;
  console.warn("无法恢复清单记录。", error.name);
  announce("清单历史记录不可用；你可以在当前页重新勾选。");
}
updateChecklist(false);
checklistInputs.forEach(input => input.addEventListener("change", () => updateChecklist()));
element("#reset-checklist").addEventListener("click", () => {
  checklistInputs.forEach(input => { input.checked = false; });
  updateChecklist();
  announce("交付清单已重置。");
});

const menuToggle = element("#menu-toggle");
const sidebar = element("#sidebar");
const navLinks = [...document.querySelectorAll(".nav-item")];
function closeMenu(returnFocus = false) {
  sidebar.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.firstChild.textContent = "打开目录 ";
  if (returnFocus) menuToggle.focus();
}
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  sidebar.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.firstChild.textContent = open ? "关闭目录 " : "打开目录 ";
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && sidebar.classList.contains("is-open")) closeMenu(true);
});
document.addEventListener("click", event => {
  if (!sidebar.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});
navLinks.forEach(link => link.addEventListener("click", event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  closeMenu();
  const section = element(link.hash);
  const heading = element(`${link.hash} h1, ${link.hash} h2`);
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  section.scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}));

if ("IntersectionObserver" in window) {
  const visibility = new Map();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => visibility.set(entry.target.id, entry));
    const current = [...visibility.values()].filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (!current) return;
    navLinks.forEach(link => {
      const active = link.hash === `#${current.target.id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-15% 0px -60% 0px", threshold: 0 });
  document.querySelectorAll(".observed-section").forEach(section => observer.observe(section));
}
