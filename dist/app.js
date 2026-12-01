(() => {
  'use strict';

  const content = window.HOMEPAGE;
  const labels = {
    zh: {
      about: '关于',
      news: '近期动态',
      research: '科研',
      projects: '项目',
      life: '生活',
      football: '足球',
      travel: '旅行',
      navEducation: '教育',
      navNews: '动态',
      navProjects: '项目',
      interests: '研究兴趣',
      resume: '简历',
      example: '部分资料待完善',
      copyEmail: '复制邮箱',
      copied: '已复制',
      copyFailed: '暂时无法复制，请手动选择文本。',
      close: '关闭',
      top: '返回顶部',
      skip: '跳转到主要内容',
      nav: '主要导航',
      profile: '个人资料',
      missing: '链接尚待添加',
      missingHint: '相关材料将在补充后开放。',
      project: '项目',
      citation: '引用',
      copyCitation: '复制 BibTeX',
      showAll: '查看全部动态',
      showLess: '收起历史动态',
      emptyNews: '新的动态将在这里更新。',
      emptyPapers: '论文成果将在正式发表后更新。',
      emptyProjects: '项目将在整理完成后更新。',
      image: '图片',
      projectExample: '示例项目',
      cvExample: '简历草稿 · 部分资料待完善',
      education: '教育经历',
      educationTags: '教育标签',
      emptyEducation: '教育经历将在补充后更新。',
      publications: '发表论文',
      cvProjects: '项目经历',
      contact: '联系方式',
      print: '打印 / 保存 PDF',
      updated: '更新于',
      motto: '保持好奇，持续探索。',
      footerExample: '头像与部分个人资料待完善',
      siteTitle: '科研与项目'
    },
    en: {
      about: 'About',
      news: 'Recent news',
      research: 'Research',
      projects: 'Projects',
      life: 'Life',
      football: 'Football',
      travel: 'Travel',
      navEducation: 'Education',
      navNews: 'News',
      navProjects: 'Projects',
      interests: 'Research interests',
      resume: 'CV',
      example: 'Some profile details are still to be added',
      copyEmail: 'Copy email',
      copied: 'Copied',
      copyFailed: 'Copy is unavailable. Please select the text manually.',
      close: 'Close',
      top: 'Back to top',
      skip: 'Skip to main content',
      nav: 'Main navigation',
      profile: 'Profile',
      missing: 'Link to be added',
      missingHint: 'This resource will be available when added.',
      project: 'Project',
      citation: 'Cite',
      copyCitation: 'Copy BibTeX',
      showAll: 'View all updates',
      showLess: 'Show fewer updates',
      emptyNews: 'New updates will appear here.',
      emptyPapers: 'Publications will be added after publication.',
      emptyProjects: 'Projects will be added here.',
      image: 'Image',
      projectExample: 'Example project',
      cvExample: 'CV draft · Some details are still to be added',
      education: 'Education',
      educationTags: 'Education tags',
      emptyEducation: 'Education details will be added here.',
      publications: 'Publications',
      cvProjects: 'Projects',
      contact: 'Contact',
      print: 'Print / Save as PDF',
      updated: 'Updated',
      motto: 'Stay curious. Keep exploring.',
      footerExample: 'Portrait and some profile details are still placeholders',
      siteTitle: 'Research & Projects'
    }
  };

  const profileElement = document.getElementById('about');
  const mainElement = document.getElementById('main');
  const dialog = document.getElementById('detail-dialog');
  const dialogContent = document.getElementById('dialog-content');
  const toastElement = document.getElementById('toast');
  const topButton = document.getElementById('back-to-top');
  let language = initialLanguage();
  let expandedNews = false;
  let navigationFrame = 0;
  let pinnedSection = '';
  let navigationTarget = '';
  let toastTimer;
  let currentDialog = null;
  let readingSection = '';
  let travelCleanup;
  let observerCleanup = () => {};
  let navigationTimer;
  let dialogTimer;
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = new EventTarget();
  Object.defineProperty(reducedMotion, 'matches', {
    get: () => systemMotion.matches || document.documentElement.classList.contains('motion-off')
  });
  window.HomepageMotion = reducedMotion;
  systemMotion.addEventListener('change', () => reducedMotion.dispatchEvent(new Event('change')));
  let motionOff = document.documentElement.classList.contains('motion-off');
  new MutationObserver(() => {
    const next = document.documentElement.classList.contains('motion-off');
    if (next === motionOff) return;
    motionOff = next;
    reducedMotion.dispatchEvent(new Event('change'));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  const copyFeedback = new WeakMap();
  const travelState = { view: 'china', selected: { china: '', world: '' } };

  function initialLanguage() {
    const query = new URLSearchParams(window.location.search).get('lang');
    if (query === 'zh' || query === 'en') return query;
    try {
      const stored = localStorage.getItem('blue-homepage-language');
      if (stored === 'zh' || stored === 'en') return stored;
    } catch {
      // The page also works when browser storage is unavailable.
    }
    return 'zh';
  }

  function text(value) {
    if (typeof value === 'string') return value;
    return value?.[language] ?? value?.zh ?? value?.en ?? '';
  }

  function escape(value) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
  }

  function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#icon-${escape(name)}"></use></svg>`;
  }

  function allowedUrl(value) {
    if (!value) return '';
    try {
      const parsed = new URL(value, window.location.href);
      return ['http:', 'https:', 'mailto:', 'file:'].includes(parsed.protocol) ? value : '';
    } catch {
      return '';
    }
  }

  function resourceLink(label, value, className = '', iconName = '') {
    const url = allowedUrl(value);
    const escapedLabel = escape(label);
    const linkContent = iconName ? icon(iconName) : escapedLabel;
    const iconLabel = iconName ? ` aria-label="${escapedLabel}" data-tooltip="${escapedLabel}"` : '';
    if (!url) {
      return `<button type="button" class="text-button ${className} is-unavailable" data-action="missing" data-label="${escapedLabel}"${iconLabel}>${linkContent}</button>`;
    }
    const external = /^https?:/i.test(url);
    return `<a class="${className}" href="${escape(url)}"${iconLabel}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${linkContent}</a>`;
  }

  function heading(title, section) {
    const names = {
      education: labels.en.navEducation,
      news: labels.en.navNews,
      research: labels.en.research + ' · ' + labels.en.publications,
      projects: labels.en.projects,
      life: labels.en.life
    };
    const eyebrow = language === 'zh'
      ? names[section].toUpperCase()
      : String(Object.keys(names).indexOf(section) + 1).padStart(2, '0');
    return `<div class="section-heading"><p class="section-eyebrow"${language === 'zh' ? ' lang="en"' : ''}>${escape(eyebrow)}</p><h2>${escape(title)}</h2></div>`;
  }

  function emptyState(iconName, message = '') {
    return `<div class="empty-state${message ? '' : ' empty-state--football'}"${message ? '' : ' aria-hidden="true"'}><span class="empty-icon">${icon(iconName)}</span>${message ? `<p>${escape(message)}</p>` : ''}</div>`;
  }

  function visibleEmails() {
    const profile = content.profile;
    if (Array.isArray(profile.emails)) {
      return profile.emails
        .filter((email) => email.visible !== false && email.address)
        .map((email) => email.address);
    }
    return profile.email ? [profile.email] : [];
  }

  function renderProfile() {
    const profile = content.profile;
    const ui = labels[language];
    const emailLinks = visibleEmails().map((email) => `
      <div class="contact-row">
        ${icon('mail')}
        <a href="mailto:${escape(email)}">${escape(email)}</a>
        <button type="button" class="icon-button copy-email" data-action="copy-email" data-email="${escape(email)}" aria-label="${escape(ui.copyEmail)}" title="${escape(ui.copyEmail)}">${icon('copy')}</button>
      </div>`).join('');
    const socialLinks = (profile.socials || [])
      .map((social) => resourceLink(text(social.label), social.url, 'social-link', social.icon || 'arrow'))
      .join('');
    const resume = allowedUrl(profile.cvUrl)
      ? `<a class="resume-button" href="${escape(profile.cvUrl)}" target="_blank" rel="noopener">${escape(ui.resume)} ${icon('arrow')}</a>`
      : `<button class="resume-button" type="button" data-action="resume">${escape(ui.resume)} ${icon('arrow')}</button>`;

    return `
      <div class="portrait-wrap portrait-ring">
        <img class="portrait" src="${escape(profile.portrait)}" alt="${escape(text(profile.portraitAlt))}" width="320" height="320" fetchpriority="high">
      </div>
      <div class="profile-identity">
        <h1>${escape(text(profile.name))}</h1>
        <p class="english-name">${escape(text(profile.secondaryName))}</p>
        <p class="profile-role">${escape(text(profile.role))}</p>
        ${content.exampleMode ? `<p class="example-label">${escape(ui.example)}</p>` : ''}
      </div>
      <p class="profile-intro">${escape(text(profile.intro))}</p>
      <div class="profile-interests">
        <h2>${escape(ui.interests)}</h2>
        <div class="interest-list">${(profile.interests || []).map((interest) => `<span>${escape(text(interest))}</span>`).join('')}</div>
      </div>
      <div class="profile-contacts">
        ${emailLinks}
      </div>
      <div class="profile-actions">${resume}</div>
      ${socialLinks ? `<div class="profile-socials" role="group" aria-label="${language === 'zh' ? '账号与链接' : 'Accounts and links'}">${socialLinks}</div>` : ''}`;
  }

  function normalizeTimelineDate(value) {
    const match = /^(\d{4})(?:[.-](\d{1,2})(?:[.-](\d{1,2}))?)?$/.exec(String(value ?? '').trim());
    if (!match || match[1] === '0000') return '';
    const [, year, month, day] = match;
    const parts = [year, month?.padStart(2, '0'), day?.padStart(2, '0')];
    const fullDate = [year, parts[1] || '01', parts[2] || '01'].join('-');
    const calendarDate = new Date(`${fullDate}T00:00:00Z`);
    return Number.isFinite(calendarDate.getTime()) && calendarDate.toISOString().startsWith(fullDate)
      ? parts.filter(Boolean).join('-')
      : '';
  }

  function newestFirst(items) {
    return (items || [])
      .map((item) => ({ item, date: normalizeTimelineDate(item.datetime) || normalizeTimelineDate(item.date) }))
      .sort((first, second) => second.date.localeCompare(first.date));
  }

  function renderTimelineDate(date) {
    if (!date) return '<span class="timeline-period"></span>';
    const [year, ...monthAndDay] = date.split('-');
    const label = [year, monthAndDay.join('.')].filter(Boolean).join('\n');
    return `<time class="timeline-period" datetime="${date}" title="${date}">${label}</time>`;
  }

  function renderWorkTimeline(items, renderItem) {
    if (!items?.length) return '';
    const rows = newestFirst(items).map(({ item, date }) => `
      <div class="timeline-entry">
        ${renderTimelineDate(date)}
        ${renderItem(item)}
      </div>`).join('');
    return `<div class="timeline-list">${rows}</div>`;
  }

  function renderNews() {
    const ui = labels[language];
    const news = newestFirst(content.news);
    const items = news
      .map(
        ({ item, date }, index) => `
      <li class="timeline-entry${index >= 6 ? ' extra-news' : ''}"${index >= 6 && !expandedNews ? ' hidden' : ''}>
        ${renderTimelineDate(date)}
        <span class="news-copy">${item.target ? `<a href="#${escape(item.target)}">${escape(text(item.text))}</a>` : escape(text(item.text))}</span>
      </li>`
      )
      .join('');
    return `
      <section class="content-section${news.length ? '' : ' is-empty'}" id="news">
        ${heading(ui.news, 'news')}
        ${news.length ? `<ul class="timeline-list">${items}</ul>` : emptyState('news', ui.emptyNews)}
        ${news.length > 6 ? `<button class="text-button news-more" type="button" data-action="news" aria-expanded="${expandedNews}">${escape(expandedNews ? ui.showLess : ui.showAll)}</button>` : ''}
      </section>`;
  }

  function renderPublication(paper) {
    const authors = (paper.authors || [])
      .map((author) => {
        if (typeof author === 'string') return escape(author);
        return author.isMe ? `<strong>${escape(author.name)}</strong>` : escape(author.name);
      })
      .join(', ');
    const primaryUrl = (paper.links || []).find((link) => link.url)?.url;
    return `
      <article class="work-entry publication-entry">
        <figure class="work-figure">
          <button type="button" class="work-figure-button" data-action="paper-image" data-id="${escape(paper.id)}" aria-label="${escape(text(paper.imageAlt))}">
            <img src="${escape(paper.image)}" alt="${escape(text(paper.imageAlt))}" width="600" height="267" loading="lazy">
          </button>
        </figure>
        <div class="work-copy">
          <h3 class="work-title">${primaryUrl ? resourceLink(text(paper.title), primaryUrl) : escape(text(paper.title))}</h3>
          <p class="work-authors">${authors}</p>
          <p class="work-meta">${escape(text(paper.venue))}</p>
          <p class="work-description">${escape(text(paper.summary))}</p>
          <div class="work-links">
            ${(paper.links || []).map((link) => resourceLink(text(link.label), link.url)).join('')}
            ${paper.bibtex ? `<button class="text-button" type="button" data-action="citation" data-id="${escape(paper.id)}" aria-label="${escape(labels[language].citation + ' · ' + text(paper.title))}">BibTeX</button>` : ''}
          </div>
        </div>
      </article>`;
  }

  function renderResearch() {
    const ui = labels[language];
    return `
      <section class="content-section${content.publications?.length ? '' : ' is-empty'}" id="research">
        ${heading(ui.research, 'research')}
        ${renderWorkTimeline(content.publications, renderPublication) || emptyState('flask', ui.emptyPapers)}
      </section>`;
  }

  function renderProject(project) {
    const ui = labels[language];
    return `
      <article class="work-entry project-entry">
        <figure class="work-figure">
          <button class="work-figure-button" type="button" data-action="project" data-id="${escape(project.id)}" aria-label="${escape(ui.project + ' · ' + text(project.title))}">
            <img src="${escape(project.image)}" alt="${escape(text(project.imageAlt))}" width="600" height="267" loading="lazy">
          </button>
        </figure>
        <div class="work-copy">
          <h3 class="work-title"><button class="text-button" type="button" data-action="project" data-id="${escape(project.id)}">${escape(text(project.title))}</button></h3>
          <p class="work-description">${escape(text(project.summary))}</p>
          <div class="work-links">
            <button class="text-button" type="button" data-action="project" data-id="${escape(project.id)}">${escape(ui.project)}${icon('arrow')}</button>
            ${(project.links || []).map((link) => resourceLink(text(link.label), link.url)).join('')}
          </div>
        </div>
      </article>`;
  }

  function renderProjects() {
    const ui = labels[language];
    return `
      <section class="content-section${content.projects?.length ? '' : ' is-empty'}" id="projects">
        ${heading(ui.projects, 'projects')}
        ${renderWorkTimeline(content.projects, renderProject) || emptyState('file', ui.emptyProjects)}
      </section>`;
  }

  function renderEducation() {
    const ui = labels[language];
    const education = content.profile.education || [];
    return `
      <section class="content-section" id="education">
        ${heading(ui.education, 'education')}
        ${
          education.length
            ? `<div class="timeline-list">${education
                .map(
                  (entry) => `
          <article class="timeline-entry">
            <p class="timeline-period" title="${escape(text(entry.period))}">${escape(text(entry.timelinePeriod || entry.period)).replaceAll(' — ', '<br>— ')}</p>
            <div class="education-content">
              <div class="education-institution">
                <h3>${entry.logo
                  ? `${entry.url ? `<a href="${escape(allowedUrl(entry.url))}" target="_blank" rel="noopener noreferrer">` : ''}<img class="education-logo" src="${escape(entry.logo)}" alt="${escape(text(entry.school))}" width="270" height="72">${entry.url ? '</a>' : ''}`
                  : entry.url ? resourceLink(text(entry.school), entry.url) : escape(text(entry.school))}</h3>
                ${text(entry.status) ? `<p class="education-status">${escape(text(entry.status))}</p>` : ''}
              </div>
              <p class="education-degree">${escape(text(entry.degree)).replace(/(?:[^ ·]*学士)?（在读）|\(in progress\)/g, '<span class="degree-status">$&</span>')}</p>
              ${(entry.details || []).map((detail) => `<p class="education-detail">${escape(text(detail))}</p>`).join('')}
              ${entry.tags?.length ? `<ul class="education-tags" aria-label="${escape(ui.educationTags)}">${entry.tags.map((tag) => `<li>${escape(text(tag))}</li>`).join('')}</ul>` : ''}
            </div>
          </article>`
                )
                .join('')}</div>`
            : `<p class="empty-copy">${escape(ui.emptyEducation)}</p>`
        }
      </section>`;
  }

  function renderLife() {
    const ui = labels[language];
    const football = content.life?.football || {};
    return `
      <section class="content-section" id="life">
        <span class="anchor-alias" id="more" aria-hidden="true"></span>
        ${heading(ui.life, 'life')}
        <div class="life-interest football-interest">
          <h3 class="interest-heading">${escape(ui.football)}</h3>
          ${football.photo || text(football.description).trim() || text(football.caption).trim() ? `<div class="football-layout">
            ${football.photo ? `<button class="life-photo" type="button" data-action="football-photo" aria-label="${escape(text(football.photoAlt))}"><img src="${escape(football.photo)}" alt="${escape(text(football.photoAlt))}" width="600" height="290" loading="lazy"></button>` : ''}
            ${text(football.description).trim() ? `<p>${escape(text(football.description))}</p>` : ''}
            ${text(football.caption).trim() ? `<p class="football-caption">${escape(text(football.caption))}</p>` : ''}
          </div>` : emptyState('ball')}
        </div>
        <div class="life-interest travel-interest">
          <h3 class="interest-heading">${escape(ui.travel)}</h3>
          <div id="travel-map"></div>
        </div>
      </section>`;
  }

  function render() {
    observerCleanup();
    if (typeof travelCleanup === 'function') travelCleanup();
    const ui = labels[language];
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = text(content.profile.name) + ' · ' + ui.siteTitle;
    document.querySelector('meta[name="description"]').content = text(content.profile.intro);
    document.querySelector('meta[name="robots"]').content = content.exampleMode
      ? 'noindex, nofollow'
      : 'index, follow';
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = text(content.profile.intro);
    document.getElementById('skip-link').textContent = ui.skip;
    profileElement.setAttribute('aria-label', ui.profile);
    profileElement.innerHTML = renderProfile();
    const nav = document.getElementById('main-nav');
    nav.setAttribute('aria-label', ui.nav);
    nav.innerHTML = '<span class="nav-indicator" aria-hidden="true"></span>' + [
      ['education', ui.navEducation],
      ['news', ui.navNews],
      ['research', ui.research],
      ['projects', ui.navProjects],
      ['life', ui.life]
    ]
      .map(([id, label]) => `<a href="#${id}" data-section="${id}">${escape(label)}</a>`)
      .join('');
    mainElement.innerHTML =
      renderEducation() + renderNews() + renderResearch() + renderProjects() + renderLife();
    const mapRoot = document.getElementById('travel-map');
    const mapScript = document.getElementById('map-data');
    let destroyMap;
    let mapObserver;
    const mountMap = () => {
      if (!mapRoot.isConnected || !window.HOMEPAGE_MAPS) return;
      // Keep the scroll range stable while the placeholder is replaced in multiple steps.
      mapRoot.style.minHeight = mapRoot.getBoundingClientRect().height + 'px';
      try {
        destroyMap = window.HomepageTravel.mount(mapRoot, {
          language, visits: content.life?.travel || {}, state: travelState
        });
      } finally { mapRoot.style.minHeight = ''; }
    };
    if (window.HOMEPAGE_MAPS) mountMap();
    else {
      // The large local boundary file must not delay the profile and education first paint.
      mapRoot.innerHTML = '<div class="travel-placeholder" aria-hidden="true"><div class="travel-placeholder-toolbar"></div><div class="travel-placeholder-panel"><div class="travel-placeholder-map"></div><div class="travel-placeholder-controls"></div></div></div>';
      mapScript.addEventListener('load', mountMap, { once: true });
      const requestMap = () => {
        mapObserver?.disconnect();
        if (!mapScript.getAttribute('src')) mapScript.src = mapScript.dataset.src;
      };
      if ('IntersectionObserver' in window) {
        mapObserver = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) requestMap();
        }, { rootMargin: '320px 0px' });
        mapObserver.observe(mapRoot);
      } else requestMap();
    }
    travelCleanup = () => {
      mapObserver?.disconnect();
      mapScript.removeEventListener('load', mountMap);
      if (typeof destroyMap === 'function') destroyMap();
    };
    mainElement.setAttribute('aria-busy', 'false');
    document.getElementById('footer').innerHTML = `
      <p>${escape(ui.motto)}</p>
      <p class="footer-note">${escape(ui.updated + ' ' + text(content.updated))}</p>`;
    document.querySelectorAll('[data-language]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    document.querySelector('.language-switch').classList.toggle('is-english', language === 'en');
    const monogram = document.getElementById('profile-monogram');
    monogram.querySelector('span').textContent = text(content.profile.name).trim().slice(0, 1);
    monogram.setAttribute('aria-label', monogram.querySelector('span').textContent + ' · ' + ui.top);
    document.getElementById('dialog-close').setAttribute('aria-label', ui.close);
    topButton.setAttribute('aria-label', ui.top);
    if (dialog.open && currentDialog) renderDialog();
    setupPresentation();
    updateNavigation();
  }

  function resolveSection(identifier) {
    if (identifier === 'about' || identifier === 'main') return 'education';
    return document.getElementById(identifier)?.closest('.content-section')?.id || '';
  }

  function positionNavIndicator() {
    const nav = document.getElementById('main-nav');
    const active = nav.querySelector('[aria-current]');
    const indicator = nav.querySelector('.nav-indicator');
    if (!active || !indicator) return;
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  }

  function revealActiveNav() {
    if (innerWidth > 760) return;
    const nav = document.getElementById('main-nav');
    const link = nav.querySelector('[aria-current]');
    if (!link) return;
    const left = link.offsetLeft;
    if (left < nav.scrollLeft || left + link.offsetWidth > nav.scrollLeft + nav.clientWidth) {
      nav.scrollTo({ left: left - (nav.clientWidth - link.offsetWidth) / 2,
        behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
  }

  function measureProfile() {
    const height = profileElement.offsetHeight;
    document.documentElement.style.setProperty('--profile-height', height + 'px');
    const shell = document.querySelector('.page-shell');
    const shellBottom = shell.getBoundingClientRect().bottom + scrollY;
    const bottomPadding = parseFloat(getComputedStyle(shell).paddingBottom) || 0;
    const trailingSpace = Math.max(24, document.documentElement.scrollHeight - shellBottom + bottomPadding);
    profileElement.classList.toggle('is-sticky',
      innerWidth > 760 && height + 96 + trailingSpace <= innerHeight);
    positionNavIndicator();
  }

  function updateScrollPresentation() {
    const maximum = document.documentElement.scrollHeight - innerHeight;
    const progress = maximum > 0 ? Math.max(0, Math.min(1, scrollY / maximum)) : 0;
    document.getElementById('scroll-progress').style.transform = `scaleX(${progress})`;
    topButton.querySelector('.top-progress circle').style.strokeDashoffset = String(100 - progress * 100);
    document.querySelector('.site-header').classList.toggle('is-scrolled', scrollY > 8);
    const avoiding = innerWidth <= 760 && [...document.querySelectorAll('[data-avoid-fab]')].some((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.bottom > innerHeight - 96 && bounds.top < innerHeight;
    });
    topButton.classList.toggle('is-avoiding', avoiding);
    topButton.hidden = scrollY < 650;
    topButton.tabIndex = avoiding || topButton.hidden ? -1 : 0;
  }

  function setupPresentation() {
    const observers = [];
    const sections = [...mainElement.querySelectorAll('.content-section')];
    const revealAll = () => sections.forEach((section) => section.classList.add('is-revealed'));
    readingSection = '';
    if ('IntersectionObserver' in window) {
      // Pixel margins keep the reading band relative to viewport height at every aspect ratio.
      const reading = new Set();
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reading.add(entry.target);
          else reading.delete(entry.target);
        });
        const candidate = sections.filter((section) => reading.has(section)).at(-1);
        if (candidate) readingSection = candidate.id;
        queueNavigationUpdate();
      }, {
        rootMargin: `${-Math.round(innerHeight * 0.4)}px 0px ${-Math.round(innerHeight * 0.55)}px 0px`
      });
      sections.forEach((section) => spy.observe(section));
      observers.push(spy);
      if (!reducedMotion.matches) {
        const reveal = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            reveal.unobserve(entry.target);
          });
        }, { rootMargin: '0px 0px -24px 0px', threshold: 0 });
        sections.forEach((section) => {
          section.classList.add('reveal');
          [...section.children].filter((child) => !child.classList.contains('anchor-alias')).forEach((child, index) => {
            child.classList.add('reveal-item');
            child.style.setProperty('--reveal-delay', index * 60 + 'ms');
          });
          // Anchors and the initial screen must never wait for a callback to become readable.
          const bounds = section.getBoundingClientRect();
          if (bounds.top < innerHeight && bounds.bottom > 0) section.classList.add('is-revealed');
          reveal.observe(section);
        });
        observers.push(reveal);
        document.documentElement.classList.add('js-reveal');
      } else revealAll();
      const profileObserver = new IntersectionObserver(() => {
        const hidden = profileElement.getBoundingClientRect().bottom <= 60;
        document.getElementById('profile-monogram').classList.toggle('is-visible', hidden);
        requestAnimationFrame(revealActiveNav);
      }, { rootMargin: '-60px 0px 0px 0px' });
      profileObserver.observe(profileElement);
      observers.push(profileObserver);
    } else revealAll();
    if ('ResizeObserver' in window) {
      const size = new ResizeObserver(() => { measureProfile(); revealActiveNav(); queueNavigationUpdate(); });
      size.observe(profileElement);
      size.observe(mainElement);
      size.observe(document.getElementById('main-nav'));
      observers.push(size);
    }
    observerCleanup = () => observers.forEach((observer) => observer.disconnect());
    measureProfile();
    updateScrollPresentation();
    document.documentElement.classList.add('js-fab-avoid');
  }

  function updateNavigation() {
    const sections = [...document.querySelectorAll('.main-content > section')];
    // Use the same offset as anchor scrolling, including responsive header spacing.
    const anchorTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const atBottom =
      window.scrollY > 0 &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const active =
      sections.find((section) => section.id === pinnedSection) ||
      (atBottom ? sections[sections.length - 1] : null) ||
      // A precise anchor landing wins over the reading band for short sections.
      sections.find((section) => Math.abs(section.getBoundingClientRect().top - anchorTop) <= 2) ||
      sections.find((section) => section.id === readingSection) ||
      [...sections].reverse().find((section) => section.getBoundingClientRect().top <= anchorTop + 2) ||
      sections[0];
    const previous = document.querySelector('#main-nav [aria-current]')?.dataset.section;
    document.querySelectorAll('[data-section]').forEach((link) => {
      if (link.dataset.section === active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    positionNavIndicator();
    if (active?.id !== previous) revealActiveNav();
    updateScrollPresentation();
  }

  function queueNavigationUpdate() {
    if (navigationFrame) return;
    navigationFrame = requestAnimationFrame(() => {
      navigationFrame = 0;
      updateNavigation();
    });
  }

  function pinNavigation(sectionId) {
    pinnedSection = resolveSection(sectionId);
    navigationTarget = sectionId;
    clearTimeout(navigationTimer);
    navigationTimer = setTimeout(releaseNavigation, reducedMotion.matches ? 0 : 900);
    updateNavigation();
  }

  function releaseNavigation() {
    clearTimeout(navigationTimer);
    pinnedSection = '';
    navigationTarget = '';
    queueNavigationUpdate();
  }

  function settleNavigation(event) {
    if (event.target !== document && event.target !== window) return;
    if (pinnedSection) {
      const target = document.getElementById(navigationTarget);
      if (!target) { releaseNavigation(); return; }
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const requested = ['about', 'main'].includes(navigationTarget)
        ? 0 : target.getBoundingClientRect().top + scrollY - padding;
      const maximum = document.documentElement.scrollHeight - innerHeight;
      const expected = Math.max(0, Math.min(maximum, requested));
      // Ignore scrollend from a cancelled previous jump while the new jump is still moving.
      if (Math.abs(scrollY - expected) > 2) return;
    }
    releaseNavigation();
  }

  function setLanguage(next) {
    if (!labels[next] || next === language) return;
    language = next;
    try {
      localStorage.setItem('blue-homepage-language', language);
      const url = new URL(window.location.href);
      url.searchParams.set('lang', language);
      history.replaceState(null, '', url);
    } catch {
      // Language changes still work in file previews and private browsing.
    }
    render();
  }

  function toast(message, success = false) {
    clearTimeout(toastTimer);
    toastElement.innerHTML = (success ? icon('check') : '') + escape(message);
    toastElement.hidden = false;
    toastTimer = setTimeout(() => {
      toastElement.hidden = true;
    }, 3200);
  }

  async function copy(value, button) {
    try {
      await navigator.clipboard.writeText(value);
      toast(labels[language].copied, true);
      if (button?.isConnected) {
        const previous = copyFeedback.get(button);
        clearTimeout(previous?.timer);
        const html = previous?.html || button.innerHTML;
        button.innerHTML = icon('check') + (button.classList.contains('copy-email') ? '' : escape(labels[language].copied));
        button.classList.add('is-copied');
        const timer = setTimeout(() => {
          if (button.isConnected) { button.innerHTML = html; button.classList.remove('is-copied'); }
          copyFeedback.delete(button);
        }, 1500);
        copyFeedback.set(button, { html, timer });
      }
    } catch {
      toast(labels[language].copyFailed);
    }
  }

  function projectDetail(project) {
    return `
      <p class="dialog-kicker">${escape(text(project.type))} · ${escape(text(project.period))}</p>
      <h2 id="dialog-title">${escape(text(project.title))}</h2>
      <p class="dialog-lead">${escape(text(project.summary))}</p>
      <img class="dialog-hero" src="${escape(project.image)}" alt="${escape(text(project.imageAlt))}">
      <div class="tag-list">${(project.tags || []).map((tag) => `<span>${escape(tag)}</span>`).join('')}</div>
      ${(project.sections || [])
        .map(
          (section) => `
        <section class="dialog-section">
          <h3>${escape(text(section.heading))}</h3>
          ${(section.paragraphs || []).map((paragraph) => `<p>${escape(text(paragraph))}</p>`).join('')}
          ${section.items?.length ? `<ul class="detail-list">${section.items.map((item) => `<li>${escape(text(item))}</li>`).join('')}</ul>` : ''}
        </section>`
        )
        .join('')}
      <div class="dialog-actions">${(project.links || []).map((link) => resourceLink(text(link.label), link.url)).join('')}</div>`;
  }

  function cvDetail() {
    const ui = labels[language];
    const profile = content.profile;
    return `
      <div class="cv-head">
        ${content.exampleMode ? `<p class="dialog-kicker">${escape(ui.cvExample)}</p>` : ''}
        <h2 id="dialog-title">${escape(text(profile.name))}</h2>
        <p class="cv-subtitle">${escape(text(profile.role))}</p>
        ${visibleEmails().map((email) => `<p class="cv-subtitle">${escape(email)}</p>`).join('')}
      </div>
      <section class="cv-section">${cvHeading('education', 1)}
        ${(profile.education || []).map((item) => `<div class="cv-entry"><h4>${escape(text(item.school))}</h4><p>${escape(text(item.degree))}</p><p>${escape(text(item.period))}</p></div>`).join('')}
      </section>
      <section class="cv-section">${cvHeading('interests', 2)}<p>${(profile.interests || []).map((interest) => escape(text(interest))).join(' · ')}</p></section>
      ${content.publications?.length ? `<section class="cv-section">${cvHeading('publications', 3)}${content.publications.map((paper) => `<div class="cv-entry"><h4>${escape(text(paper.title))}</h4><p>${escape(text(paper.venue))}</p><p>${escape(text(paper.summary))}</p></div>`).join('')}</section>` : ''}
      ${content.projects?.length ? `<section class="cv-section">${cvHeading('cvProjects', content.publications?.length ? 4 : 3)}${content.projects.map((project) => `<div class="cv-entry"><h4>${escape(text(project.title))}</h4><p>${escape(text(project.summary))}</p></div>`).join('')}</section>` : ''}
      <div class="dialog-actions"><button class="print-button" type="button" data-action="print">${icon('print')}${escape(ui.print)}</button></div>`;
  }

  function cvHeading(key, index) {
    const eyebrow = language === 'zh' ? labels.en[key].toUpperCase() : String(index).padStart(2, '0');
    return `<p class="section-eyebrow"${language === 'zh' ? ' lang="en"' : ''}>${escape(eyebrow)}</p><h3>${escape(labels[language][key])}</h3>`;
  }

  function renderDialog() {
    const { type, item } = currentDialog;
    const ui = labels[language];
    dialog.classList.toggle('image-dialog', type === 'image');
    if (type === 'project') dialogContent.innerHTML = projectDetail(item);
    if (type === 'resume') dialogContent.innerHTML = cvDetail();
    if (type === 'citation') {
      dialogContent.innerHTML = `
        <p class="dialog-kicker">BibTeX</p>
        <h2 id="dialog-title">${escape(text(item.title))}</h2>
        <pre class="citation-text">${escape(item.bibtex)}</pre>
        <div class="dialog-actions"><button class="print-button" type="button" data-action="copy-citation" data-id="${escape(item.id)}">${icon('copy')}${escape(ui.copyCitation)}</button></div>`;
    }
    if (type === 'image') {
      dialogContent.innerHTML = `
        <h2 id="dialog-title">${escape(text(item.title))}</h2>
        <img class="full-image" src="${escape(item.image)}" alt="${escape(text(item.alt))}">
        <p class="image-caption">${escape(text(item.caption))}</p>`;
    }
  }

  function openDialog(type, item) {
    clearTimeout(dialogTimer);
    dialog.classList.remove('is-closing');
    currentDialog = { type, item };
    renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.documentElement.classList.add('dialog-open');
  }

  function closeDialog() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    if (reducedMotion.matches) { dialog.close(); return; }
    dialog.classList.add('is-closing');
    dialogTimer = setTimeout(() => dialog.close(), 160);
  }

  function scrollToAnchor(identifier, updateHistory = false) {
    const target = document.getElementById(identifier);
    if (!target || !resolveSection(identifier)) return;
    pinNavigation(identifier);
    target.closest('.content-section')?.classList.add('is-revealed');
    if (updateHistory && location.hash !== '#' + identifier) history.pushState(null, '', '#' + identifier);
    if (identifier === 'about' || identifier === 'main') {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    } else target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
  }

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
      anchor.id !== 'skip-link' && resolveSection(anchor.hash.slice(1))) {
      event.preventDefault();
      scrollToAnchor(anchor.hash.slice(1), true);
      return;
    }
    const languageButton = event.target.closest('[data-language]');
    if (languageButton) {
      setLanguage(languageButton.dataset.language);
      return;
    }
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action, id } = button.dataset;
    const ui = labels[language];
    if (action === 'missing')
      toast(button.dataset.label + ' · ' + ui.missing + ' · ' + ui.missingHint);
    if (action === 'copy-email') copy(button.dataset.email, button);
    if (action === 'resume') openDialog('resume');
    if (action === 'print') window.print();
    if (action === 'project') {
      const project = content.projects.find((item) => item.id === id);
      if (project) openDialog('project', project);
    }
    if (action === 'citation' || action === 'copy-citation' || action === 'paper-image') {
      const paper = content.publications.find((item) => item.id === id);
      if (!paper) return;
      if (action === 'citation') openDialog('citation', paper);
      if (action === 'copy-citation') copy(paper.bibtex, button);
      if (action === 'paper-image')
        openDialog('image', {
          title: paper.title,
          image: paper.image,
          alt: paper.imageAlt,
          caption: paper.summary
        });
    }
    if (action === 'football-photo') {
      const football = content.life.football;
      openDialog('image', {
        title: ui.football,
        image: football.photo,
        alt: football.photoAlt,
        caption: football.caption
      });
    }
    if (action === 'news') {
      expandedNews = !expandedNews;
      document.querySelectorAll('.extra-news').forEach((item) => {
        item.hidden = !expandedNews;
      });
      button.setAttribute('aria-expanded', String(expandedNews));
      button.textContent = expandedNews ? ui.showLess : ui.showAll;
      queueNavigationUpdate();
    }
  });

  document.getElementById('dialog-close').addEventListener('click', closeDialog);
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const targets = [...dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
    const first = targets[0];
    const last = targets.at(-1);
    if (!first) { event.preventDefault(); dialog.focus(); return; }
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
      event.preventDefault(); first.focus();
    }
  });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
  dialog.addEventListener('close', () => {
    clearTimeout(dialogTimer);
    dialog.classList.remove('is-closing');
    document.documentElement.classList.remove('dialog-open');
    currentDialog = null;
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      closeDialog();
  });
  const scrollTop = () => scrollToAnchor('about');
  topButton.addEventListener('click', scrollTop);
  document.getElementById('profile-monogram').addEventListener('click', scrollTop);
  window.addEventListener(
    'scroll',
    () => {
      queueNavigationUpdate();
    },
    { passive: true }
  );
  let resizeTimer;
  window.addEventListener('resize', () => {
    measureProfile();
    queueNavigationUpdate();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { observerCleanup(); setupPresentation(); }, 120);
  });
  window.addEventListener('hashchange', () => scrollToAnchor(window.location.hash.slice(1)));
  window.addEventListener('popstate', () => {
    if (location.hash) scrollToAnchor(location.hash.slice(1));
    else scrollToAnchor('about');
  });
  window.addEventListener('scrollend', settleNavigation);
  document.addEventListener('travel:render', queueNavigationUpdate);
  document.fonts?.ready.then(measureProfile);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && dialog.classList.contains('is-closing')) dialog.close();
    observerCleanup();
    setupPresentation();
  });
  let spotlightFrame = 0;
  let spotlight;
  mainElement.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const card = event.target.closest('.education-content');
    if (!card) return;
    spotlight = { card, x: event.clientX, y: event.clientY };
    if (spotlightFrame) return;
    spotlightFrame = requestAnimationFrame(() => {
      spotlightFrame = 0;
      if (!spotlight.card.isConnected) return;
      const bounds = spotlight.card.getBoundingClientRect();
      spotlight.card.style.setProperty('--mx', spotlight.x - bounds.left + 'px');
      spotlight.card.style.setProperty('--my', spotlight.y - bounds.top + 'px');
    });
  }, { passive: true });
  // Resume position-based highlighting when the reader starts scrolling manually.
  ['wheel', 'touchmove'].forEach((type) => {
    window.addEventListener(type, releaseNavigation, { passive: true });
  });
  window.addEventListener('pointerdown', (event) => {
    if (event.target === document.documentElement) releaseNavigation();
  }, { passive: true });
  window.addEventListener('keydown', (event) => {
    if (
      !event.defaultPrevented &&
      !dialog.open &&
      ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)
    ) releaseNavigation();
  });

  render();
  const initialSection = window.location.hash.slice(1);
  if (resolveSection(initialSection)) requestAnimationFrame(() => scrollToAnchor(initialSection));
})();
