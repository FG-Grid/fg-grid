(() => {
  const {
    DOCK_SIDE,
    LEGACY_TOP,
    SIDE_ACTIVE,
    SIDE_BUTTON,
    SIDE_CLOSED,
    SIDE_COLUMN,
    SIDE_COLUMN_LABEL,
    SIDE_CONTENT,
    SIDE_DOCK,
    SIDE_DRAGGABLE,
    SIDE_DROP_TARGET,
    SIDE_EMPTY,
    SIDE_FILTER_INDICATOR,
    SIDE_FILTER_ITEM,
    SIDE_FILTER_ITEM_HEADING,
    SIDE_FILTER_LIST,
    SIDE_FILTER_POPUP,
    SIDE_GROUP_ACTIONS,
    SIDE_GROUP_ADD,
    SIDE_GROUP_CHOICE,
    SIDE_GROUP_CHOICES,
    SIDE_GROUP_DRAGGING,
    SIDE_GROUP_DROP_ACTIVE,
    SIDE_GROUP_GRIP,
    SIDE_GROUP_HINT,
    SIDE_GROUP_ITEM,
    SIDE_GROUP_LABEL,
    SIDE_GROUP_LIST,
    SIDE_GROUP_NAME,
    SIDE_GROUP_OPTIONS,
    SIDE_GROUP_PICKER,
    SIDE_GROUP_STATUS,
    SIDE_HEADING,
    SIDE_LAYOUT,
    SIDE_LEFT,
    SIDE_MUTED,
    SIDE_NATIVE_FIELD,
    SIDE_NATIVE_FILTER_ICON,
    SIDE_PANEL,
    SIDE_RAIL,
    SIDE_RESIZE,
    SIDE_RESIZING,
    SIDE_SEARCH,
    SIDE_SORTER_ITEM,
    SIDE_SORTER_LIST,
    SIDE_SUMMARY,
    SIDE_TAB,
    SIDE_TAB_COUNT,
    SIDE_TAB_HAS_SETTINGS,
    SIDE_TAB_LABEL,
    SIDE_TOP,
    SIDE_TOP_ABOVE,
    TOOL_ABOVE,
    TOOL_LAYER
  } = Fancy.cls;

  const {
    div,
    input,
    newElement,
    span
  } = Fancy;

  const tabs = ['columns', 'filters', 'groups', 'sorters'];
  const icons = {
    columns: 'M3 4h18v16H3z M9 4v16 M15 4v16',
    sorters: 'M8 3v18M4 7l4-4 4 4M16 21V3M12 17l4 4 4-4',
    up: 'M6 14l6-6 6 6',
    down: 'M6 10l6 6 6-6',
    plus: 'M12 5v14M5 12h14'
  };
  const createElement = (tag, cls, text) => {
    const el = Fancy.newElement(tag, cls || []);

    if(text !== undefined) el.textContent = text;

    return el;
  };
  const createIcon = name => {
    if(['filters', 'chevron', 'groups', 'drag', 'remove', 'close'].includes(name)){
      const template = document.createElement('template');
      template.innerHTML = Fancy.svg[{
        filters: 'filter',
        chevron: 'chevronRight',
        groups: 'group',
        drag: 'groupCellDrag',
        remove: 'remove',
        close: 'close'
      } [name]];
      const svgEl = template.content.firstElementChild;
      if(name !== 'close') svgEl.classList.add(SIDE_NATIVE_FILTER_ICON);
      svgEl.setAttribute('aria-hidden', 'true');
      return svgEl;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  };
  const createButton = (label, action, glyph) => {
    const el = newElement('button', SIDE_BUTTON);
    el.type = 'button';
    if(glyph){
      el.append(createIcon(glyph));
      el.title = label;
      el.setAttribute('aria-label', label);
    } else el.textContent = label;
    el.addEventListener('click', action);
    return el;
  };
  const createSearchField = (value, placeholder, onInput) => {
    const el = input(SIDE_SEARCH);
    el.type = 'search';
    el.placeholder = placeholder;
    el.setAttribute('aria-label', placeholder);
    el.value = value;
    el.addEventListener('input', () => onInput(el.value));
    return el;
  };
  const getColumnTitle = column => String(column.title ?? column.index ?? column.id);
  /**
   * @mixin ToolPanelMixin
   */
  const ToolPanelMixin = {
    initSideBar(config, mount, bar){
      const me = this;

      me.bar = bar;
      me.id = me.grid.id + '-tools-' + (bar ? 'bar-' + bar.id : 'side-' + (config.position || 'right'));
      me.sideBarTabs = (config.panels || tabs).filter((tab, i, all) => tabs.includes(tab) && all.indexOf(tab) === i);
      if(!me.sideBarTabs.length) return;
      me.sideBarActive = me.sideBarTabs.includes(config.defaultPanel) ? config.defaultPanel : null;
      me.sideBarWidth = Math.max(190, Math.min(480, Number(config.width) || 260));
      me.sideBarPosition = ['left', 'right', 'top'].includes(config.position) ? config.position : 'right';
      me.sideBarQueries = {
        columns: '',
        filters: '',
        groups: '',
        sorters: ''
      };
      me.sideBarFilterDrafts = new Map();
      me.sideBarFilterRows = new Map();
      me.sideBarEl = div(SIDE_LAYOUT);
      me.sideBarEl.classList.add(bar ? TOOL_LAYER : me.sideBarPosition === 'top' ? LEGACY_TOP : DOCK_SIDE);
      me.sideBarEl.classList.toggle(SIDE_LEFT, me.sideBarPosition === 'left');
      me.sideBarEl.classList.toggle(SIDE_TOP, me.sideBarPosition === 'top');
      me.sideBarDockEl = newElement('aside', SIDE_DOCK);
      me.sideBarDockEl.setAttribute('aria-label', me.grid.lang.gridTools);
      me.sideBarDockEl.addEventListener('keydown', e => {
        e.stopPropagation();
        if(e.key === 'Escape') me.closeSideBar();
      });
      me.sideBarDockEl.style.setProperty('--fg-side-width', me.sideBarWidth + 'px');
      me.sideBarPanelEl = newElement('section', SIDE_PANEL);
      me.sideBarPanelEl.id = me.id + '-side-panel';
      me.sideBarRailEl = newElement('nav', SIDE_RAIL);
      me.sideBarRailEl.setAttribute('aria-label', me.grid.lang.toolPanels);
      me.sideBarButtons = new Map();
      me.sideBarBadges = new Map();
      for(const tab of me.sideBarTabs){
        const label = me.grid.lang[tab];
        const el = createButton(label, () => me.toggleSideBar(tab), tab);
        el.classList.add(SIDE_TAB);
        el.append(createElement('span', SIDE_TAB_LABEL, label));
        if(me.sideBarPosition === 'top'){
          const badge = span(SIDE_TAB_COUNT);
          badge.hidden = true;
          el.append(badge);
          me.sideBarBadges.set(tab, badge);
        }
        el.setAttribute('aria-controls', me.sideBarPanelEl.id);
        el.addEventListener('keydown', event => {
          if(event.key === 'Escape'){
            event.stopPropagation();
            me.closeSideBar();
          }
        });
        me.sideBarButtons.set(tab, el);
        me.sideBarRailEl.append(el);
      }
      me.sideBarHandleEl = div(SIDE_RESIZE);
      me.sideBarHandleEl.setAttribute('role', 'separator');
      me.sideBarHandleEl.setAttribute('aria-label', me.grid.lang.resizeToolPanel);
      me.sideBarHandleEl.setAttribute('aria-orientation', 'vertical');
      me.sideBarHandleEl.tabIndex = 0;
      me.sideBarHandleEl.addEventListener('keydown', e => {
        if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const direction = me.sideBarPosition === 'right' ? -1 : 1;
        me.setSideBarWidth(me.sideBarWidth + (e.key === 'ArrowRight' ? 16 : -16) * direction);
      });
      me.sideBarHandleEl.addEventListener('pointerdown', e => {
        if(e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = me.sideBarPanelEl.getBoundingClientRect().width;
        const direction = me.sideBarPosition === 'right' ? -1 : 1;
        const handle = me.sideBarHandleEl;
        me.sideBarDockEl.classList.add(SIDE_RESIZING);
        handle.setPointerCapture(e.pointerId);
        const move = event => me.setSideBarWidth(startWidth + (event.clientX - startX) * direction);
        handle.addEventListener('pointermove', move);
        handle.addEventListener('lostpointercapture', () => {
          handle.removeEventListener('pointermove', move);
          me.sideBarDockEl.classList.remove(SIDE_RESIZING);
        }, {
          once: true
        });
      });
      me.sideBarDockEl.append(me.sideBarHandleEl, me.sideBarPanelEl, me.sideBarRailEl);
      me.sideBarEl.append(me.sideBarDockEl);
      mount.append(me.sideBarEl);
      if(me.sideBarPosition === 'top'){
        me.sideBarHandleEl.hidden = true;
        me.sideBarOutsideHandler = event => {
          if(!me.sideBarActive || me.sideBarPanelEl.contains(event.target) || [...me.sideBarButtons.values()].some(buttonEl => buttonEl.contains(event.target))) return;
          const popup = event.target.closest?.(`.${SIDE_FILTER_POPUP}`);
          // The shared filter component renders its condition/list menus in document.body.
          if(popup && [...me.sideBarFilterRows.values()].some(entry => entry.field === popup.$filterFieldOwner)) return;
          me.closeSideBar();
        };
        document.addEventListener('pointerdown', me.sideBarOutsideHandler);
        me.sideBarTopObserver = new ResizeObserver(() => me.positionSideBarPopover());
        me.sideBarTopObserver.observe(me.sideBarEl);
        me.sideBarTopObserver.observe(me.sideBarDockEl);
        if(bar) me.sideBarTopObserver.observe(bar.el);
        me.sideBarRailScrollHandler = () => me.positionSideBarPopover();
        me.sideBarRailEl.addEventListener('scroll', me.sideBarRailScrollHandler);
        me.sideBarWindowResizeHandler = () => me.positionSideBarPopover();
        window.addEventListener('resize', me.sideBarWindowResizeHandler);
      }
      me.updateSideBarBadges();
      me.updateSideBarLayout();
      if(bar) me.sideBarRailEl.hidden = true;
    },
    updateSideBarLayout(){
      const me = this;

      if(!me.sideBarEl) return;
      const closed = !me.sideBarActive;
      me.sideBarDockEl.classList.toggle(SIDE_CLOSED, closed);
      me.sideBarPanelEl.inert = closed;
      me.sideBarPanelEl.setAttribute('aria-hidden', String(closed));
      me.sideBarHandleEl.setAttribute('aria-hidden', String(closed));
      me.sideBarHandleEl.tabIndex = closed || me.sideBarPosition === 'top' ? -1 : 0;
      me.sideBarHandleEl.setAttribute('aria-valuenow', me.sideBarWidth);
      me.sideBarHandleEl.setAttribute('aria-valuemin', '190');
      me.sideBarHandleEl.setAttribute('aria-valuemax', '480');
      me.sideBarButtons.forEach((el, tab) => {
        el.classList.toggle(SIDE_ACTIVE, tab === me.sideBarActive);
        el.setAttribute('aria-expanded', String(tab === me.sideBarActive));
      });
      me.positionSideBarPopover();
    },
    positionSideBarPopover(){
      const me = this;

      if(me.sideBarPosition !== 'top' || !me.sideBarActive || !me.sideBarEl?.isConnected) return;
      if(me.bar){
        const root = me.grid.sideBarEl.getBoundingClientRect();
        const trigger = me.sideBarButtons.get(me.sideBarActive)?.getBoundingClientRect();
        if(!trigger || root.width < 12) return;
        const width = Math.min(me.sideBarWidth, Math.max(0, root.width - 12));
        const clamp = (n, min, max) => Math.max(min, Math.min(n, Math.max(min, max)));
        const above = Math.min(trigger.top, window.innerHeight) - Math.max(root.top, 0) - 8;
        const below = Math.min(root.bottom, window.innerHeight) - trigger.bottom - 8;
        const up = below < 140 && above > below;
        const x = clamp(trigger.left - root.left, 5, root.width - width - 5);
        const y = up ? trigger.top - root.top - 4 : trigger.bottom - root.top + 4;
        const height = Math.max(100, Math.min(460, up ? above : below));
        me.sideBarDockEl.classList.toggle(TOOL_ABOVE, up);
        const style = me.sideBarDockEl.style;
        style.setProperty('--fg-side-popover-left', x + 'px');
        style.setProperty('--fg-tool-y', y + 'px');
        style.setProperty('--fg-side-popover-height', height + 'px');
        style.setProperty('--fg-tool-root-height', root.height + 'px');
        return;
      }
      const dock = me.sideBarDockEl.getBoundingClientRect();
      const layout = me.grid.sideBarEl.getBoundingClientRect();
      const trigger = me.sideBarButtons.get(me.sideBarActive)?.getBoundingClientRect();
      if(!trigger || dock.width < 12) return;
      const width = Math.min(me.sideBarWidth, Math.max(0, dock.width - 12));
      const left = Math.max(5, Math.min(trigger.left - dock.left, dock.width - width - 5));
      const viewportHeight = window.innerHeight;
      const below = Math.min(layout.bottom, viewportHeight) - dock.bottom - 10;
      const above = dock.top - 10;
      const openAbove = below < 160 && above > below && above > 160;
      const available = openAbove ? above : below;
      me.sideBarDockEl.classList.toggle(SIDE_TOP_ABOVE, openAbove);
      me.sideBarDockEl.style.setProperty('--fg-side-popover-left', left + 'px');
      me.sideBarDockEl.style.setProperty('--fg-side-popover-height', Math.max(120, Math.min(460, available)) + 'px');
    },
    updateSideBarBadges(){
      const me = this;

      if(me.sideBarPosition !== 'top' || !me.sideBarBadges?.size) return;
      const counts = {
        columns: me.getSideBarColumns().filter(column => column.hidden && !me.grid.store.rowGroups.includes(column.index)).length,
        filters: me.grid.store.filters.length,
        groups: me.grid.store.rowGroups.length,
        sorters: me.grid.store.sorters.length
      };
      me.sideBarBadges.forEach((badge, tab) => {
        const count = counts[tab] || 0;
        badge.textContent = String(count);
        badge.hidden = !count;
        me.sideBarButtons.get(tab).classList.toggle(SIDE_TAB_HAS_SETTINGS, !!count);
        const button = me.sideBarButtons.get(tab);
        const label = button.querySelector(`.${SIDE_TAB_LABEL}`).textContent;
        const key = tab === 'columns' ? 'hiddenColumnsCount' : tab === 'groups' ? 'groupLevelsCount' : 'activeToolsCount';
        button.setAttribute('aria-label', count ? me.grid.getLangText(key, {
          panel: label,
          count
        }) : label);
      });
    },
    destroySideBarTop(){
      const me = this;

      if(me.sideBarOutsideHandler) document.removeEventListener('pointerdown', me.sideBarOutsideHandler);
      if(me.sideBarWindowResizeHandler) window.removeEventListener('resize', me.sideBarWindowResizeHandler);
      if(me.sideBarRailScrollHandler) me.sideBarRailEl?.removeEventListener('scroll', me.sideBarRailScrollHandler);
      me.sideBarTopObserver?.disconnect();
    },
    setSideBarWidth(width){
      const me = this;

      if(!me.sideBarEl || !Number.isFinite(width)) return;
      me.sideBarWidth = Math.round(Math.max(190, Math.min(480, width)));
      me.sideBarDockEl.style.setProperty('--fg-side-width', me.sideBarWidth + 'px');
      me.updateSideBarLayout();
    },
    openSideBar(panel = 'columns'){
      const me = this;

      if(!me.sideBarTabs?.includes(panel)) return;
      if(me.sideBarActive === panel) return;
      if(me.bar) me.grid.closeOtherToolPanels(me);
      me.sideBarActive = panel;
      me.updateSideBarLayout();
      me.renderSideBarPanel();
    },
    closeSideBar(){
      const me = this;

      if(!me.sideBarEl || !me.sideBarActive) return;
      const previous = me.sideBarActive;
      me.closeSideBarFilterPopups();
      if(me.sideBarPanelEl.contains(document.activeElement) || document.activeElement === me.sideBarHandleEl){
        me.sideBarButtons.get(previous)?.focus();
      }
      me.sideBarActive = null;
      me.updateSideBarLayout();
    },
    toggleSideBar(panel = 'columns'){
      const me = this;

      if(me.sideBarActive === panel) me.closeSideBar();
      else me.openSideBar(panel);
    },
    getOpenSideBarPanel(){
      return this.sideBarActive || null;
    },
    getSideBarColumns(){
      return this.grid.columns.filter(column => !column.$isRowGroupColumn && column.type !== 'order' && column.sideBar !== false);
    },
    renderSideBarPanel(){
      const me = this;

      if(!me.sideBarActive) return;
      const panelEl = me.sideBarPanelEl;
      const tab = me.sideBarActive;
      panelEl.setAttribute('aria-label', me.grid.lang[tab]);
      const active = document.activeElement;
      const keepSearchFocus = active?.classList.contains(SIDE_SEARCH) && panelEl.contains(active);
      const oldScroll = panelEl.querySelector(`.${SIDE_CONTENT}`)?.scrollTop || 0;
      const headingEl = newElement('header', SIDE_HEADING);
      headingEl.append(createElement('strong', '', me.grid.lang[tab]), createButton(me.grid.lang.closePanel, () => me.closeSideBar(), 'close'));
      const contentEl = div(SIDE_CONTENT);
      const hasSearch = tab === 'columns';
      const searchFieldEl = hasSearch ? createSearchField(me.sideBarQueries[tab] || '', me.grid.lang.findColumn, value => {
        me.sideBarQueries[tab] = value;
        me.renderSideBarContent(contentEl, tab);
      }) : null;
      me.destroySideBarFilters();
      me.sideBarGroupView = null;
      me.sideBarSorterView = null;
      panelEl.replaceChildren(...(searchFieldEl ? [headingEl, searchFieldEl, contentEl] : [headingEl, contentEl]));
      me.renderSideBarContent(contentEl, tab);
      contentEl.scrollTop = oldScroll;
      if(keepSearchFocus && searchFieldEl) searchFieldEl.focus();
      me.positionSideBarPopover();
    },
    renderSideBarContent(contentEl, tab){
      const me = this;

      me.destroySideBarFilters();
      contentEl.replaceChildren();
      // These tools have their own add-column selectors.
      if(tab === 'groups') return me.renderSideBarGroups(contentEl);
      if(tab === 'sorters') return me.renderSideBarSorters(contentEl);
      if(tab === 'filters') return me.renderSideBarFilters(contentEl);
      const columns = me.getSideBarColumns();
      const query = (me.sideBarQueries[tab] || '').trim().toLowerCase();
      const matches = columns.filter(column => [getColumnTitle(column), ...(column.$headerPath || []).map(group => group.title)].join(' ').toLowerCase().includes(query));
      if(tab === 'columns') me.renderSideBarColumns(contentEl, matches, columns);
    },
    renderSideBarColumns(contentEl, columns, all){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      summaryEl.append(createElement('span', '', me.grid.getLangText('visibleColumns', {
        visible: all.filter(column => !column.hidden).length,
        total: all.length
      })));
      const showButtonEl = createButton(me.sideBarQueries.columns ? me.grid.lang.showMatches : me.grid.lang.showAll, () => {
        columns.filter(column => column.hidden && !me.grid.store.rowGroups.includes(column.index)).forEach(column => me.grid.showColumn(column, true));
        me.renderSideBarPanel();
      });
      summaryEl.append(showButtonEl);
      contentEl.append(summaryEl);
      if(!columns.length) contentEl.append(createElement('p', SIDE_EMPTY, me.grid.lang.noMatchingColumns));
      let previousPath;
      for(const column of columns){
        const path = (column.$headerPath || []).map(group => group.title).join(' / ');
        if(path && path !== previousPath) contentEl.append(createElement('div', SIDE_GROUP_LABEL, path));
        previousPath = path;
        const grouped = me.grid.store.rowGroups.includes(column.index);
        const rowEl = div(SIDE_COLUMN);
        const labelEl = newElement('label', SIDE_COLUMN_LABEL);
        const inputEl = input();
        inputEl.type = 'checkbox';
        inputEl.checked = !column.hidden;
        inputEl.disabled = grouped || (!column.hidden && !me.grid.isPossibleToHideColumn());
        inputEl.addEventListener('change', () => {
          if(inputEl.checked) me.grid.showColumn(column, true);
          else me.grid.hideColumn(column, true);
          me.renderSideBarPanel();
        });
        labelEl.append(inputEl, createElement('span', '', getColumnTitle(column)));
        rowEl.append(labelEl);
        if(grouped) rowEl.append(createElement('span', SIDE_MUTED, me.grid.lang.grouped));
        else if(!me.grid.nestedColumnHeaders && !column.hidden && column.draggable !== false){
          rowEl.draggable = true;
          rowEl.classList.add(SIDE_DRAGGABLE);
          rowEl.addEventListener('dragstart', event => {
            me.sideBarDraggedColumn = column;
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', String(column.id));
          });
          rowEl.addEventListener('dragover', event => {
            if(me.sideBarDraggedColumn && me.sideBarDraggedColumn !== column && (me.sideBarDraggedColumn.pinned || null) === (column.pinned || null)){
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              rowEl.classList.add(SIDE_DROP_TARGET);
            }
          });
          rowEl.addEventListener('dragleave', () => rowEl.classList.remove(SIDE_DROP_TARGET));
          rowEl.addEventListener('dragend', () => {
            delete me.sideBarDraggedColumn;
            rowEl.classList.remove(SIDE_DROP_TARGET);
          });
          rowEl.addEventListener('drop', event => {
            event.preventDefault();
            const source = me.sideBarDraggedColumn;
            delete me.sideBarDraggedColumn;
            rowEl.classList.remove(SIDE_DROP_TARGET);
            if(source && source !== column && (source.pinned || null) === (column.pinned || null)) me.grid.moveColumn(me.grid.columns.indexOf(source), me.grid.columns.indexOf(column));
          });
          const visible = me.getSideBarColumns().filter(c => !c.hidden && (c.pinned || null) === (column.pinned || null));
          const index = visible.indexOf(column);
          for(const [delta, glyph] of [
              [-1, 'up'],
              [1, 'down']
            ]){
            const target = visible[index + delta];
            const move = createButton(delta < 0 ? me.grid.lang.moveUp : me.grid.lang.moveDown, () => {
              me.grid.moveColumn(me.grid.columns.indexOf(column), me.grid.columns.indexOf(target));
              me.renderSideBarPanel();
            }, glyph);
            move.disabled = !target || target.draggable === false;
            rowEl.append(move);
          }
        }
        contentEl.append(rowEl);
      }
    },
    createSideBarColumnPicker(label, getCandidates, onChoose){
      const me = this;

      const pickerEl = div(SIDE_GROUP_PICKER);
      const optionsEl = div(SIDE_GROUP_OPTIONS);
      const choicesEl = div(SIDE_GROUP_CHOICES);
      const addButtonEl = createButton(label, () => toggle(), 'plus');
      addButtonEl.classList.add(SIDE_GROUP_ADD);
      addButtonEl.append(createElement('span', '', label), createIcon('chevron'));
      addButtonEl.setAttribute('aria-expanded', 'false');
      const searchFieldEl = createSearchField('', me.grid.lang.findColumn, () => updateChoices());
      optionsEl.append(searchFieldEl, choicesEl);
      optionsEl.hidden = true;
      pickerEl.append(addButtonEl, optionsEl);
      let signature = null;
      const updateChoices = () => {
        if(optionsEl.hidden) return;
        const query = searchFieldEl.value.trim().toLowerCase();
        const columns = getCandidates().filter(column => getColumnTitle(column).toLowerCase().includes(query));
        choicesEl.replaceChildren();
        columns.forEach(column => {
          const choice = createButton(getColumnTitle(column), () => {
            if(onChoose(column) !== false) toggle(false);
          });
          choice.classList.add(SIDE_GROUP_CHOICE);
          choicesEl.append(choice);
        });
        if(!columns.length) choicesEl.append(createElement('div', SIDE_GROUP_HINT, me.grid.lang.noMatchingColumns));
      };
      const toggle = (open) => {
        const show = (open ?? optionsEl.hidden) && !addButtonEl.disabled;
        optionsEl.hidden = !show;
        addButtonEl.setAttribute('aria-expanded', String(show));
        if(show){
          searchFieldEl.value = '';
          updateChoices();
          searchFieldEl.focus();
        } else addButtonEl.focus({
          preventScroll: true
        });
        this.positionSideBarPopover();
      };
      const sync = () => {
        const columns = getCandidates();
        addButtonEl.disabled = !columns.length;
        if(addButtonEl.disabled){
          optionsEl.hidden = true;
          addButtonEl.setAttribute('aria-expanded', 'false');
        }
        const next = JSON.stringify(columns.map(column => [column.id, getColumnTitle(column)]));
        if(signature !== next){
          signature = next;
          updateChoices();
        }
      };
      return {
        picker: pickerEl,
        add: addButtonEl,
        sync,
        toggle
      };
    },
    renderSideBarSorters(contentEl){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      const resetButtonEl = createButton(me.grid.lang.clearAll, () => me.changeSideBarSorters([]));
      summaryEl.append(createElement('span', '', me.grid.lang.sortBy), resetButtonEl);
      const listEl = div([SIDE_GROUP_LIST, SIDE_SORTER_LIST]);
      const getCandidates = () => {
        const ids = new Set(me.grid.getSorters().map(s => s.column.id));
        return me.getSideBarColumns().filter(column => column.sortable && !ids.has(column.id));
      };
      const picker = me.createSideBarColumnPicker(me.grid.lang.addSort, getCandidates, column =>
        me.changeSideBarSorters([...me.grid.getSorters(), {
          column,
          dir: 'ASC'
        }]));
      contentEl.append(summaryEl, listEl, picker.picker);
      me.sideBarSorterView = {
        list: listEl,
        reset: resetButtonEl,
        picker,
        items: new Map()
      };
      me.syncSideBarSorters();
    },
    changeSideBarSorters(next){
      const me = this;

      if(!me.grid.setSorters(next)) return false;
      me.syncSideBarSorters();
      return true;
    },
    moveSideBarSorter(id, target){
      const me = this;

      const next = me.grid.getSorters();
      const from = next.findIndex(sorter => sorter.column.id === id);
      if(from < 0 || target < 0 || target >= next.length || from === target) return false;
      const [sorter] = next.splice(from, 1);
      next.splice(target, 0, sorter);
      return me.changeSideBarSorters(next);
    },
    createSideBarSorterItem(id){
      const me = this;

      const rowEl = div([SIDE_GROUP_ITEM, SIDE_SORTER_ITEM]);
      const gripEl = span(SIDE_GROUP_GRIP);
      gripEl.append(createIcon('drag'));
      const nameEl = span(SIDE_GROUP_NAME);
      const directionButtonEl = createButton(me.grid.lang.ascending, () => {
        const next = me.grid.getSorters();
        const sorter = next.find(s => s.column.id === id);
        if(sorter){
          sorter.dir = sorter.dir === 'ASC' ? 'DESC' : 'ASC';
          me.changeSideBarSorters(next);
        }
      });
      const move = delta => {
        const index = me.grid.getSorters().findIndex(s => s.column.id === id);
        me.moveSideBarSorter(id, index + delta);
      };
      const upButtonEl = createButton(me.grid.lang.moveSortUp, () => move(-1), 'up');
      const downButtonEl = createButton(me.grid.lang.moveSortDown, () => move(1), 'down');
      const removeButtonEl = createButton(me.grid.lang.removeSort, () => me.changeSideBarSorters(me.grid.getSorters().filter(s => s.column.id !== id)), 'remove');
      rowEl.append(gripEl, nameEl, directionButtonEl, upButtonEl, downButtonEl, removeButtonEl);
      rowEl.draggable = true;
      rowEl.addEventListener('dragstart', event => {
        me.sideBarSorterDragged = id;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(id));
        rowEl.classList.add(SIDE_GROUP_DRAGGING);
      });
      const cleanup = () => {
        delete me.sideBarSorterDragged;
        me.sideBarSorterView?.items.forEach(item => item.row.classList.remove(SIDE_GROUP_DRAGGING, SIDE_GROUP_DROP_ACTIVE));
      };
      rowEl.addEventListener('dragend', cleanup);
      rowEl.addEventListener('dragover', event => {
        if(me.sideBarSorterDragged === undefined || me.sideBarSorterDragged === id) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        rowEl.classList.add(SIDE_GROUP_DROP_ACTIVE);
      });
      rowEl.addEventListener('dragleave', () => rowEl.classList.remove(SIDE_GROUP_DROP_ACTIVE));
      rowEl.addEventListener('drop', event => {
        const source = me.sideBarSorterDragged;
        if(source === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        cleanup();
        me.moveSideBarSorter(source, me.grid.getSorters().findIndex(s => s.column.id === id));
      });
      return {
        row: rowEl,
        name: nameEl,
        direction: directionButtonEl,
        up: upButtonEl,
        down: downButtonEl,
        remove: removeButtonEl
      };
    },
    syncSideBarSorters(){
      const me = this;

      const view = me.sideBarSorterView;
      if(!view || me.sideBarActive !== 'sorters') return;
      const sorters = me.grid.getSorters();
      const order = sorters.map(s => s.column.id);
      const previous = view.order || [];
      const changed = previous.length !== order.length || previous.some((id, i) => id !== order[i]);
      const first = new Map();
      if(changed) view.items.forEach((item, id) => {
        first.set(id, item.row.getBoundingClientRect().top);
        item.animation?.cancel();
        if(!order.includes(id)){
          item.row.remove();
          view.items.delete(id);
        }
      });
      sorters.forEach((sorter, i) => {
        const id = sorter.column.id;
        let item = view.items.get(id);
        if(!item){
          item = me.createSideBarSorterItem(id);
          view.items.set(id, item);
        }
        item.name.textContent = getColumnTitle(sorter.column);
        item.direction.textContent = sorter.dir === 'ASC' ? me.grid.lang.ascending : me.grid.lang.descending;
        item.direction.title = item.direction.textContent;
        item.direction.setAttribute('aria-label', me.grid.getLangText('sortColumn', {
          column: getColumnTitle(sorter.column),
          direction: item.direction.textContent
        }));
        item.up.disabled = i === 0;
        item.down.disabled = i === order.length - 1;
        const removeText = me.grid.getLangText('remove', { column: getColumnTitle(sorter.column) });
        item.remove.setAttribute('aria-label', removeText);
        item.remove.title = removeText;
        if(view.list.children[i] !== item.row) view.list.insertBefore(item.row, view.list.children[i] || null);
      });
      view.order = order;
      view.reset.disabled = !order.length;
      view.picker.sync();
      if(changed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        view.items.forEach((item, id) => {
          if(!item.row.animate) return;
          const before = first.get(id);
          if(before === undefined) item.animation = item.row.animate([{
            opacity: 0,
            transform: 'translateY(-4px)'
          }, {
            opacity: 1,
            transform: 'translateY(0)'
          }], {
            duration: 160,
            easing: 'ease-out'
          });
          else {
            const delta = before - item.row.getBoundingClientRect().top;
            if(delta) item.animation = item.row.animate([{
              transform: 'translateY(' + delta + 'px)'
            }, {
              transform: 'translateY(0)'
            }], {
              duration: 210,
              easing: 'cubic-bezier(.2,.8,.2,1)'
            });
          }
        });
      }
      me.positionSideBarPopover();
    },
    renderSideBarGroups(contentEl){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      const label = createElement('span', '', me.grid.lang.groupBy);
      const resetButtonEl = createButton(me.grid.lang.clearAll, () => me.changeSideBarGroups([]));
      summaryEl.append(label, resetButtonEl);
      const listEl = div(SIDE_GROUP_LIST);
      const emptyEl = createElement('div', SIDE_GROUP_HINT, me.grid.lang.chooseGroupColumn);
      const pickerEl = div(SIDE_GROUP_PICKER);
      const addButtonEl = createButton(me.grid.lang.addGroup, () => me.toggleSideBarGroupPicker(), 'plus');
      addButtonEl.classList.add(SIDE_GROUP_ADD);
      const addText = createElement('span', '', me.grid.lang.addGroup);
      addButtonEl.append(addText, createIcon('chevron'));
      addButtonEl.setAttribute('aria-expanded', 'false');
      // Keep the search and choice list separate from selected, ordered levels.
      const optionsEl = div(SIDE_GROUP_OPTIONS);
      const searchFieldEl = createSearchField('', me.grid.lang.findColumn, () => me.syncSideBarGroupOptions());
      const choicesEl = div(SIDE_GROUP_CHOICES);
      optionsEl.append(searchFieldEl, choicesEl);
      optionsEl.hidden = true;
      pickerEl.append(addButtonEl, optionsEl);
      const statusEl = div(SIDE_GROUP_STATUS);
      statusEl.setAttribute('role', 'status');
      const actionsEl = div(SIDE_GROUP_ACTIONS);
      const expandButtonEl = createButton(me.grid.lang.expandAll, () => me.grid.expandAll(), 'down');
      expandButtonEl.append(createElement('span', '', me.grid.lang.expandAll));
      const collapseButtonEl = createButton(me.grid.lang.collapseAll, () => me.grid.collapseAll(), 'up');
      collapseButtonEl.append(createElement('span', '', me.grid.lang.collapseAll));
      actionsEl.append(expandButtonEl, collapseButtonEl);
      contentEl.append(summaryEl, emptyEl, listEl, pickerEl, statusEl, actionsEl);
      me.sideBarGroupView = {
        list: listEl,
        empty: emptyEl,
        label,
        reset: resetButtonEl,
        add: addButtonEl,
        addText,
        options: optionsEl,
        searchBox: searchFieldEl,
        choices: choicesEl,
        status: statusEl,
        expand: expandButtonEl,
        collapse: collapseButtonEl,
        actions: actionsEl,
        items: new Map()
      };
      me.syncSideBarGroups();
    },
    toggleSideBarGroupPicker(open){
      const me = this;

      const view = me.sideBarGroupView;
      if(!view) return;
      const show = open ?? view.options.hidden;
      view.options.hidden = !show;
      view.add.setAttribute('aria-expanded', String(show));
      if(show){
        view.searchBox.value = '';
        me.syncSideBarGroupOptions();
        view.searchBox.focus();
      } else {
        view.add.focus({
          preventScroll: true
        });
      }
    },
    getSideBarGroupCandidates(){
      const me = this;

      const grouped = new Set(me.grid.getRowGroups());
      return me.getSideBarColumns().filter(column => column.index !== undefined && !column.getter && column.rowGroupable !== false && !grouped.has(column.index));
    },
    syncSideBarGroupOptions(){
      const me = this;

      const view = me.sideBarGroupView;
      if(!view || view.options.hidden) return;
      const query = view.searchBox.value.trim().toLowerCase();
      const columns = me.getSideBarGroupCandidates().filter(column => getColumnTitle(column).toLowerCase().includes(query));
      view.choices.replaceChildren();
      for(const column of columns){
        const choice = createButton(getColumnTitle(column), () => {
          if(me.changeSideBarGroups([...me.grid.getRowGroups(), column.index])) me.toggleSideBarGroupPicker(false);
        });
        choice.classList.add(SIDE_GROUP_CHOICE);
        view.choices.append(choice);
      }
      if(!columns.length) view.choices.append(createElement('div', SIDE_GROUP_HINT, me.grid.lang.noMatchingColumns));
    },
    changeSideBarGroups(next){
      const me = this;

      const view = me.sideBarGroupView;
      if(me.grid.setRowGroups(next)){
        if(view) view.status.textContent = '';
        me.syncSideBarGroups();
        return true;
      }
      if(view) view.status.textContent = me.grid.lang.groupingUnavailable;
      return false;
    },
    createSideBarGroupItem(index){
      const me = this;

      const rowEl = div(SIDE_GROUP_ITEM);
      const gripEl = span(SIDE_GROUP_GRIP);
      gripEl.append(createIcon('drag'));
      const nameEl = span(SIDE_GROUP_NAME);
      const move = delta => {
        const next = me.grid.getRowGroups();
        const from = next.indexOf(index);
        const to = from + delta;
        if(from < 0 || to < 0 || to >= next.length) return;
        [next[from], next[to]] = [next[to], next[from]];
        me.changeSideBarGroups(next);
      };
      const upButtonEl = createButton(me.grid.lang.moveGroupUp, () => move(-1), 'up');
      const downButtonEl = createButton(me.grid.lang.moveGroupDown, () => move(1), 'down');
      const removeButtonEl = createButton(me.grid.lang.removeGroup, () => me.changeSideBarGroups(me.grid.getRowGroups().filter(value => value !== index)), 'remove');
      rowEl.append(gripEl, nameEl, upButtonEl, downButtonEl, removeButtonEl);
      rowEl.draggable = true;
      rowEl.addEventListener('dragstart', event => {
        me.sideBarGroupDragged = index;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(index));
        rowEl.classList.add(SIDE_GROUP_DRAGGING);
      });
      const cleanup = () => {
        delete me.sideBarGroupDragged;
        me.sideBarGroupView?.items.forEach(item => item.row.classList.remove(SIDE_GROUP_DRAGGING, SIDE_GROUP_DROP_ACTIVE));
      };
      rowEl.addEventListener('dragend', cleanup);
      rowEl.addEventListener('dragover', event => {
        if(me.sideBarGroupDragged === undefined || me.sideBarGroupDragged === index) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        rowEl.classList.add(SIDE_GROUP_DROP_ACTIVE);
      });
      rowEl.addEventListener('dragleave', () => rowEl.classList.remove(SIDE_GROUP_DROP_ACTIVE));
      rowEl.addEventListener('drop', event => {
        if(me.sideBarGroupDragged === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        const source = me.sideBarGroupDragged;
        cleanup();
        const next = me.grid.getRowGroups();
        const from = next.indexOf(source),
          to = next.indexOf(index);
        if(from < 0 || to < 0 || from === to) return;
        next.splice(from, 1);
        next.splice(to, 0, source);
        me.changeSideBarGroups(next);
      });
      return {
        row: rowEl,
        name: nameEl,
        up: upButtonEl,
        down: downButtonEl,
        remove: removeButtonEl
      };
    },
    syncSideBarGroups(){
      const me = this;

      const view = me.sideBarGroupView;
      if(!view || me.sideBarActive !== 'groups') return;
      const grouped = me.grid.getRowGroups();
      const previous = view.order || [];
      const changed = previous.length !== grouped.length || previous.some((index, i) => index !== grouped[i]);
      const first = new Map();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(changed){
        // Measure the current visual positions, including any interrupted animation.
        view.items.forEach((item, index) => {
          first.set(index, item.row.getBoundingClientRect().top);
          item.animation?.cancel();
        });
        view.items.forEach((item, index) => {
          if(!grouped.includes(index)){
            item.row.remove();
            view.items.delete(index);
          }
        });
      }
      grouped.forEach((index, position) => {
        const column = me.grid.getColumn(index);
        if(!column) return;
        let item = view.items.get(index);
        if(!item){
          item = me.createSideBarGroupItem(index);
          view.items.set(index, item);
        }
        item.name.textContent = getColumnTitle(column);
        const removeText = me.grid.getLangText('remove', { column: getColumnTitle(column) });
        item.remove.setAttribute('aria-label', removeText);
        item.remove.title = removeText;
        item.up.disabled = position === 0;
        item.down.disabled = position === grouped.length - 1;
        if(view.list.children[position] !== item.row) view.list.insertBefore(item.row, view.list.children[position] || null);
      });
      view.order = grouped;
      view.empty.hidden = !!grouped.length;
      view.list.hidden = !grouped.length;
      view.reset.hidden = !grouped.length;
      view.actions.hidden = !grouped.length;
      view.addText.textContent = grouped.length ? me.grid.lang.addAnotherGroup : me.grid.lang.addGroup;
      view.add.title = view.addText.textContent;
      view.add.setAttribute('aria-label', view.addText.textContent);
      const noCandidates = !me.getSideBarGroupCandidates().length;
      view.add.disabled = noCandidates;
      if(noCandidates){
        view.options.hidden = true;
        view.add.setAttribute('aria-expanded', 'false');
      }
      if(changed && !reduced){
        view.items.forEach((item, index) => {
          if(!item.row.animate) return;
          const before = first.get(index);
          if(before === undefined){
            item.animation = item.row.animate([{
              opacity: 0,
              transform: 'translateY(-4px)'
            }, {
              opacity: 1,
              transform: 'translateY(0)'
            }], {
              duration: 160,
              easing: 'ease-out'
            });
          } else {
            const delta = before - item.row.getBoundingClientRect().top;
            if(delta) item.animation = item.row.animate([{
              transform: 'translateY(' + delta + 'px)'
            }, {
              transform: 'translateY(0)'
            }], {
              duration: 210,
              easing: 'cubic-bezier(.2,.8,.2,1)'
            });
          }
        });
      }
      if(changed || view.candidateSignature !== me.getSideBarGroupCandidates().map(c => c.id + ':' + getColumnTitle(c)).join('|')){
        view.candidateSignature = me.getSideBarGroupCandidates().map(c => c.id + ':' + getColumnTitle(c)).join('|');
        me.syncSideBarGroupOptions();
      }
      me.positionSideBarPopover();
    },
    getSideBarFilterState(id){
      return this.grid.store.filters.find(filter => filter.id === id);
    },
    getSideBarFilterSignature(filter){
      return filter ? JSON.stringify([filter.sign, filter.value]) : '';
    },
    closeSideBarFilterPopups(){
      this.sideBarFilterRows?.forEach(entry => entry.field?.closePopups());
    },
    destroySideBarFilters(){
      const me = this;

      me.sideBarFilterRows?.forEach(entry => {
        entry.destroyed = true;
        entry.field?.destroy();
      });
      me.sideBarFilterRows?.clear();
      me.sideBarFilterCountEl = null;
      me.sideBarFilterResetEl = null;
      me.sideBarFilterListEl = null;
      me.sideBarFilterPicker = null;
    },
    getSideBarFilterColumns(){
      return this.getSideBarColumns().filter(column => column.filter && (column.index !== undefined || column.getter));
    },
    renderSideBarFilters(contentEl){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      me.sideBarFilterCountEl = createElement('span', '', me.grid.lang.filterBy);
      me.sideBarFilterResetEl = createButton(me.grid.lang.clearAll, () => {
        me.sideBarFilterDrafts.clear();
        me.grid.clearFilter();
        me.syncSideBarFilters();
      });
      summaryEl.append(me.sideBarFilterCountEl, me.sideBarFilterResetEl);
      const listEl = div([SIDE_GROUP_LIST, SIDE_FILTER_LIST]);
      const picker = me.createSideBarColumnPicker(me.grid.lang.addFilter, () => me.getSideBarFilterColumns(), column => {
        const id = me.grid.createFilterConditionId();
        me.sideBarFilterDrafts.set(id, column.id);
        me.syncSideBarFilters();
        queueMicrotask(() => {
          const field = me.sideBarFilterRows.get(id)?.field;
          if(field && !field.input.disabled) field.input.focus();
        });
        return true;
      });
      me.sideBarFilterListEl = listEl;
      me.sideBarFilterPicker = picker;
      contentEl.append(summaryEl, listEl, picker.picker);
      me.syncSideBarFilters();
    },
    createSideBarFilterRow(id, column){
      const me = this;

      const rowEl = div([SIDE_GROUP_ITEM, SIDE_FILTER_ITEM]);
      const headingEl = div(SIDE_FILTER_ITEM_HEADING);
      const nameEl = createElement('span', SIDE_GROUP_NAME, getColumnTitle(column));
      const indicatorEl = span(SIDE_FILTER_INDICATOR);
      indicatorEl.append(createIcon('filters'));
      const removeButtonEl = createButton(me.grid.getLangText('remove', { column: getColumnTitle(column) }), () => {
        me.sideBarFilterDrafts.delete(id);
        me.grid.removeFilterCondition(id);
        me.syncSideBarFilters();
        me.sideBarFilterPicker?.add.focus();
      }, 'remove');
      headingEl.append(nameEl, indicatorEl, removeButtonEl);
      const hostEl = div(SIDE_NATIVE_FIELD);
      rowEl.append(headingEl, hostEl);
      me.sideBarFilterListEl.append(rowEl);
      const entry = {
        id,
        column,
        row: rowEl,
        host: hostEl,
        indicator: indicatorEl,
        name: nameEl,
        signature: null
      };
      me.sideBarFilterRows.set(id, entry);
      me.createSideBarNativeField(entry);
      return entry;
    },
    createSideBarNativeField(entry){
      const me = this;

      const column = entry.column;
      const current = me.getSideBarFilterState(entry.id);
      // The header and the side panel own separate controls, not separate filters.
      // Keep UI-only mutations on the adapter rather than on the real column.
      const type = column.type === 'number' || column.type === 'currency' ? 'number' :
        column.type === 'boolean' ? 'boolean' : 'string';
      const options = typeof column.filter === 'object' && column.filter !== null ? column.filter : {};
      const model = {
        ...column,
        type,
        filter: {
          ...options,
          list: options.list ?? type === 'string'
        }
      };
      model.filters = current ? {
        sign: current.sign,
        value: Array.isArray(current.value) ? [...current.value] : current.value
      } : undefined;
      const items = Array.isArray(options.items) ? options.items.map(item => ({
        ...item
      })) : undefined;
      entry.model = model;
      entry.field = new Fancy.FilterField({
        renderTo: entry.host,
        theme: me.grid.theme,
        lang: me.grid.lang,
        minListWidth: column.minListWidth,
        disabled: type === 'boolean',
        column: model,
        sign: current?.sign || '=',
        value: current?.value ?? '',
        items,
        sideBar: true,
        grid: {
          getUniqueColumnData: () => {
            if (me.grid.store.isColumnar) return me.grid.store.getUniqueColumnData(column);
            const values = new Set();
            for(const item of me.grid.store.data){
              values.add(column.getter ? column.getter({
                item,
                column
              }) : item[column.index]);
            }
            return Array.from(values).sort();
          }
        },
        onFocus: () => me.grid.onFilterFieldFocus(),
        onChange: (value, sign) => me.applySideBarNativeFilter(entry, value, sign),
        onChangeValues: (value, sign) => me.applySideBarNativeFilter(entry, value, sign)
      });
      entry.field.input.setAttribute('aria-label', me.grid.getLangText('filterValueFor', { column: getColumnTitle(column) }));
      entry.field.input.placeholder = me.grid.lang.filterPlaceholder;
      entry.field.setFilterState(current);
      entry.signature = me.getSideBarFilterSignature(current);
    },
    applySideBarNativeFilter(entry, value, sign){
      const me = this;

      if(entry.destroyed || !entry.field) return;
      const column = entry.column;
      entry.field.input.setCustomValidity('');
      if(sign === 'regex'){
        try {
          new RegExp(String(value));
        } catch (error){
          entry.field.input.setCustomValidity(me.grid.lang.invalidRegularExpression);
          return;
        }
      }
      if(value === '' || Array.isArray(value) && !value.length){
        me.sideBarFilterDrafts.set(entry.id, column.id);
        me.grid.removeFilterCondition(entry.id);
      } else {
        if(!me.grid.setFilterCondition(entry.id, column, value, sign)) return;
        me.sideBarFilterDrafts.delete(entry.id);
      }
      const current = me.getSideBarFilterState(entry.id);
      entry.model.filters = current ? {
        sign: current.sign,
        value: Array.isArray(current.value) ? [...current.value] : current.value
      } : undefined;
      entry.signature = me.getSideBarFilterSignature(current);
      me.syncSideBarFilters();
    },
    syncSideBarFilters(){
      const me = this;

      if(!me.sideBarFilterListEl) return;
      const columns = me.getSideBarFilterColumns();
      const available = new Map(columns.map(column => [column.id, column]));
      const active = new Map(me.grid.getFilterConditions().map(filter => [filter.id, filter]));
      for(const [id, colId] of me.sideBarFilterDrafts){
        if(!available.has(colId) || active.has(id)) me.sideBarFilterDrafts.delete(id);
      }
      const selected = new Map([...active].map(([id, f]) => [id, f.column.id]));
      me.sideBarFilterDrafts.forEach((colId, id) => selected.set(id, colId));
      for(const [id, entry] of me.sideBarFilterRows){
        if(!selected.has(id) || available.get(selected.get(id)) !== entry.column){
          entry.destroyed = true;
          entry.field?.destroy();
          entry.row.remove();
          me.sideBarFilterRows.delete(id);
        }
      }
      // Preserve the DOM order and identity of existing cards when a draft
      // becomes an active condition; only new conditions append.
      for(const [id, colId] of selected){
        const column = available.get(colId);
        if(!column) continue;
        const entry = me.sideBarFilterRows.get(id) || me.createSideBarFilterRow(id, column);
        const current = active.get(id);
        const signature = me.getSideBarFilterSignature(current);
        entry.name.textContent = getColumnTitle(column);
        entry.indicator.hidden = !current;
        if(signature !== entry.signature){
          entry.model.filters = current ? {
            sign: current.sign,
            value: Array.isArray(current.value) ? [...current.value] : current.value
          } : undefined;
          entry.field.closePopups();
          entry.field.setFilterState(current);
          entry.signature = signature;
        }
      }
      me.sideBarFilterCountEl.textContent = me.grid.lang.filterBy;
      me.sideBarFilterResetEl.disabled = !active.size && !me.sideBarFilterDrafts.size;
      me.sideBarFilterPicker.sync();
      me.positionSideBarPopover();
    },
    queueSideBarRefresh(full = true){
      const me = this;

      if(!me.sideBarActive) return;
      me.sideBarRefreshFull = me.sideBarRefreshFull || full;
      if(me.sideBarRefreshQueued) return;
      me.sideBarRefreshQueued = true;
      queueMicrotask(() => {
        me.sideBarRefreshQueued = false;
        const fullRefresh = me.sideBarRefreshFull;
        me.sideBarRefreshFull = false;
        if(!me.sideBarEl?.isConnected || !me.sideBarActive) return;
        if(me.sideBarActive === 'groups' && me.sideBarGroupView) me.syncSideBarGroups();
        else if(me.sideBarActive === 'filters' && me.sideBarFilterListEl) me.syncSideBarFilters();
        else if(me.sideBarActive === 'sorters' && me.sideBarSorterView) me.syncSideBarSorters();
        else me.renderSideBarPanel();
      });
    }
  };
  class ToolPanelHost {
    constructor(grid, config, mount, bar){
      const me = this;

      me.grid = grid;
      me.initSideBar(config, mount, bar);
    }
    destroy(){
      const me = this;

      me.destroySideBarFilters();
      me.destroySideBarTop();
      me.sideBarEl?.remove();
    }
  }
  Object.assign(ToolPanelHost.prototype, ToolPanelMixin);
  Fancy.ToolPanelHost = ToolPanelHost;
  /**
   * @mixin GridMixinSideBar
   */
  const GridMixinSideBar = {
    initSideBar(){
      const me = this;

      const configs = Fancy.normalizeSideBars(me.sideBar);
      me.sideBarHosts = new Map();
      for(const config of configs){
        const position = config.position;
        const mount = me.barLayout?.[position];
        if(!mount) continue;
        const host = new ToolPanelHost(me, config, mount);
        if(host.sideBarTabs?.length) me.sideBarHosts.set(position, host);
      }
      me.syncToolPanelTabs();
    },
    syncToolPanelTabs(){
      const me = this;

      me.sideBarTabs = [...new Set(me.allToolPanelHosts().flatMap(host => host.sideBarTabs))];
    },
    getSideBarHost(panel, position){
      const me = this;

      if(position) return me.sideBarHosts?.get(position);
      return [...(me.sideBarHosts?.values() || [])].find(host => host.sideBarTabs.includes(panel) && host.sideBarActive === panel) || [...(me.sideBarHosts?.values() || [])].find(host => host.sideBarTabs.includes(panel));
    },
    openSideBar(panel = 'columns', position){
      this.getSideBarHost(panel, position)?.openSideBar(panel);
    },
    toggleSideBar(panel = 'columns', position){
      this.getSideBarHost(panel, position)?.toggleSideBar(panel);
    },
    closeSideBar(position){
      const me = this;

      if(position) me.sideBarHosts?.get(position)?.closeSideBar();
      else me.sideBarHosts?.forEach(host => host.closeSideBar());
    },
    getOpenSideBarPanel(position){
      const me = this;

      if(position) return me.sideBarHosts?.get(position)?.getOpenSideBarPanel() || null;
      return [...(me.sideBarHosts?.values() || [])].find(host => host.sideBarActive)?.sideBarActive || null;
    },
    getOpenSideBarPanels(){
      return Object.fromEntries([...(this.sideBarHosts || [])].map(([pos, host]) => [pos, host.getOpenSideBarPanel()]));
    },
    setSideBarWidth(width, position){
      const me = this;

      if(position) me.sideBarHosts?.get(position)?.setSideBarWidth(width);
      else me.sideBarHosts?.forEach(host => host.setSideBarWidth(width));
    },
    allToolPanelHosts(){
      const me = this;

      return [...(me.sideBarHosts?.values() || []), ...[...(me.barInstances?.values() || [])].map(bar => bar.toolHost).filter(Boolean)];
    },
    closeOtherToolPanels(current){
      this.allToolPanelHosts().filter(host => host !== current && host.bar).forEach(host => host.closeSideBar());
    },
    renderSideBarPanel(){
      this.allToolPanelHosts().forEach(host => {
        host.updateSideBarBadges();
        host.renderSideBarPanel();
      });
    },
    destroyToolPanels(){
      const me = this;

      me.sideBarHosts?.forEach(host => host.destroy());
      me.sideBarHosts?.clear();
    },
    refreshGridTools(full = true){
      const me = this;

      me.allToolPanelHosts().forEach(host => {
        host.updateSideBarBadges();
        host.queueSideBarRefresh(full || host.sideBarActive === 'columns');
      });
      me.refreshBars?.();
    }
  };

  Object.assign(Grid.prototype, GridMixinSideBar);

  // Native methods and UI share the same state.
  const partial = [
    'filter', 'clearFilter', 'hideColumn', 'showColumn', 'sort', 'clearSort'
  ];

  const statusOnly = [
    'expand', 'collapse', 'toggleExpand', 'expandAll', 'collapseAll',
    'selectRow', 'onRowCellSelectionClick', 'onRowGroupCellSelectionClick',
    'onHeaderCheckboxSelectionClick'
  ];

  const methods = [
    'showColumn', 'hideColumn', 'moveColumn', 'pinColumn', 'unpinColumn',
    'removeColumn', 'setColumns', 'filter', 'clearFilter', 'reConfigRowGroups',
    'sort', 'clearSort', 'setData', 'add', 'remove', 'expand', 'collapse',
    'toggleExpand', 'expandAll', 'collapseAll', 'selectRow',
    'onRowCellSelectionClick', 'onRowGroupCellSelectionClick',
    'onHeaderCheckboxSelectionClick', 'setById'
  ];

  for(const name of methods){
    const method = Grid.prototype[name];

    if(typeof method !== 'function') continue;

    Grid.prototype[name] = function(...args){
      const me = this;
      const result = method.apply(me, args);

      if(me.sideBarHosts?.size || me.barInstances?.size){
        if(statusOnly.includes(name)){
          me.refreshBars?.();
        } else {
          me.refreshGridTools(!partial.includes(name));
        }
      }

      return result;
    };
  }
})();
