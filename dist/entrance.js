(() => {
  const ease = 'cubic-bezier(.22,1,.36,1)';

  // Scroll progress bar
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);

  function reveal(el, { delay = 0, duration = 850, y = 26, scale = 1 } = {}) {
    if (!el) return null;
    const fromTransform = scale !== 1
      ? `translate3d(0,${y}px,0) scale(${scale})`
      : `translate3d(0,${y}px,0)`;
    return el.animate(
      [
        { opacity: 0, transform: fromTransform },
        { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' }
      ],
      { duration, delay, easing: ease, fill: 'backwards' }
    );
  }

  // Animate headings word-by-word while keeping accessible text & wrapping intact
  function animateHeading(el, delay = 0) {
    if (!el || el.dataset.motionDone) return;
    el.dataset.motionDone = '1';
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const words = [];
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          fragment.append(part);
          continue;
        }
        const word = document.createElement('span');
        word.className = 'motion-word';
        word.textContent = part;
        fragment.append(word);
        words.push(word);
      }
      node.replaceWith(fragment);
    }
    words.forEach((word, i) => {
      word.animate(
        [
          { opacity: 0, transform: 'translate3d(0,34px,0) rotate(1.4deg)' },
          { opacity: 1, transform: 'translate3d(0,0,0) rotate(0deg)' }
        ],
        { duration: 920, delay: delay + i * 75, easing: ease, fill: 'backwards' }
      );
    });
  }

  // Hero entrance choreography
  reveal(document.querySelector('.nav'), { delay: 0, duration: 700, y: -16 });
  reveal(document.querySelector('.hero .eyebrow'), { delay: 90, duration: 750, y: 18 });
  animateHeading(document.querySelector('h1'), 160);
  reveal(document.querySelector('.hero .lead'), { delay: 520, duration: 850, y: 24 });
  reveal(document.querySelector('.hero .actions'), { delay: 660, duration: 850, y: 22 });
  reveal(document.querySelector('.hero .small'), { delay: 780, duration: 750, y: 16 });
  reveal(document.querySelector('.hero-art'), { delay: 260, duration: 1150, y: 36, scale: 0.95 });

  // Scroll-triggered reveals
  const targets = Array.from(
    document.querySelectorAll(
      '.ticker,.section-head,.feature,.studio-grid>div,.about-head,.about-copy p,.faq h2,.faq details,.download>div,.download>.button,footer'
    )
  );
  const pending = new Map();

  targets.forEach((el) => {
    const anim = el.animate(
      [
        { opacity: 0, transform: 'translate3d(0,32px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' }
      ],
      { duration: 860, easing: ease, fill: 'both' }
    );
    anim.pause();
    pending.set(el, anim);
  });

  function playTarget(el, index) {
    const anim = pending.get(el);
    if (!anim) return;
    pending.delete(el);
    const stagger = Math.min(index * 95, 380);
    anim.effect.updateTiming({ delay: stagger });
    anim.play();
    anim.onfinish = () => anim.cancel();

    const heading = el.matches('h2') ? el : el.querySelector('h2,h3');
    if (heading) animateHeading(heading, stagger + 70);

    if (el.classList.contains('type-poster')) {
      el.querySelectorAll('span').forEach((span, idx) => {
        reveal(span, { delay: stagger + 100 + idx * 90, duration: 900, y: 28 });
      });
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        visible.forEach((entry, idx) => {
          playTarget(entry.target, idx);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
  } else {
    targets.forEach((el, idx) => playTarget(el, idx));
  }

  // Scroll progress + subtle scroll-linked parallax
  const studio = document.getElementById('studio');
  const posterSpans = Array.from(document.querySelectorAll('.type-poster span'));
  const posterSpeeds = [-22, 18, -10, 12];
  const heroArt = document.getElementById('product-stage');
  let rafId = 0;

  function onScrollFrame() {
    rafId = 0;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progress.style.transform = `scaleX(${ratio})`;

    if (heroArt && window.scrollY < window.innerHeight * 1.4) {
      const shift = Math.min(48, window.scrollY * 0.08);
      heroArt.style.transform = `translate3d(0,${shift}px,0)`;
    }

    if (studio && posterSpans.length) {
      const rect = studio.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.top < vh && rect.bottom > 0) {
        const norm = (vh - rect.top) / (vh + rect.height) - 0.5;
        posterSpans.forEach((span, idx) => {
          const speed = posterSpeeds[idx] || 0;
          span.style.transform = `translate3d(0,${(norm * speed * 2).toFixed(1)}px,0)`;
        });
      }
    }
  }

  function scheduleScroll() {
    if (!rafId) rafId = requestAnimationFrame(onScrollFrame);
  }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  onScrollFrame();

  // Smooth reversible FAQ accordion animation
  document.querySelectorAll('details').forEach((details) => {
    const summary = details.querySelector('summary');
    if (!summary) return;
    let current = null;
    let desired = details.open;
    summary.addEventListener('click', (event) => {
      event.preventDefault();
      desired = !desired;
      const start = details.getBoundingClientRect().height;
      if (current) current.cancel();
      details.style.height = '';
      details.open = true;
      const styles = getComputedStyle(details);
      const end = desired
        ? details.getBoundingClientRect().height
        : summary.getBoundingClientRect().height +
          parseFloat(styles.paddingTop) +
          parseFloat(styles.paddingBottom) +
          1;
      details.style.overflow = 'hidden';
      current = details.animate([{ height: start + 'px' }, { height: end + 'px' }], {
        duration: 400,
        easing: ease
      });
      current.onfinish = () => {
        details.open = desired;
        details.style.height = '';
        details.style.overflow = '';
        current = null;
      };
    });
  });

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      const target = hash === '#' ? document.body : document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      history.pushState(null, '', hash);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
