(() => {
  "use strict";
  const root = document.querySelector("#content-atlas");
  if (!root) return;
  const lessons = [...root.querySelectorAll("[data-ca-lesson]")];
  const groups = [...root.querySelectorAll("[data-ca-group]")];
  const filterButtons = [...root.querySelectorAll("[data-ca-filter]")];
  const announce = (lesson, text) => { lesson.querySelector(".ca-live-status").textContent = text; };
  const all = (lesson, selector) => [...lesson.querySelectorAll(selector)];
  function setFilter(key) {
    groups.forEach(group => { group.hidden = key !== "all" && group.dataset.caGroup !== key; });
    filterButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.caFilter === key)));
    const count = groups.filter(group => !group.hidden).reduce((sum, group) => sum + group.querySelectorAll("[data-ca-lesson]").length, 0);
    root.querySelector(".ca-filter-status").textContent = `当前显示 ${count} 个案例`;
  }
  filterButtons.forEach(button => button.addEventListener("click", () => setFilter(button.dataset.caFilter)));
  root.querySelectorAll(".ca-group-links a").forEach(link => link.addEventListener("click", () => setFilter("all")));
  // Direct case links remain useful even after a theme has been filtered out.
  function revealHash() {
    if (!location.hash.startsWith("#ca-")) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest("[data-ca-group]")?.hidden) setFilter("all");
  }
  window.addEventListener("hashchange", revealHash);
  revealHash();

  const emptyStates = {
    first: ["还没有项目", "创建后，你的练习项目会显示在这里。", "创建演示项目", "演示项目已创建", "排版练习项目已加入当前页面。"],
    search: ["没有找到匹配项目", "试试更短的关键词，或清除当前搜索。", "清除搜索", "搜索已清除", "已恢复全部 3 个演示项目。"],
    filter: ["当前筛选没有结果", "项目仍然存在，可以放宽或重置筛选条件。", "重置筛选", "筛选已重置", "已恢复全部 3 个演示项目。"],
    permission: ["你没有查看权限", "内容是否存在尚未查询。可向项目负责人申请访问。", "查看申请说明", "访问申请说明", "真实产品应提供负责人和申请途径。此演示不会发送申请。"]
  };
  const permissionStates = {
    ready: ["报告可用，可以查看当前进度。", "查看演示报告"],
    login: ["需要登录后才能查看。登录后应返回当前报告。", "查看登录说明"],
    denied: ["当前身份没有报告权限。请联系项目负责人申请访问。", "查看申请说明"],
    maintenance: ["报告服务正在维护，当前无法读取。可以稍后重试。", "重试演示服务"]
  };
  const longTitles = {
    short: "本周练习已更新",
    long: "本周的内容层级、响应式布局与键盘交互综合练习已经更新，请先阅读任务说明再开始实践",
    mixed: "frontend_design_review_accessibility_responsive_layout_release_checklist_v2"
  };
  const trustStates = {
    verified: ["示范：已核实资料的呈现格式", "上季度完成 12 场学习活动", "应注明统计范围、时间、记录来源与负责人。"],
    pending: ["信息待确认 · 暂不作为决策依据", "活动统计正在核对", "尚未确认完整统计范围与记录，不应展示确定的完成数量。"],
    demo: ["教学占位 · 虚构数据", "示例：12 场学习活动", "这是一段用于练习排版的虚构内容，不能作为实际组织成绩。"]
  };
  lessons.forEach(lesson => {
    const type = lesson.dataset.caLesson;
    const input = key => lesson.querySelector(`[data-ca-input="${key}"]`);
    const output = key => lesson.querySelector(`[data-ca-output="${key}"]`);
    function bindInput(key, handler) {
      const node = input(key);
      if (!node) return;
      node.addEventListener(node.type === "range" ? "input" : "change", () => handler(node));
      handler(node);
    }
    const rangeRoles = { ratio: ["--ca-ratio", ""], gap: ["--ca-gap", "px"], density: ["--ca-density", "px"], crop: ["--ca-crop", "%"], width: ["--ca-width", "%"], target: ["--ca-target", "px"] };
    for (const [key, [property, unit]] of Object.entries(rangeRoles)) {
      bindInput(key, node => {
        const value = Number(node.value);
        lesson.style.setProperty(property, `${value}${unit}`);
        output(key).value = `${value}${unit}`;
      });
    }
    bindInput("keyword", node => {
      all(lesson, "[data-ca-keyword]").forEach(block => block.classList.toggle("ca-match", node.value !== "" && block.dataset.caKeyword === node.value));
      announce(lesson, node.value ? `已标出“${node.value}”信息所在分组；比较左侧需要逐句寻找的成本。` : "已恢复完整阅读，不强调任何分组。");
    });
    bindInput("dimension", node => {
      all(lesson, "[data-ca-dimension]").forEach(block => block.classList.toggle("ca-match", node.value !== "all" && block.dataset.caDimension === node.value));
      announce(lesson, node.value === "all" ? "展示全部比较维度。" : `已强调 ${node.selectedOptions[0].textContent}，检查同字段是否排列一致。`);
    });
    bindInput("priority", node => {
      all(lesson, ".ca-good [data-ca-tile]").forEach(tile => {
        const selected = tile.dataset.caTile === node.value;
        tile.classList.toggle("ca-priority", selected);
      });
      announce(lesson, `已把“${node.selectedOptions[0].textContent}”设为右侧重点；面积应服务于内容价值。`);
    });
    bindInput("touch", node => {
      lesson.classList.toggle("ca-touch", node.checked);
      announce(lesson, node.checked ? "模拟没有悬停的设备：左侧隐藏信息无法发现，右侧内容和按钮仍可用。" : "恢复指针悬停。右侧依然提供明确的补充说明入口。");
    });
    bindInput("long-title", node => {
      all(lesson, "[data-ca-title]").forEach(title => { title.textContent = node.checked ? "让内容在窄屏、长标题与真实阅读任务中仍然保持清晰层次" : "让内容有层次"; });
    });
    bindInput("empty-state", node => {
      const [title, description, action] = emptyStates[node.value];
      lesson.querySelector("[data-ca-empty-title]").textContent = title;
      lesson.querySelector("[data-ca-empty-description]").textContent = description;
      lesson.querySelector(".ca-good [data-ca-action=empty-recover]").textContent = action;
      lesson.querySelector(".ca-recovered-projects")?.remove();
      announce(lesson, `当前模拟：${node.selectedOptions[0].textContent}。检查原因、下一步与按钮是否一致。`);
    });
    bindInput("permission", node => {
      all(lesson, "[data-ca-permission-text]").forEach(text => { text.textContent = text.closest(".ca-good") ? permissionStates[node.value][0] : node.value === "ready" ? "报告可用。" : "暂无数据。"; });
      lesson.querySelector(".ca-good [data-ca-action=permission]").textContent = permissionStates[node.value][1];
      announce(lesson, "这里只切换教学状态，不会登录、发送申请或查询远程报告。");
    });
    bindInput("hitbox", node => lesson.classList.toggle("ca-hitbox", node.checked));
    bindInput("contrast", node => {
      const gray = Number(node.value);
      lesson.style.setProperty("--ca-gray", gray);
      const channel = gray / 255;
      const luminance = channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
      const ratio = 1.05 / (luminance + .05);
      output("contrast").value = `${ratio.toFixed(2)}:1`;
      announce(lesson, `右侧文字与白色背景的对比为 ${ratio.toFixed(2)}:1；普通正文目标 4.5:1，当前${ratio >= 4.5 ? "达到" : "未达到"}。`);
    });
    bindInput("content-length", node => {
      all(lesson, "[data-ca-long]").forEach(title => { title.textContent = longTitles[node.value]; });
      announce(lesson, "同一段完整标题已写入两侧。左侧会截断，右侧按内容换行。");
    });
    bindInput("trust", node => {
      const [badge, title, copy] = trustStates[node.value];
      all(lesson, "[data-ca-trust-badge]").forEach(text => { text.textContent = badge; });
      all(lesson, "[data-ca-trust-title]").forEach(text => { text.textContent = text.closest(".ca-good") ? title : "上季度完成 12 场学习活动"; });
      all(lesson, "[data-ca-trust-copy]").forEach(text => { text.textContent = text.closest(".ca-good") ? copy : "关注我们的学习成果。"; });
      announce(lesson, `已切换为“${node.selectedOptions[0].textContent}”呈现格式；所有数值仍为教学数据。`);
    });

    if (type === "field-label") {
      all(lesson, "[data-ca-email]").forEach(field => field.addEventListener("input", () => {
        announce(lesson, field.value ? "输入后占位提示消失。比较两侧是否仍能辨认输入内容是什么。内容只留在本页。" : "输入框已清空。标签应始终存在，不依赖占位提示。");
      }));
    }
    if (type === "validation") {
      all(lesson, "[data-ca-name]").forEach((field, index) => {
        const message = field.closest(".ca-canvas").querySelector(".ca-validation-message");
        message.id = `ca-validation-message-${index}`;
        field.setAttribute("aria-describedby", message.id);
        field.addEventListener("input", () => {
          if (field.getAttribute("aria-invalid") === "true" && [...field.value.trim()].length >= 4) {
            field.removeAttribute("aria-invalid"); message.textContent = "名称符合当前教学规则，可以重新校验。";
          }
        });
      });
    }
    if (type === "hover-details") {
      const panel = lesson.querySelector(".ca-hover-extra");
      panel.id = "ca-hover-details-extra";
      lesson.querySelector("[data-ca-action=hover-detail]").setAttribute("aria-controls", panel.id);
    }
    function archive(canvas) {
      canvas.querySelector(".ca-note-row").hidden = true;
      canvas.querySelector(".ca-undo-area").hidden = false;
      canvas.querySelector("[data-ca-action=undo]").focus({ preventScroll: true });
      announce(lesson, "当前笔记已从本地演示列表归档，可以撤销；没有修改磁盘文件。");
    }
    let archiveDialog;
    if (type === "undo") {
      archiveDialog = document.createElement("dialog");
      archiveDialog.className = "ca-archive-confirm";
      archiveDialog.setAttribute("aria-labelledby", "ca-archive-confirm-title");
      const heading = document.createElement("h5");
      heading.id = "ca-archive-confirm-title";
      heading.textContent = "确认归档这条演示笔记？";
      const explanation = document.createElement("p");
      explanation.textContent = "这是有意设计的反例：可撤销的轻量操作也要多确认一次。所有变化仅发生在本页。";
      const confirm = document.createElement("button");
      confirm.type = "button";
      confirm.textContent = "确认归档";
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.textContent = "取消";
      archiveDialog.append(heading, explanation, confirm, cancel);
      lesson.append(archiveDialog);
      confirm.addEventListener("click", () => {
        archiveDialog.close();
        archive(lesson.querySelector(".ca-bad .ca-canvas"));
      });
      cancel.addEventListener("click", () => archiveDialog.close());
    }
    let loadTimer;
    let loadVersion = 0;
    const loadOriginals = all(lesson, ".ca-load-content").map(node => node.cloneNode(true));
    all(lesson, "[data-ca-action]").forEach(button => button.addEventListener("click", () => {
      const action = button.dataset.caAction;
      const canvas = button.closest(".ca-canvas");
      if (action === "scan") {
        const active = lesson.classList.toggle("ca-scan");
        button.setAttribute("aria-pressed", String(active));
        button.textContent = active ? "恢复全部信息" : "仅看标题与行动";
        announce(lesson, active ? "暂时隐藏细节，比较标题与行动能否独立说明主题。" : "正文细节已恢复。");
      } else if (action === "project") {
        announce(lesson, "已选择查看项目：排版练习。真实卡片应跳到对应详情；此处仅演示操作含义。");
      } else if (action === "favorite") {
        const selected = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(selected));
        button.textContent = selected ? "已收藏" : "收藏";
        announce(lesson, selected ? "已收藏当前示例，未触发查看项目。" : "已取消收藏当前示例。");
      } else if (action === "hover-detail") {
        const panel = canvas.querySelector(".ca-hover-extra");
        panel.hidden = !panel.hidden;
        button.setAttribute("aria-expanded", String(!panel.hidden));
        button.textContent = panel.hidden ? "显示补充说明" : "收起补充说明";
        announce(lesson, panel.hidden ? "补充说明已收起，必要信息仍然可读。" : "补充说明已展开，失去悬停也不会消失。");
      } else if (action === "validate") {
        const field = canvas.querySelector("[data-ca-name]");
        const valid = [...field.value.trim()].length >= 4;
        const good = Boolean(button.closest(".ca-good"));
        field.setAttribute("aria-invalid", String(!valid));
        canvas.querySelector(".ca-validation-message").textContent = valid ? "名称符合要求。此处只校验，不提交内容。" : good ? "项目名称至少需要四个字符，前后空格不计。请补充具体名称。" : "格式错误。";
        announce(lesson, valid ? "校验通过；输入仍保留在本页。" : "校验未通过；比较两侧提示能否帮助修正。");
        if (!valid && good) field.focus();
      } else if (action === "empty-recover") {
        if (button.closest(".ca-bad")) {
          announce(lesson, "反例的“确定”没有说明恢复方式；右侧给出对应原因的下一步。");
        } else {
          const key = input("empty-state").value;
          const state = emptyStates[key];
          lesson.querySelector("[data-ca-empty-title]").textContent = state[3];
          lesson.querySelector("[data-ca-empty-description]").textContent = state[4];
          lesson.querySelector(".ca-recovered-projects")?.remove();
          if (key !== "permission") {
            const list = document.createElement("ul");
            list.className = "ca-recovered-projects";
            const projects = key === "first" ? ["排版练习项目"] : ["排版练习项目", "卡片层级练习", "交互反馈实验"];
            projects.forEach(title => {
              const item = document.createElement("li");
              item.textContent = title;
              list.append(item);
            });
            canvas.querySelector(".ca-empty-panel").append(list);
          }
          announce(lesson, state[4]);
        }
      } else if (action === "load") {
        clearTimeout(loadTimer);
        const version = ++loadVersion;
        const shouldFail = input("load-fail").checked;
        button.disabled = true; button.setAttribute("aria-busy", "true"); button.textContent = "正在模拟加载…";
        all(lesson, ".ca-preview").forEach(preview => {
          preview.classList.add("ca-loading");
          preview.querySelector(".ca-load-content").hidden = true;
          preview.querySelector(".ca-skeleton").hidden = false;
        });
        announce(lesson, "正在模拟一次 800ms 加载。观察下方参考线的位置。");
        loadTimer = setTimeout(() => {
          if (version !== loadVersion) return;
          all(lesson, ".ca-preview").forEach((preview, index) => {
            preview.classList.remove("ca-loading");
            preview.querySelector(".ca-skeleton").hidden = true;
            const content = preview.querySelector(".ca-load-content");
            content.replaceChildren(...[...loadOriginals[index].childNodes].map(node => node.cloneNode(true)));
            content.hidden = false;
            if (shouldFail) {
              content.querySelector("h4").textContent = preview.classList.contains("ca-good") ? "课程暂时加载失败" : "出错了";
              content.querySelector("p").textContent = preview.classList.contains("ca-good") ? "内容尚未读取。取消“模拟失败”后，可以重试。" : "暂无内容";
              content.querySelector("span").textContent = "此处仅为本地演示";
            }
          });
          button.disabled = false; button.removeAttribute("aria-busy"); button.textContent = shouldFail ? "重试模拟加载" : "再次模拟加载";
          announce(lesson, shouldFail ? "模拟加载失败。请取消模拟失败后重试，错误不会被伪装成空结果。" : "模拟加载完成；右侧预留布局空间，左侧加载时缩小导致参考线变化。");
        }, 800);
      } else if (action === "archive") {
        if (button.closest(".ca-bad")) archiveDialog.showModal();
        else archive(canvas);
      } else if (action === "undo") {
        canvas.querySelector(".ca-note-row").hidden = false;
        canvas.querySelector(".ca-undo-area").hidden = true;
        canvas.querySelector("[data-ca-action=archive]").focus({ preventScroll: true });
        announce(lesson, "笔记已恢复到原位置。");
      } else if (action === "permission") {
        const state = input("permission").value;
        announce(lesson, state === "ready" ? "演示报告：已完成 3 / 8 项练习。数据仅用于说明，不代表真实学习记录。" : `${permissionStates[state][0]} 本页不会调用真实服务。`);
      } else if (action === "show-order") {
        const active = lesson.classList.toggle("ca-show-order");
        button.setAttribute("aria-pressed", String(active));
        button.textContent = active ? "隐藏顺序标记" : "显示阅读顺序";
        announce(lesson, "列表编号来自 DOM 顺序。左侧通过视觉 order 重排，与 Tab 顺序不一致；右侧两者一致。");
      } else if (action === "step") {
        announce(lesson, `已定位步骤：${button.textContent}。使用 Tab 检查下一个焦点是否符合视觉阅读顺序。`);
      } else if (action === "focus-start") {
        lesson.querySelector(".ca-bad [data-ca-action=category]").focus();
        announce(lesson, "焦点已放到左侧第一个分类。按 Tab 依次比较左侧与右侧焦点样式。");
      } else if (action === "category") {
        canvas.querySelectorAll("[data-ca-action=category]").forEach(other => other.setAttribute("aria-pressed", String(other === button)));
        canvas.querySelector("[data-ca-category]").textContent = button.textContent;
        announce(lesson, `已选择“${button.textContent}”。当前分类与键盘焦点是两个独立状态。`);
      } else if (action === "hit") {
        const hits = canvas.querySelector("[data-ca-hits]");
        hits.value = String(Number(hits.value || hits.textContent) + 1);
        announce(lesson, "已命中目标。按钮的图形大小不必等于可点击区域大小。");
      } else if (action === "read-message") {
        announce(lesson, `完整消息标题：${canvas.querySelector("[data-ca-long]").textContent}`);
      } else {
        throw new Error(`案例图谱中存在未实现的操作：${action}`);
      }
    }));
  });
})();
