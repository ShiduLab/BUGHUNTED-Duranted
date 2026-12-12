import { panoramio } from './panoramio-config.js?v=2.5';

// Shared navigation across all HTML pages, excluding the main entrance.
const path = location.pathname.replace(/\/{2,}/g, '/');
const isRoot = /^\/(?:index\.(?:html?|php))?$/i.test(path);
if ((!isRoot || new URL(import.meta.url).searchParams.has('home')) && window.top === window.self && !document.querySelector('[data-panoramio-host]')) {
  const mount = () => {
    if (document.querySelector('[data-panoramio-host]')) return;
    const host = document.createElement('div');
    host.dataset.panoramioHost = '1.0';
    const shadow = host.attachShadow({ mode: 'open' });
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('./panoramio.css?v=2.0', import.meta.url).href;
    const launch = document.createElement('button');
    launch.className = 'launch';
    launch.type = 'button';
    launch.title = 'Apri TePorto PanoraMio';
    launch.setAttribute('aria-label', launch.title);
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.setAttribute('aria-expanded', 'false');
    launch.innerHTML = '<span class="phone-icon" aria-hidden="true"></span>';
    let returnFocus = launch;
    let remoteButton = null;

    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', 'TePorto PanoraMio 1.0');
    dialog.innerHTML = '<div class="phone"><div class="screen"><div class="status"><span>SHIDULAB</span><span class="speaker" aria-hidden="true"></span><span>▂▄▆ ◉</span></div><header class="heading"><div><p class="brand">TePorto</p><h2 class="title">PanoraMio<span class="version">1.0</span></h2></div><button type="button" class="close" aria-label="Chiudi PanoraMio">×</button></header><p class="scroll-hint" id="panoramio-scroll">Scorri le app ↕</p><nav class="grid" tabindex="0" aria-label="Destinazioni ShiduLab" aria-describedby="panoramio-scroll"></nav><footer class="dock"><button class="home" type="button" aria-label="Chiudi il cellulare"></button></footer></div></div>';
    const grid = dialog.querySelector('.grid');
    for (const application of panoramio.applications) {
      const url = new URL(application.href, location.origin);
      if (!['http:', 'https:'].includes(url.protocol) && (application.id !== 'contacts' || url.protocol !== 'mailto:')) continue;
      const link = document.createElement('a');
      link.href = url.href;
      link.dataset.application = application.id;
      const icon = document.createElement('span');
      icon.className = 'tile';
      icon.setAttribute('aria-hidden', 'true');
      if (Number.isInteger(application.tile)) {
        const artwork = document.createElement('span');
        artwork.className = 'tile-scene';
        artwork.style.backgroundPosition = `${(application.tile % 4) * 100 / 3}% ${Math.floor(application.tile / 4) * 100 / 3}%`;
        icon.append(artwork);
      } else {
        const logo = document.createElement('img');
        logo.className = 'tile-logo';
        logo.src = application.image;
        logo.alt = '';
        logo.width = 32;
        logo.height = 32;
        icon.append(logo);
      }
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = application.label;
      link.append(icon, label);
      grid.append(link);
    }
    const hint = dialog.querySelector('.scroll-hint');
    const updateScrollHint = () => {
      hint.hidden = grid.scrollHeight <= grid.clientHeight + 1;
      hint.textContent = grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 2 ? 'Scorri per tornare alle prime app ↑' : 'Scorri le app ↕';
    };
    grid.addEventListener('scroll', updateScrollHint, { passive: true });
    new ResizeObserver(updateScrollHint).observe(grid);
    const close = () => dialog.close();
    let phonePosition = null;
    let drag = null;
    const movePhone = (left, top) => {
      const box = dialog.getBoundingClientRect();
      const viewport = window.visualViewport;
      const originX = viewport?.offsetLeft || 0;
      const originY = viewport?.offsetTop || 0;
      const width = viewport?.width || document.documentElement.clientWidth;
      const height = viewport?.height || window.innerHeight;
      phonePosition = {
        left: Math.min(Math.max(originX + 8, left), originX + Math.max(8, width - box.width - 8)),
        top: Math.min(Math.max(originY + 8, top), originY + Math.max(8, height - box.height - 8))
      };
      dialog.style.inset = `${phonePosition.top}px auto auto ${phonePosition.left}px`;
    };
    for (const handle of dialog.querySelectorAll('.status, .heading')) {
      handle.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.target.closest('button')) return;
        const box = dialog.getBoundingClientRect();
        dialog.style.animation = 'none';
        drag = { pointerId: event.pointerId, x: event.clientX - box.left, y: event.clientY - box.top };
        handle.setPointerCapture(event.pointerId);
        handle.style.cursor = 'grabbing';
        event.preventDefault();
      });
      handle.addEventListener('pointermove', event => {
        if (drag?.pointerId === event.pointerId) movePhone(event.clientX - drag.x, event.clientY - drag.y);
      });
      const release = event => {
        if (drag?.pointerId !== event.pointerId) return;
        drag = null;
        handle.style.cursor = '';
        if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
      };
      handle.addEventListener('pointerup', release);
      handle.addEventListener('pointercancel', release);
      handle.addEventListener('lostpointercapture', release);
    }
    const toggle = trigger => {
      if (dialog.open) { close(); return; }
      returnFocus = trigger;
      dialog.show();
      updateScrollHint();
      if (phonePosition) movePhone(phonePosition.left, phonePosition.top);
      launch.setAttribute('aria-expanded', 'true');
      remoteButton?.setAttribute('aria-expanded', 'true');
      dialog.querySelector('.close').focus({ preventScroll: true });
    };
    launch.addEventListener('click', () => toggle(launch));
    dialog.querySelector('.close').addEventListener('click', close);
    dialog.querySelector('.home').addEventListener('click', close);
    dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
    dialog.addEventListener('close', () => {
      launch.setAttribute('aria-expanded', 'false');
      remoteButton?.setAttribute('aria-expanded', 'false');
      returnFocus.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dialog.open) { event.preventDefault(); close(); }
    });
    shadow.append(stylesheet, launch, dialog);
    document.body.append(host);

    if (![...document.querySelectorAll('a[href*="paypal.me/JostaSeu"]')].some(a => a.textContent.trim() === 'Il tuo supporto')) {
      const support = document.createElement('div');
      support.className = 'shidulab-site-support';
      support.style.cssText = 'display:block;position:relative;clear:both;margin:28px auto 0;padding:18px 22px 24px;text-align:center;font:12px/1.5 system-ui,sans-serif;max-width:980px';
      const link = document.createElement('a');
      link.href = 'https://paypal.me/JostaSeu';
      link.textContent = 'Il tuo supporto';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.cssText = 'display:inline-block;color:#19d8e8;text-decoration:none';
      support.append(link);
      document.body.append(support);
    }

    // RackBox keeps its navigation button inside the existing remote controls.
    if (/^\/Kung-Funk-(?:RackBox|Radio)\//i.test(path)) {
      const attachToRemote = () => {
        const controls = document.querySelector('#radio-remote .remote-actions');
        if (!controls) return false;
        if (controls.querySelector('[data-panoramio-action="open"]')) return true;
        remoteButton = document.createElement('button');
        remoteButton.type = 'button';
        remoteButton.className = 'small-button';
        remoteButton.dataset.panoramioAction = 'open';
        remoteButton.textContent = 'TePorto';
        remoteButton.setAttribute('aria-label', 'Apri TePorto PanoraMio');
        remoteButton.setAttribute('aria-haspopup', 'dialog');
        remoteButton.setAttribute('aria-expanded', 'false');
        remoteButton.addEventListener('click', event => {
          event.stopPropagation();
          toggle(remoteButton);
        });
        controls.append(remoteButton);
        launch.hidden = true;
        return true;
      };
      attachToRemote();
      const remoteObserver = new MutationObserver(attachToRemote);
      remoteObserver.observe(document.querySelector('#radio-remote') || document.body, { childList: true, subtree: true });
    }

    // Find free space near the lower right without moving existing controls.
    let scheduled = false;
    const position = () => {
      scheduled = false;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const offsets = [18, 78, 138, 198, 258];
      const rightOffsets = [16, 76, 136, 196, 256, 316, 376];
      const remote = document.querySelector('#radio-remote');
      if (remote && !remote.hidden) {
        const remoteBox = remote.getBoundingClientRect();
        if (remoteBox.width > 0) rightOffsets.splice(1, 0, Math.ceil(width - remoteBox.left + 12));
      }
      for (const right of rightOffsets) {
       if (width - right < 54) break;
       for (const bottom of offsets) {
        if (height - bottom < 54) break;
        const x = width - right - 23;
        const y = height - bottom - 23;
        const blocked = [[x,y], [x-21,y-21], [x+21,y+21]].some(([px,py]) =>
          document.elementsFromPoint(px,py).some(element => {
            if (element === host || element === document.body || element === document.documentElement) return false;
            const style = getComputedStyle(element);
            if (!['fixed','sticky'].includes(style.position) || style.visibility === 'hidden') return false;
            const box = element.getBoundingClientRect();
            return box.width < width * .95 || box.height < height * .45;
          })
        );
        if (!blocked) {
          launch.style.bottom = `max(${bottom}px, env(safe-area-inset-bottom))`;
          launch.style.right = `max(${right}px, env(safe-area-inset-right))`;
          const phoneRight = Math.min(right, Math.max(16, width - 308));
          if (!phonePosition) dialog.style.right = `max(${phoneRight}px, env(safe-area-inset-right))`;
          return;
        }
       }
      }
      launch.style.bottom = 'max(18px, env(safe-area-inset-bottom))';
      launch.style.right = 'max(16px, env(safe-area-inset-right))';
      if (!phonePosition) dialog.style.right = 'max(16px, env(safe-area-inset-right))';
    };
    const schedule = () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(position); }
    };
    const resize = () => {
      if (phonePosition && dialog.open) movePhone(phonePosition.left, phonePosition.top);
      schedule();
    };
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('click', schedule, { passive: true, capture: true });
    document.addEventListener('pointerup', schedule, { passive: true, capture: true });
    document.addEventListener('transitionend', schedule, { passive: true });
    window.visualViewport?.addEventListener('resize', resize, { passive: true });
    stylesheet.addEventListener('load', schedule);
    schedule();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
}