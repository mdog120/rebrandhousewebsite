import './features.js';

const toggle = document.querySelector('.menu-button');
const nav = document.querySelector('#site-navigation');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.querySelectorAll('#site-navigation a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  }));
}

const revealSelectors = [
  '.section-heading', '.location-card', '.new-image', '.new-copy', '.watch-image',
  '.watch-copy', '.podcast-copy', '.podcast iframe', '.feature', '.serve-photo', '.serve-copy', '.event-list article',
  '.guest-heading', '.worship-main', '.worship-side', '.worship-strip', '.word-copy',
  '.word-images', '.fellowship-image', '.fellowship-copy', '.midweek-card', '.guest-cta'
  , '.team-intro', '.team-image', '.team-story-copy', '.team-steps', '.team-welcome', '.team-cta',
  '.kids-intro', '.kids-photo', '.kids-story-copy', '.kids-values', '.kids-cta', '.kids-gallery-photo'
  , '.hub-intro', '.hub-photo', '.hub-story-copy', '.hub-gather', '.hub-serve', '.hub-cta',
  '.music-school-image', '.music-school-copy', '.giving-intro', '.give-card',
  '.amen-photo', '.worship-intro', '.worship-gallery-photo', '.worship-gallery-copy', '.worship-prayer', '.worship-singers', '.worship-cta',
  '.outreach-intro', '.outreach-photo', '.outreach-story-copy', '.outreach-gallery-photo', '.outreach-kids'
];
const revealItems = document.querySelectorAll(revealSelectors.join(','));

revealItems.forEach((item, index) => {
  item.classList.add('reveal');
  item.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`);
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.16 });

revealItems.forEach((item) => observer.observe(item));

const navigationDropdowns = document.querySelectorAll('.nav-dropdown');

navigationDropdowns.forEach((dropdown) => {
  dropdown.addEventListener('toggle', () => {
    if (!dropdown.open) return;
    navigationDropdowns.forEach((other) => {
      if (other !== dropdown) other.open = false;
    });
  });
});

document.addEventListener('click', (event) => {
  navigationDropdowns.forEach((dropdown) => {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  navigationDropdowns.forEach((dropdown) => {
    if (!dropdown.open) return;
    dropdown.open = false;
    dropdown.querySelector('summary').focus();
  });
});

document.querySelectorAll('[data-blog-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.blogFilter;
    document.querySelectorAll('[data-blog-filter]').forEach((filter) => {
      filter.setAttribute('aria-pressed', String(filter === button));
    });
    document.querySelectorAll('[data-category]').forEach((post) => {
      post.hidden = category !== 'All Posts' && post.dataset.category !== category;
    });
  });
});

const pageFade = document.createElement('div');
pageFade.className = 'page-fade';
pageFade.classList.add('is-loading');
document.body.append(pageFade);

requestAnimationFrame(() => requestAnimationFrame(() => pageFade.classList.remove('is-loading')));

document.querySelectorAll('a[href]').forEach((link) => link.addEventListener('click', (event) => {
  const destination = new URL(link.href, window.location.href);
  const isInternalPage = destination.origin === window.location.origin
    && ['http:', 'https:'].includes(destination.protocol)
    && destination.pathname !== window.location.pathname;
  if (!isInternalPage || event.defaultPrevented || event.button !== 0
    || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  event.preventDefault();
  pageFade.classList.add('is-active');
  window.setTimeout(() => { window.location.href = destination.href; }, 260);
}));

// Blend iPhone Safari safe areas and overscroll with each page's header and footer colors.
const header = document.querySelector('.header');
const footer = document.querySelector('footer');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const isTransparent = (color) => !color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
const headerBg = header ? getComputedStyle(header).backgroundColor : '';
const topBg = !isTransparent(headerBg) ? headerBg : (themeMeta ? themeMeta.content : '#ffffff');
const bottomBg = footer ? getComputedStyle(footer).backgroundColor : getComputedStyle(document.body).backgroundColor;
document.documentElement.style.background = `linear-gradient(to bottom, ${topBg} 0%, ${topBg} 50%, ${bottomBg} 50%, ${bottomBg} 100%)`;

const syncHeaderSafeArea = () => {
  if (!header) return;
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  header.style.paddingTop = 'env(safe-area-inset-top)';
  header.style.height = 'auto';
  header.style.minHeight = mobile
    ? 'calc(72px + env(safe-area-inset-top))'
    : 'calc(88px + env(safe-area-inset-top))';
  if (nav) nav.style.top = mobile ? '100%' : '';
};

syncHeaderSafeArea();
window.addEventListener('resize', syncHeaderSafeArea);

if (footer) {
  const baseBottom = getComputedStyle(footer).paddingBottom || '24px';
  footer.style.paddingBottom = `calc(${baseBottom} + env(safe-area-inset-bottom))`;
}
