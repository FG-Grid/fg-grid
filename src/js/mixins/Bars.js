(() => {
  const {
    BAR,
    BARS_EDGE,
    BARS_LEFT,
    BARS_MIDDLE,
    BARS_RIGHT,
    BARS_SHELL,
    BARS_TOP,
    BAR_BUTTON,
    BAR_CUSTOM_ICON,
    BAR_GROUP_HOST,
    BAR_INPUT,
    BAR_ITEM,
    BAR_LABEL,
    BAR_SEARCH_STATUS,
    DUAL_DOCKS,
    SIDE_GRID_HOST,
    SIDE_TAB_LABEL
  } = Fancy.cls;

  const {
    div,
    input,
    span
  } = Fancy;

  const positions = ['top'];
  const shortcuts = {
    tbar: 'top'
  };
  const availableTools = ['columns', 'filters', 'groups', 'sorters'];
  const glyphs = {
    plus: 'M12 5v14M5 12h14',
    refresh: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 6 6'
  };
  const createBarIcon = name => {
    const spanEl = span(BAR_CUSTOM_ICON);
    spanEl.setAttribute('aria-hidden', 'true');
    if(Object.hasOwn(Fancy.svg, name)) spanEl.innerHTML = Fancy.svg[name];
    else if(glyphs[name]){
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', glyphs[name]);
      svg.append(path);
      spanEl.append(svg);
    } else spanEl.textContent = name;
    return spanEl;
  };
  const clampHeight = (n, fallback) => Number.isFinite(Number(n)) ? Math.max(28, Math.min(480, Number(n))) : fallback;
  const createElement = (tag, cls, text) => {
    const el = Fancy.newElement(tag, cls || []);

    if(text !== undefined) el.textContent = text;

    return el;
  };
  const createButton = text => {
    const el = createElement('button', BAR_BUTTON, text);
    el.type = 'button';
    return el;
  };
  const getBarItemType = item => typeof item === 'string' ? ({
    '|': 'separator',
    'side': 'spacer'
  } [item] || item) : item?.type || 'button';
  Fancy.normalizeSideBars = sideBar => {
    const result = [];
    const values = Array.isArray(sideBar) ? sideBar : [sideBar];
    for(const value of values){
      if(!value) continue;
      const config = value === true ? {} : value;
      if(typeof config !== 'object') continue;
      const position = ['left', 'right'].includes(config.position) ? config.position : 'right';
      if(result.some(entry => entry.position === position)) continue;
      result.push({
        ...config,
        position
      });
    }
    return result;
  };
  Fancy.normalizeBars = config => {
    if(config.lbar || config.rbar) throw new Error('FG-Grid: use sideBar for left and right panels (lbar/rbar removed)');
    const result = [];
    const ids = new Set();
    const add = (value, position, id) => {
      if(!value) return;
      const barConfig = Array.isArray(value) ? {
        items: value
      } : value;
      const barId = String(barConfig.id || id);
      if(ids.has(barId)) throw new Error('FG-Grid: duplicate bar id ' + barId);
      if(!positions.includes(position)) throw new Error('FG-Grid: invalid bar position ' + position);
      if(!Array.isArray(barConfig.items)) return;
      ids.add(barId);
      result.push({
        ...barConfig,
        id: barId,
        position,
        items: [...barConfig.items]
      });
    };
    for(const [id, position] of Object.entries(shortcuts)) add(config[id], position, id);
    if(Array.isArray(config.bars)) config.bars.forEach((value, i) => {
      if(value) add(value, value.position || 'top', 'bar-' + i);
    });
    return result;
  };
  Fancy.hasRowGroupBarItem = config => Fancy.normalizeBars(config).some(bar => bar.items.some(item => getBarItemType(item) === 'rowGroupBar'));
  Fancy.hasGroupTools = config => Fancy.normalizeSideBars(config.sideBar).some(s => (s.panels || availableTools).includes('groups')) ||
    Fancy.normalizeBars(config).some(bar => bar.items.some(item => ['groups', 'rowGroupBar'].includes(getBarItemType(item))));

  class BarItem {
    constructor(bar, config, index){
      const me = this;

      me.bar = bar;
      me.config = typeof config === 'string' ? {
        type: getBarItemType(config)
      } : {
        ...config
      };
      me.type = getBarItemType(config);
      me.id = String(me.config.id ?? (availableTools.includes(me.type) ? me.type : 'item-' + index));
      me.el = div([BAR_ITEM, BAR_ITEM + '-' + me.type]);
      me.el.dataset.itemId = me.id;
      if(me.config.hidden) me.hide();
    }
    hide(){
      const me = this;

      if(me.bar.toolHost?.sideBarActive === me.type) me.bar.toolHost.closeSideBar();
      me.el.hidden = true;
      return me;
    }
    show(){
      const me = this;

      me.el.hidden = false;
      return me;
    }
    disable(){
      const me = this;

      if(me.bar.toolHost?.sideBarActive === me.type) me.bar.toolHost.closeSideBar();
      me.disabled = true;
      if(me.control) me.control.disabled = true;
      if(me.findButton) me.findButton.disabled = true;
      return me;
    }
    enable(){
      const me = this;

      me.disabled = false;
      if(me.control) me.control.disabled = false;
      if(me.findButton) me.findButton.disabled = false;
      return me;
    }
    setText(text){
      const me = this;

      me.config.text = String(text);
      if(me.textEl) me.textEl.textContent = me.config.text;
      return me;
    }
    getValue(){
      return this.control?.value;
    }
    setValue(value){
      const me = this;

      if(me.control && 'value' in me.control) me.control.value = value;
      return me;
    }
  }

  class Bar {
    constructor(grid, config, mount){
      const me = this;

      me.grid = grid;
      me.id = config.id;
      me.position = config.position;
      me.config = config;
      me.definitions = config.items.filter(Boolean).map(value => me.normalizeItem(value));
      me.el = div([BAR, BAR + '-' + me.position]);
      me.el.dataset.barId = me.id;
      me.el.setAttribute('role', 'toolbar');
      me.el.setAttribute('aria-label', config.label || me.id);
      if(config.height) me.el.style.setProperty('--fg-bar-height', clampHeight(config.height, 36) + 'px');
      me.el.addEventListener('keydown', e => e.stopPropagation());
      me.mount = mount;
      mount.append(me.el);
      me.render();
    }
    normalizeItem(value){
      const me = this;

      const config = typeof value === 'string' ? {
        type: getBarItemType(value)
      } : {
        ...value
      };
      const type = getBarItemType(config);
      if(config.id === undefined) config.id = availableTools.includes(type) ? type : 'item-' + (me.nextId = (me.nextId || 0) + 1);
      return config;
    }
    render(){
      const me = this;

      const grid = me.grid;
      me.toolHost?.destroy();
      me.toolHost = null;
      me.el.replaceChildren();
      me.items = new Map();
      const toolTypes = [...new Set(me.definitions.map(getBarItemType).filter(type => availableTools.includes(type)))];
      if(toolTypes.length) me.toolHost = new Fancy.ToolPanelHost(grid, {
        position: 'top',
        panels: toolTypes,
        width: me.config.panelWidth || 286
      }, grid.sideBarEl, me);
      for(const [index, definition] of me.definitions.entries()){
        if(!definition) continue;
        const item = new BarItem(me, definition, index);
        const config = item.config;
        const type = item.type;
        if(me.items.has(item.id)) throw new Error('FG-Grid: duplicate bar item ' + item.id);
        me.items.set(item.id, item);
        if(availableTools.includes(type)){
          const controlEl = me.toolHost?.sideBarButtons?.get(type);
          if(!controlEl){
            item.el.hidden = true;
          } else {
            if(controlEl.parentElement?.classList.contains(BAR_ITEM)) throw new Error('FG-Grid: duplicate tool in bar ' + type);
            item.control = controlEl;
            item.el.append(controlEl);
            if(config.text){
              item.textEl = controlEl.querySelector(`.${SIDE_TAB_LABEL}`);
              item.textEl.textContent = config.text;
              controlEl.title = config.text;
            }
          }
        } else if(type === 'separator' || type === 'spacer'){
          item.el.setAttribute('aria-hidden', 'true');
        } else if(type === 'rowCount' || type === 'selectionCount' || type === 'text'){
          item.textEl = createElement('span', BAR_LABEL, config.text || '');
          item.el.append(item.textEl);
        } else if(type === 'rowGroupBar'){
          item.el.classList.add(BAR_GROUP_HOST);
          // The original RowGroupBar is mounted only once, after grid.render().
        } else if(type === 'search'){
          const inputEl = input(BAR_INPUT);
          inputEl.type = 'search';
          inputEl.placeholder = config.placeholder || grid.lang.find;
          inputEl.setAttribute('aria-label', config.placeholder || grid.lang.findInVisibleRows);
          const findButtonEl = createButton(grid.lang.next);
          item.findButton = findButtonEl;
          findButtonEl.title = grid.lang.findNext;
          const statusEl = span(BAR_SEARCH_STATUS);
          statusEl.setAttribute('role', 'status');
          item.control = inputEl;
          item.el.append(inputEl, findButtonEl, statusEl);
          const run = () => me.findNext(item, statusEl);
          findButtonEl.addEventListener('click', run);
          inputEl.addEventListener('keydown', e => {
            if(e.key === 'Enter'){
              e.preventDefault();
              run();
            }
          });
          inputEl.addEventListener('input', () => {
            item.lastQuery = null;
            statusEl.textContent = '';
          });
        } else if(type === 'input' || type === 'select'){
          const controlEl = createElement(type === 'select' ? 'select' : 'input', BAR_INPUT);
          if(type === 'input'){
            controlEl.type = config.inputType || 'text';
            controlEl.placeholder = config.placeholder || '';
          } else(config.options || []).forEach(option => {
            const optionConfig = typeof option === 'object' ? option : {
              value: option,
              text: option
            };
            const el = createElement('option', '', optionConfig.text ?? optionConfig.label ?? optionConfig.value);
            el.value = String(optionConfig.value);
            controlEl.append(el);
          });
          controlEl.setAttribute('aria-label', config.label || config.placeholder || item.id);
          if(config.value !== undefined) controlEl.value = config.value;
          controlEl.addEventListener('change', event => config.onChange?.({
            grid,
            bar: me,
            item,
            event,
            value: controlEl.value
          }));
          item.control = controlEl;
          item.el.append(controlEl);
        } else if(type === 'component'){
          const element = config.render?.({
            grid,
            bar: me,
            item
          });
          if(element?.nodeType === 1) item.el.append(element);
        } else {
          const controlEl = createButton('');
          if(config.icon) controlEl.append(createBarIcon(config.icon));
          const labelEl = createElement('span', '', config.text || (config.icon ? '' : type === 'button' ? grid.lang.button : type === 'toggle' ? grid.lang.toggle : type));
          if(config.text || !config.icon) controlEl.append(labelEl);
          item.textEl = labelEl;
          if(config.tooltip || config.text){
            controlEl.title = config.tooltip || config.text;
            controlEl.setAttribute('aria-label', config.tooltip || config.text);
          }
          controlEl.addEventListener('click', event => config.handler?.({
            grid,
            bar: me,
            item,
            event
          }));
          if(type === 'toggle'){
            controlEl.setAttribute('aria-pressed', String(!!config.pressed));
            controlEl.addEventListener('click', event => {
              const pressed = controlEl.getAttribute('aria-pressed') !== 'true';
              controlEl.setAttribute('aria-pressed', String(pressed));
              config.onChange?.({
                grid,
                bar: me,
                item,
                event,
                value: pressed
              });
            });
          }
          item.control = controlEl;
          item.el.append(controlEl);
        }
        if(config.disabled) item.disable();
        me.el.append(item.el);
      }
      me.refresh();
      if(grid.gridEl){
        grid.mountRowGroupBar();
        grid.syncToolPanelTabs();
      }
    }
    findNext(item, statusEl){
      const me = this;
      const grid = me.grid;
      const store = grid.store;
      const query = item.control.value.trim().toLowerCase();

      if(!query){
        statusEl.textContent = '';
        return;
      }
      const count = store.getDisplayedDataTotal();
      const start = item.lastQuery === query ? (item.lastIndex + 1) % Math.max(count, 1) : 0;
      const columns = grid.columns.filter(currentColumn => !currentColumn.hidden && currentColumn.index !== undefined && !currentColumn.$isRowGroupColumn && currentColumn.type !== 'order');
      for(let offset = 0; offset < count; offset++){
        const index = (start + offset) % count;
        const rowItem = store.getItemByRowIndex(index);
        if(!rowItem || rowItem.$isGroupRow) continue;
        const match = columns.some(currentColumn => String(currentColumn.getter ? currentColumn.getter({
          item: rowItem,
          column: currentColumn
        }) : rowItem[currentColumn.index] ?? '').toLowerCase().includes(query));
        if(!match) continue;
        const scroller = grid.scroller;
        scroller.calcMaxScrollTop();
        const top = Math.max(0, Math.min(index * grid.rowHeight, scroller.maxScrollTop));
        scroller.scrollTop = top;
        scroller.updateScrollTop();
        scroller.syncBodyScroll();
        grid.renderVisibleRows();
        grid.removeNotNeededRows();
        item.lastQuery = query;
        item.lastIndex = index;
        statusEl.textContent = grid.getLangText('rowNumber', { number: index + 1 });
        return;
      }
      statusEl.textContent = grid.lang.noMatches;
    }
    refresh(){
      const me = this;

      if(!me.grid.store) return;
      const store = me.grid.store;
      const count = store.getDataTotal();
      const displayed = store.getDisplayedDataTotal();
      me.items?.forEach(item => {
        if(item.type === 'rowCount'){
          item.textEl.textContent = me.grid.getLangText('rowCount', {
            count: displayed === count ? count.toLocaleString() : displayed.toLocaleString() + ' / ' + count.toLocaleString()
          });
        } else if(item.type === 'selectionCount'){
          const selected = store.isColumnar ? store.getSelectedCount() : store.rowGroups.length ? me.grid.getSelection().length : store.getSelectedCount();
          item.textEl.textContent = me.grid.getLangText('selectionCount', { count: selected.toLocaleString() });
        }
      });
      me.toolHost?.updateSideBarBadges();
    }
    getItem(id){
      return this.items.get(id);
    }
    add(config){
      const me = this;

      const next = me.normalizeItem(config);
      if(me.items.has(String(next.id)) || (availableTools.includes(getBarItemType(next)) && [...me.items.values()].some(item => item.type === getBarItemType(next)))) return me;
      me.definitions.push(next);
      me.render();
      return me;
    }
    remove(id){
      const me = this;

      const item = me.items.get(id);
      if(!item) return false;
      me.definitions = me.definitions.filter(definition => String(definition.id) !== String(id));
      me.render();
      return true;
    }
    hide(){
      const me = this;

      me.toolHost?.closeSideBar();
      me.el.hidden = true;
    }
    show(){
      this.el.hidden = false;
    }
    destroy(){
      const me = this;

      me.toolHost?.destroy();
      me.el.remove();
    }
  }
  /**
   * @mixin GridMixinBars
   */
  const GridMixinBars = {
    initBarsLayout(){
      const me = this;

      const bars = Fancy.normalizeBars(me);
      const sideBars = Fancy.normalizeSideBars(me.sideBar);
      me.barInstances = new Map();
      if(!bars.length && !sideBars.length) return;
      const shell = div([BARS_SHELL, 'fg-theme-' + me.theme]);
      const top = div([BARS_EDGE, BARS_TOP]);
      const middle = div(BARS_MIDDLE);
      const left = div([BARS_EDGE, BARS_LEFT]);
      const right = div([BARS_EDGE, BARS_RIGHT]);
      const host = div(SIDE_GRID_HOST);
      me.sideBarHostEl = host;
      me.sideBarEl = shell;
      me.barLayout = {
        top,
        left,
        right
      };
      if(sideBars.some(s => s.position === 'left') && sideBars.some(s => s.position === 'right')) shell.classList.add(DUAL_DOCKS);
      middle.append(left, host, right);
      shell.append(top, middle);
      me.containerEl.append(shell);
      if(sideBars.length){
        shell.style.setProperty('--fg-docks-min-width', sideBars.length * 35 + 'px');
        me.updateBarsLayout();
      }
      for(const config of bars) me.barInstances.set(config.id, new Bar(me, config, me.barLayout[config.position]));
    },
    updateBarsLayout(){
      const me = this;

      if(!me.sideBarHostEl || !me.sideBar) return;
      const pinnedWidth = me.columns.reduce((width, column) => {
        return width + (!column.hidden && column.pinned ? column.width : 0);
      }, 0);
      // Leave space for the pinned regions, scrollbar and a usable center.
      const minWidth = pinnedWidth ? Math.max(70, pinnedWidth + (me.scroller?.scrollBarWidth || 17) + 52) : 70;
      me.sideBarEl.style.setProperty('--fg-grid-min-width', Math.ceil(minWidth) + 'px');
    },
    mountRowGroupBar(){
      const me = this;

      if(!me.rowGroupBarEl) return;
      const bar = [...(me.barInstances?.values() || [])].find(bar => [...bar.items.values()].some(item => item.type === 'rowGroupBar'));
      const item = bar && [...bar.items.values()].find(item => item.type === 'rowGroupBar');
      if(item){
        if(me.rowGroupBarEl.parentElement !== item.el) item.el.append(me.rowGroupBarEl);
      } else if(me.rowGroupBarEl.parentElement !== me.gridEl) me.gridEl.prepend(me.rowGroupBarEl);
    },
    getBar(id){
      return this.barInstances?.get(id);
    },
    getBarItem(barId, itemId){
      const me = this;

      if(itemId !== undefined) return me.getBar(barId)?.getItem(itemId);
      return [...(me.barInstances?.values() || [])].map(bar => bar.getItem(barId)).find(Boolean);
    },
    showBar(id){
      this.getBar(id)?.show();
    },
    hideBar(id){
      this.getBar(id)?.hide();
    },
    openToolPanel(panel, barId = 'tbar'){
      this.getBar(barId)?.toolHost?.openSideBar(panel);
    },
    closeToolPanel(barId){
      const me = this;

      if(barId) me.getBar(barId)?.toolHost?.closeSideBar();
      else me.barInstances?.forEach(bar => bar.toolHost?.closeSideBar());
    },
    getOpenToolPanel(barId = 'tbar'){
      return this.getBar(barId)?.toolHost?.getOpenSideBarPanel() || null;
    },
    refreshBars(){
      this.barInstances?.forEach(bar => bar.refresh());
    },
    destroyBars(){
      const me = this;

      me.barInstances?.forEach(bar => bar.destroy());
      me.barInstances?.clear();
    }
  };

  Object.assign(Grid.prototype, GridMixinBars);
})();
