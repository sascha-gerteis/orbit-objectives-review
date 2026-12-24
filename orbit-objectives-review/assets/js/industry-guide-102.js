/* ORBIT 10.2: user-led workflow steps and optional film. */
(() => {
  'use strict';
  const story = document.querySelector('[data-industry-guide]');
  if (story) {
    const tabs = [...story.querySelectorAll('[data-guide-step]')];
    const panels = [...story.querySelectorAll('[data-guide-panel]')];
    const previous = story.querySelector('[data-guide-previous]');
    const next = story.querySelector('[data-guide-next]');
    const progress = story.querySelector('[data-guide-progress]');
    let active = 0;
    const show = (index, focusModel = true) => {
      if (index < 0 || index >= tabs.length) return;
      active = index;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
      });
      panels.forEach((panel, i) => { panel.hidden = i !== index; });
      previous.disabled = index === 0;
      next.disabled = index === tabs.length - 1;
      progress.textContent = `Step ${index + 1} of ${tabs.length}`;
      if (focusModel) {
        const area = panels[index]?.querySelector('[data-focus-area]')?.dataset.focusArea;
        const scene = document.querySelector('orbit-industry-scene');
        if (area && typeof scene?.focusArea === 'function') scene.focusArea(area);
      }
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => show(i));
      tab.addEventListener('keydown', event => {
        let index;
        if (['ArrowRight', 'ArrowDown'].includes(event.key)) index = (i + 1) % tabs.length;
        else if (['ArrowLeft', 'ArrowUp'].includes(event.key)) index = (i + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = tabs.length - 1;
        else return;
        event.preventDefault();
        show(index);
        tabs[index].focus({ preventScroll: true });
      });
    });
    previous.addEventListener('click', () => show(active - 1));
    next.addEventListener('click', () => show(active + 1));
    show(0, false);
  }
  document.querySelectorAll('[data-focus-area]').forEach(link => {
    link.addEventListener('click', () => {
      const scene = document.querySelector('orbit-industry-scene');
      if (scene && typeof scene.focusArea === 'function') scene.focusArea(link.dataset.focusArea);
    });
  });
  const watch = document.getElementById('watch');
  if (watch) {
    const film = watch.querySelector('video');
    document.querySelectorAll('[data-open-guide]').forEach(link => {
      link.addEventListener('click', () => { watch.open = true; });
    });
    watch.addEventListener('toggle', () => { if (!watch.open) film?.pause(); });
    document.addEventListener('orbit:pause-media', () => film?.pause());
    document.addEventListener('visibilitychange', () => { if (document.hidden) film?.pause(); });
    if (location.hash === '#watch') watch.open = true;
    window.addEventListener('hashchange', () => { if (location.hash === '#watch') watch.open = true; });
  }
  const chapters = [...document.querySelectorAll('.ix-chapters a')];
  if ('IntersectionObserver' in window && chapters.length) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting);
      if (!visible.length) return;
      const id = visible[0].target.id;
      chapters.forEach(link => {
        if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-16% 0px -48% 0px', threshold: 0 });
    ['explore', 'how-it-works', 'watch'].forEach(id => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }
})();
