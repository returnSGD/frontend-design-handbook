(() => {
  'use strict';
  const root = document.querySelector('#design-decisions');
  if (!root) return;
  const required = selector => {
    const node = root.querySelector(selector);
    if (!node) throw new Error(`设计判断章节缺少必要元素：${selector}`);
    return node;
  };
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => media.matches || document.documentElement.dataset.reducedMotion === 'true';
  const palettes = {
    morning: { title: '江岸清晨', sky: '#EEE6D6', water: '#6C8F88', building: '#8C7864', names: ['晨光', '江水', '旧墙'], description: '暖白天空、青绿江水与灰褐色建筑' },
    evening: { title: '旧城傍晚', sky: '#EACDB3', water: '#6A777E', building: '#8C6256', names: ['暮色', '倒影', '砖墙'], description: '杏色天空、灰蓝水面与红褐色建筑' }
  };
  const views = {
    words: '当前为文字先行：先解释用途，再邀请探索。',
    work: '当前为作品先行：先用场景示意图展示配色，再由文字补充背景。',
    experience: '当前为体验先行：用一次配色切换，让访客理解档案的用途。'
  };
  let currentPalette = 'morning';
  const heroStatus = required('[data-dd-hero-status]');
  const paletteDetail = required('#dd-palette-detail');
  const experienceScene = required('.dd-city-scene--interactive');
  const viewButtons = [...root.querySelectorAll('[data-dd-view]')];
  const paletteButtons = [...root.querySelectorAll('[data-dd-palette]')];

  function updatePaletteDetail(key) {
    const palette = palettes[key];
    required('[data-dd-palette-title]').textContent = `${palette.title}的三种颜色`;
    ['sky', 'water', 'building'].forEach((role, index) => {
      required(`[data-dd-swatch="${role}"]`).style.backgroundColor = palette[role];
      required(`[data-dd-color="${role}"]`).textContent = `${palette.names[index]} ${palette[role]}`;
    });
  }
  viewButtons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.ddView;
    if (!Object.hasOwn(views, key)) throw new Error(`未知首屏方案：${key}`);
    viewButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    root.querySelectorAll('[data-dd-panel]').forEach(panel => { panel.hidden = panel.dataset.ddPanel !== key; });
    paletteDetail.hidden = true;
    heroStatus.textContent = views[key];
  }));
  paletteButtons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.ddPalette;
    if (!Object.hasOwn(palettes, key)) throw new Error(`未知场景配色：${key}`);
    currentPalette = key;
    const palette = palettes[key];
    paletteButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    ['sky', 'water', 'building'].forEach(role => experienceScene.style.setProperty(`--dd-${role}`, palette[role]));
    experienceScene.setAttribute('aria-label', `当前为${palette.title}配色：${palette.description}`);
    required('[data-dd-scene-caption]').textContent = `${palette.title} · 配色示意`;
    if (!paletteDetail.hidden) updatePaletteDetail(key);
    heroStatus.textContent = `已切换为${palette.title}：${palette.description}。构图保持不变。`;
  }));
  root.querySelectorAll('[data-dd-open]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.ddOpen === 'experience' ? currentPalette : 'morning';
    updatePaletteDetail(key);
    paletteDetail.hidden = false;
    heroStatus.textContent = `已展开${palettes[key].title}的配色资料，可在首屏下方阅读色值和使用建议。`;
  }));

  const decorationInputs = [...root.querySelectorAll('[data-dd-decoration]')];
  const decorationPreview = required('[data-dd-decor-preview]');
  const decorationStatus = required('[data-dd-decoration-status]');
  function updateDecorations() {
    decorationInputs.forEach(input => decorationPreview.classList.toggle(`dd-no-${input.dataset.ddDecoration}`, !input.checked));
    const removed = decorationInputs.filter(input => !input.checked).length;
    decorationStatus.textContent = removed === 3
      ? '已去掉 3 层装饰。分类名称、说明、分隔线与有先后关系的记录步骤仍然保留。'
      : `已去掉 ${removed} 层装饰，保留 ${3 - removed} 层。观察分类是否更容易辨认，以及底部步骤编号是否仍有用途。`;
  }
  decorationInputs.forEach(input => input.addEventListener('change', updateDecorations));

  const motion = required('[data-decision="motion"]');
  const play = required('[data-dd-play]');
  const stop = required('[data-dd-stop]');
  const motionStatus = required('[data-dd-motion-status]');
  let playback = 0;
  let animations = [];
  const feedbackAnimations = new Map();

  function settlePlaybackControls() {
    play.removeAttribute('aria-busy');
    // Keep the keyboard position when the focused stop control becomes unavailable.
    if (document.activeElement === stop) play.focus({ preventScroll: true });
    stop.disabled = true;
  }
  function stopPlayback(message) {
    playback += 1;
    animations.forEach(animation => animation.cancel());
    animations = [];
    settlePlaybackControls();
    if (message) motionStatus.textContent = message;
  }
  function stopAllMotion(message) {
    const wasPlaying = animations.length > 0 || feedbackAnimations.size > 0;
    stopPlayback(wasPlaying ? message : null);
    feedbackAnimations.forEach(animation => animation.cancel());
    feedbackAnimations.clear();
  }
  play.addEventListener('click', async () => {
    stopPlayback();
    if (reduced()) {
      motionStatus.textContent = '减少动态效果已开启：直接保留静态对照，收藏操作与文字反馈仍然可用。';
      return;
    }
    if (typeof Element.prototype.animate !== 'function') {
      motionStatus.textContent = '当前浏览器不支持此动画演示。静态内容与收藏操作仍然可用，可结合下方说明比较两种编排。';
      return;
    }
    const sequence = playback;
    const specifications = [
      ['[data-dd-busy="nav"]', [{ transform: 'translateX(-18px)', opacity: .5 }, { transform: 'translateX(12px)', opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 1100 }],
      ['[data-dd-busy="heading"]', [{ transform: 'translateY(17px) rotate(-3deg)' }, { transform: 'translateY(-9px) rotate(2deg)', offset: .5 }, { transform: 'none' }], { duration: 1200 }],
      ['[data-dd-busy="palette"]', [{ transform: 'scale(.8) rotate(5deg)' }, { transform: 'scale(1.05) rotate(-3deg)', offset: .5 }, { transform: 'none' }], { duration: 1400 }],
      ['[data-dd-busy="button"]', [{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)', offset: .25 }, { transform: 'translateY(3px)', offset: .6 }, { transform: 'none' }], { duration: 1250 }],
      ['[data-dd-focus]', [{ transform: 'translateY(12px)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 420 }]
    ];
    play.setAttribute('aria-busy', 'true');
    stop.disabled = false;
    motionStatus.textContent = '正在播放：问题示例多个元素同时变化，改进示例只引出配色这一处重点。';
    try {
      // Retain each handle immediately so a later unsupported effect can cancel a partial start.
      for (const [selector, frames, options] of specifications) {
        animations.push(required(selector).animate(frames, { ...options, easing: 'ease-out' }));
      }
      const results = await Promise.allSettled(animations.map(animation => animation.finished));
      if (sequence !== playback) return;
      const failure = results.find(result => result.status === 'rejected' && result.reason?.name !== 'AbortError');
      if (failure) throw failure.reason;
      animations = [];
      settlePlaybackControls();
      motionStatus.textContent = '播放结束。现在试着收藏：自动演出已经停止，操作发生后才出现相应反馈。';
    } catch (error) {
      stopPlayback('播放未能完成。静态内容与收藏操作仍然可用，请重新尝试。');
      console.error('整页动效对照播放失败。', error);
    }
  });
  stop.addEventListener('click', () => stopPlayback('已停止播放，页面回到稳定状态。可以继续阅读或操作收藏。'));

  root.querySelectorAll('[data-dd-save]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.ddSave;
    const saved = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? '取消收藏' : '收藏这组配色';
    required(`[data-dd-save-status="${key}"]`).textContent = saved ? '已收藏这组配色，仅在本次页面练习中保留。' : '已取消收藏这组配色。';
    const previous = feedbackAnimations.get(button);
    if (previous) previous.cancel();
    feedbackAnimations.delete(button);
    if (key !== 'focused' || reduced() || typeof button.animate !== 'function') return;
    const animation = button.animate([{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
    feedbackAnimations.set(button, animation);
    animation.finished.then(() => {
      if (feedbackAnimations.get(button) === animation) feedbackAnimations.delete(button);
    }, error => {
      if (feedbackAnimations.get(button) === animation) feedbackAnimations.delete(button);
      // A preference change, repeated click, or leaving the section intentionally cancels playback.
      if (error.name !== 'AbortError') {
        motionStatus.textContent = '收藏状态已更新，但按钮反馈动画未能完成。';
        console.error('收藏反馈动画失败。', error);
      }
    });
  }));
  function applyMotionPreference() {
    if (reduced()) stopAllMotion('减少动态效果已开启，已停止播放；所有文字与收藏结果保持可读。');
  }
  media.addEventListener('change', applyMotionPreference);
  new MutationObserver(applyMotionPreference).observe(document.documentElement, { attributes: true, attributeFilter: ['data-reduced-motion'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAllMotion('页面已转入后台，动效已停止。');
  });
  window.addEventListener('blur', () => stopAllMotion('窗口失去焦点，动效已停止。'));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (entries.some(entry => !entry.isIntersecting)) stopAllMotion('已离开动效对照区域，播放已停止。');
    }).observe(motion);
  }
})();
