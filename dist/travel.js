(() => {
  'use strict';

  const translations = {
    zh: {
      china: '国内',
      world: '国外',
      chinaMap: '中国旅行地图',
      worldMap: '世界旅行地图',
      visited: '已到访',
      unvisited: '未到访',
      provinceUnit: '个省级地区',
      countryUnit: '个国家与地区',
      selectChina: '选择省级地区',
      selectWorld: '选择国家或地区',
      selectHint: '选择地区查看到访状态',
      mapHint: '悬停或点选查看名称，放大后可拖动地图。',
      zoomIn: '放大地图',
      zoomOut: '缩小地图',
      reset: '重置地图',
      source: '底图'
    },
    en: {
      china: 'China',
      world: 'Abroad',
      chinaMap: 'Travel map of China',
      worldMap: 'World travel map',
      visited: 'Visited',
      unvisited: 'Not visited',
      provinceUnit: 'province-level regions',
      countryUnit: 'countries and territories',
      selectChina: 'Choose a province-level region',
      selectWorld: 'Choose a country or territory',
      selectHint: 'Select a place to see its visit status',
      mapHint: 'Hover or select a place. Zoom in to drag the map.',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      reset: 'Reset map',
      source: 'Map data'
    }
  };

  function escape(value) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
  }

  function normalized(value) {
    return String(value).trim().toLowerCase();
  }

  function visitedRegions(regions, values) {
    const names = new Set((values || []).map(normalized));
    return new Set(
      regions
        .filter((region) => {
          const shortName = region.name.zh.replace(
            /(?:壮族|回族|维吾尔)?自治区$|特别行政区$|[省市]$/g,
            ''
          );
          return [
            region.id,
            region.name.zh,
            region.name.en,
            shortName,
            ...(region.aliases || [])
          ].some((value) => value && names.has(normalized(value)));
        })
        .map((region) => region.id)
    );
  }

  function mount(root, options) {
    const maps = window.HOMEPAGE_MAPS;
    const language = options.language === 'en' ? 'en' : 'zh';
    const ui = translations[language];
    const state = options.state || { view: 'china', selected: { china: '', world: '' } };
    const visits = options.visits || {};
    const visited = {
      china: visitedRegions(maps.china.regions, visits.visitedProvinces),
      world: visitedRegions(maps.world.regions, visits.visitedCountries)
    };
    if (!maps[state.view]) state.view = 'china';
    state.selected ||= { china: '', world: '' };
    const controller = new AbortController();
    const motion = window.HomepageMotion || matchMedia('(prefers-reduced-motion: reduce)');
    let zoom = 1;
    let pan = { x: 0, y: 0 };
    let drag = null;
    let pinch = null;
    let suppressClick = false;
    let destroyed = false;
    let viewportFrame = 0;
    let countFrame = 0;
    let enterFrame = 0;
    let switchTimer = 0;
    let suppressTimer = 0;
    let counterObserver;
    let tooltipRegion = null;
    const tooltip = document.createElement('div');
    tooltip.className = 'map-tooltip';
    tooltip.hidden = true;
    tooltip.setAttribute('aria-hidden', 'true');
    document.body.append(tooltip);

    function on(target, name, listener, settings = {}) {
      target.addEventListener(name, listener, { ...settings, signal: controller.signal });
    }

    function regionName(region) {
      return region.name[language] || region.name.en;
    }

    function selectionText(region) {
      return region
        ? regionName(region) + ' · ' + (visited[state.view].has(region.id) ? ui.visited : ui.unvisited)
        : ui.selectHint;
    }

    function selectionMarkup(region) {
      return region
        ? `<span class="map-selected-name">${escape(regionName(region))}</span> · ${escape(visited[state.view].has(region.id) ? ui.visited : ui.unvisited)}`
        : escape(ui.selectHint);
    }

    function suppressNextClick() {
      suppressClick = true;
      clearTimeout(suppressTimer);
      suppressTimer = setTimeout(() => { suppressClick = false; }, 400);
    }

    function hideTooltip() {
      tooltip.hidden = true;
      tooltipRegion = null;
    }

    function showTooltip(element, clientX, clientY) {
      const region = maps[state.view].regions.find((item) => item.id === element.dataset.regionId);
      if (!region) return;
      if (tooltipRegion !== region.id) tooltip.textContent = selectionText(region);
      tooltipRegion = region.id;
      tooltip.hidden = false;
      const bounds = tooltip.getBoundingClientRect();
      const x = Math.max(8, Math.min(innerWidth - bounds.width - 8, clientX + 12));
      let y = clientY + 12;
      if (y + bounds.height > innerHeight - 8) y = clientY - bounds.height - 12;
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${Math.max(8, y)}px`;
    }

    function renderRegion(region, index) {
      const selected = state.selected[state.view] === region.id;
      const className = 'map-region' + (visited[state.view].has(region.id) ? ' is-visited' : '') + (selected ? ' is-selected' : '');
      return `
        <path class="${className}" d="${region.path}" data-region-id="${escape(region.id)}"
          role="button" tabindex="${selected || (!state.selected[state.view] && index === 0) ? '0' : '-1'}"
          aria-label="${escape(selectionText(region))}" aria-pressed="${selected}">
          <title>${escape(selectionText(region))}</title>
        </path>
        ${region.small ? `<circle class="${className} map-marker" cx="${region.center[0]}" cy="${region.center[1]}" r="2" data-region-id="${escape(region.id)}" aria-hidden="true"/>` : ''}`;
    }

    function updateThumb() {
      if (destroyed) return;
      const tabs = root.querySelector('.travel-tabs');
      const active = tabs?.querySelector('[aria-selected="true"]');
      if (active) {
        tabs.style.setProperty('--tab-x', `${active.offsetLeft - 3}px`);
        tabs.style.setProperty('--tab-width', `${active.offsetWidth}px`);
      }
    }

    function updateToolbar() {
      root.querySelectorAll('[data-travel-view]').forEach((button) => {
        const active = button.dataset.travelView === state.view;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      const total = visited[state.view].size;
      const unit = state.view === 'china' ? ui.provinceUnit : ui.countryUnit;
      const count = root.querySelector('.travel-count');
      count.innerHTML = `<span aria-hidden="true">${escape(ui.visited)} <strong>${total}</strong> ${escape(unit)}</span><span class="visually-hidden">${escape(ui.visited)} ${total} ${escape(unit)}</span>`;
      updateThumb();
    }

    function startCounter() {
      counterObserver?.disconnect();
      cancelAnimationFrame(countFrame);
      const number = root.querySelector('.travel-count strong');
      const total = visited[state.view].size;
      if (!number || !total || motion.matches) return;
      function animate() {
        if (destroyed || !number.isConnected) return;
        const start = performance.now();
        number.textContent = '0';
        function frame(time) {
          if (destroyed || !number.isConnected) return;
          const progress = Math.min(1, (time - start) / 700);
          number.textContent = String(Math.round(total * (1 - (1 - progress) ** 3)));
          if (progress < 1) countFrame = requestAnimationFrame(frame);
        }
        countFrame = requestAnimationFrame(frame);
      }
      if ('IntersectionObserver' in window) {
        counterObserver = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            counterObserver.disconnect();
            animate();
          }
        }, { threshold: 0.1 });
        counterObserver.observe(root.querySelector('.travel-panel'));
      } else {
        animate();
      }
    }

    function renderPanel(entering = false) {
      if (destroyed) return;
      hideTooltip();
      const map = maps[state.view];
      const regions = [...map.regions].sort((a, b) => regionName(a).localeCompare(regionName(b), language === 'zh' ? 'zh-CN' : 'en'));
      const selectedRegion = regions.find((region) => region.id === state.selected[state.view]);
      const [x, y, width, height] = map.viewBox;
      const panel = root.querySelector('.travel-panel');
      panel.inert = false;
      panel.setAttribute('aria-labelledby', `travel-tab-${state.view}`);
      panel.classList.remove('is-switching');
      panel.classList.toggle('is-entering', entering && !motion.matches);
      panel.innerHTML = `
        <div class="map-legend">
          <span><i class="legend-dot visited-dot" aria-hidden="true"></i>${escape(ui.visited)}</span>
          <span><i class="legend-dot unvisited-dot" aria-hidden="true"></i>${escape(ui.unvisited)}</span>
        </div>
        <svg class="travel-map-svg" viewBox="${x} ${y} ${width} ${height}" width="${width}" height="${height}"
          role="group" aria-label="${escape(state.view === 'china' ? ui.chinaMap : ui.worldMap)}" aria-describedby="travel-map-hint">
          ${regions.map(renderRegion).join('')}
          ${map.decoration ? `<path class="map-decoration" d="${map.decoration}" aria-hidden="true"/>` : ''}
        </svg>
        <div class="map-bottom-controls" data-avoid-fab>
          <label class="region-picker">
            <span class="visually-hidden">${escape(state.view === 'china' ? ui.selectChina : ui.selectWorld)}</span>
            <select data-travel-select aria-label="${escape(state.view === 'china' ? ui.selectChina : ui.selectWorld)}">
              <option value="">${escape(state.view === 'china' ? ui.selectChina : ui.selectWorld)}</option>
              ${regions.map((region) => `<option value="${escape(region.id)}"${selectedRegion?.id === region.id ? ' selected' : ''}>${escape(regionName(region))}</option>`).join('')}
            </select>
          </label>
          <div class="map-zoom-controls" role="group" aria-label="${language === 'zh' ? '地图缩放' : 'Map zoom'}">
            <button type="button" data-travel-zoom="out" aria-label="${escape(ui.zoomOut)}" title="${escape(ui.zoomOut)}" disabled>−</button>
            <button type="button" data-travel-zoom="reset" aria-label="${escape(ui.reset)}" title="${escape(ui.reset)}" disabled>↺</button>
            <button type="button" data-travel-zoom="in" aria-label="${escape(ui.zoomIn)}" title="${escape(ui.zoomIn)}">+</button>
          </div>
        </div>
        <p class="map-selection" role="status" aria-live="polite">${selectionMarkup(selectedRegion)}</p>
        <div class="map-caption">
          <p id="travel-map-hint">${escape(ui.mapHint)}</p>
          <a href="${escape(map.source)}" target="_blank" rel="noopener noreferrer">${escape(ui.source)} · ${escape(map.credit)}</a>
        </div>`;
      // Force the initial entering state to be painted before clearing it.
      cancelAnimationFrame(enterFrame);
      if (entering && !motion.matches) {
        enterFrame = requestAnimationFrame(() => {
          enterFrame = requestAnimationFrame(() => panel.classList.remove('is-entering'));
        });
      }
      updateToolbar();
      startCounter();
      updateViewport();
      root.dispatchEvent(new CustomEvent('travel:render', { bubbles: true }));
    }

    function viewportTarget() {
      const [baseX, baseY, width, height] = maps[state.view].viewBox;
      const viewWidth = width / zoom;
      const viewHeight = height / zoom;
      pan.x = Math.max(-(width - viewWidth) / 2, Math.min((width - viewWidth) / 2, pan.x));
      pan.y = Math.max(-(height - viewHeight) / 2, Math.min((height - viewHeight) / 2, pan.y));
      return [baseX + (width - viewWidth) / 2 + pan.x, baseY + (height - viewHeight) / 2 + pan.y, viewWidth, viewHeight];
    }

    function updateViewport(animate = false) {
      const svg = root.querySelector('.travel-map-svg');
      if (!svg || destroyed) return;
      const target = viewportTarget();
      cancelAnimationFrame(viewportFrame);
      svg.classList.toggle('can-pan', zoom > 1);
      svg.dataset.zoom = String(zoom);
      root.querySelector('[data-travel-zoom="out"]').disabled = zoom <= 1;
      root.querySelector('[data-travel-zoom="reset"]').disabled = zoom <= 1;
      root.querySelector('[data-travel-zoom="in"]').disabled = zoom >= 5;
      if (!animate || motion.matches) {
        svg.setAttribute('viewBox', target.join(' '));
        return;
      }
      const from = svg.getAttribute('viewBox').split(/\s+/).map(Number);
      const started = performance.now();
      function frame(time) {
        if (destroyed || !svg.isConnected) return;
        const progress = Math.min(1, (time - started) / 240);
        const eased = 1 - (1 - progress) ** 3;
        svg.setAttribute('viewBox', target.map((value, index) => from[index] + (value - from[index]) * eased).join(' '));
        if (progress < 1) viewportFrame = requestAnimationFrame(frame);
      }
      viewportFrame = requestAnimationFrame(frame);
    }

    function selectRegion(identifier, focus = false) {
      const region = maps[state.view].regions.find((item) => item.id === identifier);
      state.selected[state.view] = region?.id || '';
      root.querySelectorAll('[data-region-id]').forEach((element) => {
        const active = element.dataset.regionId === region?.id;
        element.classList.toggle('is-selected', active);
        if (element.tagName.toLowerCase() === 'path') {
          element.setAttribute('aria-pressed', String(active));
          element.setAttribute('tabindex', active ? '0' : '-1');
        }
      });
      root.querySelector('[data-travel-select]').value = region?.id || '';
      root.querySelector('.map-selection').innerHTML = selectionMarkup(region);
      if (region && zoom > 1) {
        const [x, y, width, height] = maps[state.view].viewBox;
        pan = { x: region.center[0] - x - width / 2, y: region.center[1] - y - height / 2 };
        updateViewport(true);
      }
      if (region && focus) root.querySelector('path[data-region-id="' + region.id + '"]')?.focus({ preventScroll: true });
      if (!region) root.querySelector('path[data-region-id]')?.setAttribute('tabindex', '0');
    }

    function switchView(view) {
      if (!['china', 'world'].includes(view) || view === state.view) return;
      clearTimeout(switchTimer);
      cancelAnimationFrame(viewportFrame);
      cancelAnimationFrame(enterFrame);
      cancelAnimationFrame(countFrame);
      counterObserver?.disconnect();
      hideTooltip();
      state.view = view;
      zoom = 1;
      pan = { x: 0, y: 0 };
      drag = pinch = null;
      suppressClick = false;
      updateToolbar();
      const panel = root.querySelector('.travel-panel');
      if (motion.matches) {
        renderPanel();
      } else {
        panel.inert = true;
        panel.classList.remove('is-entering');
        panel.classList.add('is-switching');
        switchTimer = setTimeout(() => renderPanel(true), 200);
      }
    }

    function mapPoint(clientX, clientY) {
      const svg = root.querySelector('.travel-map-svg');
      const matrix = svg?.getScreenCTM();
      if (!matrix) return null;
      const point = svg.createSVGPoint();
      point.x = clientX;
      point.y = clientY;
      return point.matrixTransform(matrix.inverse());
    }

    function setZoom(value, clientX, clientY) {
      const next = Math.max(1, Math.min(5, value));
      const svg = root.querySelector('.travel-map-svg');
      const point = Number.isFinite(clientX) ? mapPoint(clientX, clientY) : null;
      if (point) {
        const box = svg.getAttribute('viewBox').split(/\s+/).map(Number);
        const [x, y, width, height] = maps[state.view].viewBox;
        const rx = (point.x - box[0]) / box[2];
        const ry = (point.y - box[1]) / box[3];
        pan = {
          x: point.x - rx * width / next - x - (width - width / next) / 2,
          y: point.y - ry * height / next - y - (height - height / next) / 2
        };
      }
      zoom = next;
      updateViewport(true);
    }

    function moveDrag(clientX, clientY) {
      const dx = clientX - drag.x;
      const dy = clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      const point = mapPoint(clientX, clientY);
      if (!point) return;
      pan = { x: drag.pan.x - (point.x - drag.point.x), y: drag.pan.y - (point.y - drag.point.y) };
      updateViewport();
      // The inverse transform changes as the viewBox moves; reset the drag origin.
      drag.pan = { ...pan };
      drag.point = mapPoint(clientX, clientY);
    }

    function beginDrag(clientX, clientY, target) {
      const point = mapPoint(clientX, clientY);
      if (!point) return;
      cancelAnimationFrame(viewportFrame);
      // Settle any easing before beginning a direct manipulation.
      updateViewport();
      drag = { x: clientX, y: clientY, point: mapPoint(clientX, clientY), pan: { ...pan }, moved: false, targetId: target.closest('[data-region-id]')?.dataset.regionId };
      suppressClick = false;
      hideTooltip();
    }

    root.innerHTML = `
      <div class="travel-toolbar">
        <div class="travel-tabs" role="tablist" aria-label="${language === 'zh' ? '旅行地图范围' : 'Travel map view'}">
          <span class="travel-tab-thumb" aria-hidden="true"></span>
          ${['china', 'world'].map((view) => `<button type="button" role="tab" id="travel-tab-${view}" data-travel-view="${view}" aria-selected="${state.view === view}" aria-controls="travel-panel" tabindex="${state.view === view ? '0' : '-1'}">${escape(ui[view])}</button>`).join('')}
        </div>
        <p class="travel-count"></p>
      </div>
      <div class="travel-panel" role="tabpanel" id="travel-panel" aria-labelledby="travel-tab-${state.view}"></div>`;

    on(root, 'click', (event) => {
      const tab = event.target.closest('[data-travel-view]');
      if (tab) {
        switchView(tab.dataset.travelView);
        tab.focus({ preventScroll: true });
        return;
      }
      const control = event.target.closest('[data-travel-zoom]');
      if (control) {
        suppressClick = false;
        const action = control.dataset.travelZoom;
        if (action === 'reset') {
          pan = { x: 0, y: 0 };
          setZoom(1);
        } else {
          setZoom(zoom * (action === 'in' ? 1.5 : 1 / 1.5));
          if (action === 'in' && state.selected[state.view]) selectRegion(state.selected[state.view]);
        }
        return;
      }
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      const region = event.target.closest('[data-region-id]');
      if (region) selectRegion(region.dataset.regionId);
    });
    on(root, 'change', (event) => {
      if (event.target.matches('[data-travel-select]')) selectRegion(event.target.value);
    });
    on(root, 'keydown', (event) => {
      const tab = event.target.closest('[data-travel-view]');
      const adjacent = state.view === 'china' ? 'world' : 'china';
      const view = { ArrowLeft: adjacent, ArrowRight: adjacent, Home: 'china', End: 'world' }[event.key];
      if (tab && view) {
        event.preventDefault();
        switchView(view);
        root.querySelector(`[data-travel-view="${view}"]`).focus({ preventScroll: true });
      }
      const region = event.target.closest('path[data-region-id]');
      if (!region) return;
      if (['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        selectRegion(region.dataset.regionId);
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const regions = [...root.querySelectorAll('path[data-region-id]')];
        const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
        const next = regions[(regions.indexOf(region) + direction + regions.length) % regions.length];
        selectRegion(next.dataset.regionId, true);
      } else if (event.key === 'Escape') {
        hideTooltip();
      }
    });
    on(root, 'pointerover', (event) => {
      if (event.pointerType === 'touch' || drag || pinch) return;
      const region = event.target.closest('[data-region-id]');
      if (region) showTooltip(region, event.clientX, event.clientY);
    }, { passive: true });
    on(root, 'pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      if (drag) {
        moveDrag(event.clientX, event.clientY);
        return;
      }
      const region = event.target.closest('[data-region-id]');
      if (region) showTooltip(region, event.clientX, event.clientY);
      else hideTooltip();
    }, { passive: true });
    on(root, 'pointerleave', () => { if (!drag) hideTooltip(); }, { passive: true });
    on(root, 'focusin', (event) => {
      const region = event.target.closest('path[data-region-id]');
      if (!region) return;
      const bounds = region.getBoundingClientRect();
      showTooltip(region, bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
    });
    on(root, 'focusout', hideTooltip);
    on(root, 'pointerdown', (event) => {
      const svg = event.target.closest('.travel-map-svg');
      if (event.pointerType === 'touch' || !svg || zoom <= 1 || event.button !== 0) return;
      beginDrag(event.clientX, event.clientY, event.target);
      svg.setPointerCapture(event.pointerId);
    });
    on(root, 'pointerup', (event) => {
      if (event.pointerType === 'touch') return;
      if (drag) {
        if (drag.moved) suppressNextClick();
        else suppressClick = false;
        if (!drag.moved && drag.targetId) selectRegion(drag.targetId);
      }
      drag = null;
    });
    on(root, 'pointercancel', () => { drag = null; });
    on(root, 'wheel', (event) => {
      if (!event.target.closest('.travel-map-svg') || !(event.ctrlKey || event.metaKey || zoom > 1)) return;
      event.preventDefault();
      hideTooltip();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      setZoom(zoom * Math.exp(-pixels * 0.002), event.clientX, event.clientY);
    }, { passive: false });
    on(root, 'touchstart', (event) => {
      if (!event.target.closest('.travel-map-svg')) return;
      if (event.touches.length >= 2) {
        event.preventDefault();
        const [a, b] = event.touches;
        pinch = { distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), zoom };
        drag = null;
        suppressNextClick();
        hideTooltip();
      } else if (zoom > 1) {
        event.preventDefault();
        const touch = event.touches[0];
        beginDrag(touch.clientX, touch.clientY, event.target);
      }
    }, { passive: false });
    on(root, 'touchmove', (event) => {
      if (pinch && event.touches.length >= 2) {
        event.preventDefault();
        const [a, b] = event.touches;
        const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        setZoom(pinch.zoom * distance / Math.max(1, pinch.distance), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      } else if (drag && event.touches.length === 1) {
        event.preventDefault();
        moveDrag(event.touches[0].clientX, event.touches[0].clientY);
      }
    }, { passive: false });
    on(root, 'touchend', (event) => {
      if (pinch && event.touches.length < 2) {
        pinch = null;
        suppressNextClick();
      }
      if (drag) {
        if (drag.moved) suppressNextClick();
        else suppressClick = false;
        if (!drag.moved && drag.targetId) selectRegion(drag.targetId);
        drag = null;
      }
    }, { passive: true });
    on(root, 'touchcancel', () => { drag = pinch = null; suppressNextClick(); }, { passive: true });
    on(window, 'scroll', hideTooltip, { passive: true });
    on(window, 'resize', () => { hideTooltip(); updateThumb(); }, { passive: true });
    on(motion, 'change', () => {
      if (!motion.matches) return;
      clearTimeout(switchTimer);
      cancelAnimationFrame(enterFrame);
      renderPanel();
      updateViewport();
    });
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(updateThumb) : null;
    resizeObserver?.observe(root.querySelector('.travel-tabs'));
    document.fonts?.ready.then(updateThumb);
    renderPanel();

    return function destroy() {
      destroyed = true;
      controller.abort();
      clearTimeout(switchTimer);
      clearTimeout(suppressTimer);
      cancelAnimationFrame(viewportFrame);
      cancelAnimationFrame(countFrame);
      cancelAnimationFrame(enterFrame);
      counterObserver?.disconnect();
      resizeObserver?.disconnect();
      tooltip.remove();
    };
  }

  window.HomepageTravel = { mount };
})();
