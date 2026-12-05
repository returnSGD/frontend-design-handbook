(() => {
  'use strict';
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => media.matches || document.documentElement.dataset.reducedMotion === 'true';
  const pending = new Map();
  const animations = new Map();
  function stopMotion(card) {
    (animations.get(card) || []).forEach(a => a.cancel());
    animations.delete(card);
    // A native smooth scroll is not included in Web Animations handles.
    card.querySelectorAll('.pg-scrollbox').forEach(box => box.scrollTo({top:box.scrollTop,behavior:'instant'}));
  }
  function stop(card) {
    clearTimeout(pending.get(card));
    pending.delete(card);
    stopMotion(card);
  }
  function animate(card, node, frames, options) {
    if (reduced() || !node.animate) return;
    const animation = node.animate(frames, options);
    if (!animations.has(card)) animations.set(card, []);
    animations.get(card).push(animation);
    animation.finished.then(() => {
      const current = animations.get(card);
      if (current) animations.set(card, current.filter(a => a !== animation));
    }, error => {
      if (error.name !== 'AbortError') card.querySelector('.pg-status').textContent = '播放失败，请重新操作。';
    });
  }
  const cards = [...document.querySelectorAll('.pg-card')];
  cards.forEach(card => {
    const type = card.dataset.pattern;
    const status = card.querySelector('.pg-status');
    let count = 0;
    const duration = () => Number(card.querySelector('[data-pg-speed]')?.value || 350);
    card.querySelector('[data-pg-speed]')?.addEventListener('input', e => {
      card.querySelector('output').value = `${e.target.value}ms`;
    });
    function play() {
      stop(card);
      count += 1;
      const good = card.querySelector('.pg-good .pg-object');
      const bad = card.querySelector('.pg-bad .pg-object');
      status.textContent = reduced() ? '减少动态效果已开启：直接显示结果，信息保持完整。' : '已触发两侧示例。观察视线是否仍停留在任务上。';
      if (type === 'spotlight') {
        card.querySelectorAll('.pg-spotlight').forEach(node => {
          node.style.setProperty('--px', `${count % 2 ? 25 : 75}%`);
          node.style.setProperty('--py', '50%');
        });
        status.textContent = '移动指针观察光斑；触屏可用演示按钮切换光斑位置。';
      } else if (type === 'stagger') {
        [...good.querySelector('.pg-lines').children].forEach((node,i) => animate(card,node,[{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:duration(),delay:i*45,fill:'backwards'}));
        [...bad.querySelector('.pg-lines').children].forEach((node,i) => animate(card,node,[{opacity:0,transform:'translateX(80px) rotate(8deg)'},{opacity:1,transform:'none'}],{duration:900,delay:i*250,fill:'backwards'}));
      } else if (type === 'skeleton') {
        card.querySelectorAll('.pg-load-slot').forEach(node => { node.innerHTML = '<div class="pg-skeleton"><div class="pg-avatar"></div><span></span><span></span><span></span></div>'; });
        pending.set(card,setTimeout(() => {
          card.querySelectorAll('.pg-load-slot').forEach(node => { node.innerHTML = '<div class="pg-loaded"><strong>你的阅读清单</strong><p>设计的重点，是让每一步有据可依。</p><p>3 篇待读 · 本地演示</p></div>'; });
          status.textContent = '模拟加载完成。优秀示例预留空间；反例在数据到达时改变高度。';
          pending.delete(card);
        },700));
      } else if (type === 'tabs') {
        const index = count % 3;
        card.querySelectorAll('.pg-tabs').forEach(nav => nav.querySelectorAll('button').forEach((button,i) => button.setAttribute('aria-pressed',String(i === index))));
        card.querySelectorAll('.pg-tab-panel').forEach(node => node.textContent = ['概览：先了解结构。','素材：统一裁切和来源。','交付：验证真实操作。'][index]);
        animate(card,good.querySelector('.pg-tab-panel'),[{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:duration()});
        animate(card,bad,[{transform:'translateY(-15px) rotate(4deg)'},{transform:'none'}],{duration:800});
      } else if (type === 'counter') {
        const value = count % 2 ? 128 : 96;
        good.querySelector('.pg-counter').textContent = value;
        bad.querySelector('.pg-counter').textContent = value;
        animate(card,good.querySelector('.pg-counter'),[{opacity:.4,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:duration()});
        animate(card,bad.querySelector('.pg-counter'),[{transform:'scale(.4) rotate(-25deg)'},{transform:'scale(1.2) rotate(8deg)'},{transform:'none'}],{duration:1100});
      } else if (type === 'carousel') {
        const titles = ['阅读的节奏','信息的关系','行动的反馈'];
        const index = count % titles.length;
        card.querySelectorAll('.pg-carousel-card strong').forEach(node => node.textContent = titles[index]);
        card.querySelectorAll('.pg-page').forEach(node => node.textContent = `${index + 1} / 3`);
        animate(card,good.querySelector('.pg-carousel-card'),[{opacity:.5,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:duration()});
        animate(card,bad.querySelector('.pg-carousel-card'),[{transform:'scale(.5) rotateY(80deg)'},{transform:'none'}],{duration:1000});
      } else if (type === 'progress') {
        const box = good.querySelector('.pg-scrollbox');
        box.scrollTo({top:box.scrollHeight,behavior:reduced()?'instant':'smooth'});
        status.textContent = '优秀示例按当前文章滚动距离计算；反例始终显示已完成。';
      } else if (type === 'toast') {
        card.querySelectorAll('.pg-file').forEach(node => { node.hidden = true; });
        card.querySelectorAll('.pg-toast-preview').forEach(node => { node.hidden = false; });
        status.textContent = '笔记已移出本地演示列表。右侧可撤销，左侧没有恢复入口。';
      } else if (type === 'modal') {
        const dialog = card.querySelector('dialog');
        dialog.showModal();
        animate(card,dialog,[{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:duration()});
      } else if (type === 'flip') {
        const back = count % 2 === 1;
        card.querySelectorAll('.pg-flip').forEach(node => { node.querySelector('strong').textContent = back?'选择的依据':'研究笔记';node.querySelector('p').textContent = back?'先给标题与摘要，再按需展示推导细节。':'了解一张卡片，如何承载不同的信息层级。'; });
        card.querySelector('[data-pg-play]').setAttribute('aria-pressed',String(back));
        animate(card,good,[{opacity:.5,transform:'rotateY(-14deg)'},{opacity:1,transform:'none'}],{duration:duration()});
        animate(card,bad,[{transform:'rotateY(-180deg)'},{transform:'none'}],{duration:950});
      } else if (type === 'accordion') {
        const open = count % 2 === 1;
        card.querySelectorAll('.pg-accordion-body').forEach(node => { node.hidden = !open; });
        card.querySelectorAll('.pg-accordion button').forEach(node => node.setAttribute('aria-expanded',String(open)));
        if(open) {
          animate(card,good.querySelector('.pg-accordion-body'),[{opacity:.5,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:duration()});
          animate(card,bad,[{transform:'scale(.7)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:1100});
        }
      } else if (type === 'trace') {
        animate(card,good.querySelector('rect'),[{strokeDashoffset:100},{strokeDashoffset:0}],{duration:duration(),easing:'ease-out'});
        animate(card,bad,[{transform:'rotate(-3deg)'},{transform:'rotate(3deg)'},{transform:'none'}],{duration:900});
      }
    }
    card.querySelector('[data-pg-play]').addEventListener('click',play);
    card.querySelector('[data-pg-reset]').addEventListener('click',() => {
      stop(card);count=0;
      if(type === 'progress') card.querySelectorAll('.pg-scrollbox').forEach(node => node.scrollTop=0);
      if(type === 'toast') {card.querySelectorAll('.pg-file').forEach(node => node.hidden=false);card.querySelectorAll('.pg-toast-preview').forEach(node => node.hidden=true);}
      if(type === 'accordion') {card.querySelectorAll('.pg-accordion-body').forEach(node => node.hidden=true);card.querySelectorAll('.pg-accordion button').forEach(node => node.setAttribute('aria-expanded','false'));}
      card.querySelectorAll('[data-pg-speed]').forEach(node => {node.value=350;card.querySelector('output').value='350ms';});
      card.querySelectorAll('.pg-spotlight').forEach(node => {node.style.removeProperty('--px');node.style.removeProperty('--py');});
      if(type === 'counter') card.querySelectorAll('.pg-counter').forEach(node => node.textContent='96');
      if(type === 'flip') {card.querySelectorAll('.pg-flip').forEach(node => {node.querySelector('strong').textContent='研究笔记';node.querySelector('p').textContent='了解一张卡片，如何承载不同的信息层级。';});card.querySelector('[data-pg-play]').setAttribute('aria-pressed','false');}
      if(type === 'carousel') {card.querySelectorAll('.pg-carousel-card strong').forEach(node => node.textContent='阅读的节奏');card.querySelectorAll('.pg-page').forEach(node => node.textContent='1 / 3');}
      if(type === 'tabs') {card.querySelectorAll('.pg-tabs').forEach(nav => nav.querySelectorAll('button').forEach((node,i)=>node.setAttribute('aria-pressed',String(i===0))));card.querySelectorAll('.pg-tab-panel').forEach(node=>node.textContent='概览：先了解结构。');}
      if(type === 'skeleton') card.querySelectorAll('.pg-load-slot').forEach(node=>node.innerHTML='<div class="pg-loaded"><strong>你的阅读清单</strong><p>设计的重点，是让每一步有据可依。</p><p>3 篇待读 · 本地演示</p></div>');
      status.textContent='示例与参数已复位。';
    });
    card.querySelectorAll('.pg-tabs button').forEach(button => button.addEventListener('click',() => {count=Number(button.dataset.index)-1;play();}));
    card.querySelectorAll('.pg-carousel-controls button').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.step==='-1')count=(count+1)%3;play();}));
    card.querySelectorAll('.pg-accordion button').forEach(button=>button.addEventListener('click',play));
    card.querySelector('[data-pg-undo]')?.addEventListener('click',()=>{
      card.querySelector('.pg-good .pg-file').hidden=false;
      card.querySelector('.pg-good .pg-toast-preview').hidden=true;
      status.textContent='已恢复右侧笔记。恢复是状态变化，不只是展示“已撤销”。';
      card.querySelector('[data-pg-play]').focus({preventScroll:true});
    });
    card.querySelectorAll('[data-pg-open]').forEach(button=>button.addEventListener('click',play));
    card.querySelector('dialog')?.addEventListener('close',()=>stopMotion(card));
    card.querySelectorAll('.pg-spotlight').forEach(node=>{
      node.addEventListener('pointermove',event=>{if(reduced())return;const rect=node.getBoundingClientRect();node.style.setProperty('--px',`${event.clientX-rect.left}px`);node.style.setProperty('--py',`${event.clientY-rect.top}px`);});
      node.addEventListener('pointerleave',()=>{node.style.removeProperty('--px');node.style.removeProperty('--py');});
    });
    const scrollbox = card.querySelector('.pg-good .pg-scrollbox');
    function updateReadingProgress() {
      const denominator=scrollbox.scrollHeight-scrollbox.clientHeight;
      const progress=denominator>0?Math.min(100,Math.max(0,scrollbox.scrollTop/denominator*100)):100;
      const bar=card.querySelector('.pg-good .pg-reading-progress');
      bar.querySelector('i').style.width=`${progress}%`;
      bar.setAttribute('aria-valuenow',String(Math.round(progress)));
      card.querySelector('.pg-good .pg-reading-value').textContent=`文章位置 ${Math.round(progress)}%`;
    }
    if(scrollbox) {
      updateReadingProgress();
      scrollbox.addEventListener('scroll',updateReadingProgress,{passive:true});
      // Wrapping changes the denominator even if the scroll position stays still.
      if('ResizeObserver' in window) new ResizeObserver(updateReadingProgress).observe(scrollbox);
      else window.addEventListener('resize',updateReadingProgress,{passive:true});
    }
  });
  const stopAll=()=>cards.forEach(stopMotion);
  media.addEventListener('change',()=>{if(reduced())stopAll();});
  new MutationObserver(()=>{if(reduced())stopAll();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-reduced-motion']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();});
  if('IntersectionObserver' in window) {const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)stopMotion(entry.target);}));cards.forEach(card=>observer.observe(card));}
})();
