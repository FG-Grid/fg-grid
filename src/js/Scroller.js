(() => {
  const {
    BODY_VERTICAL_SCROLL,
    BODY_VERTICAL_SCROLL_CONTAINER,
    BODY_VERTICAL_SCROLL_SIZE,
    BODY_HORIZONTAL_SCROLL,
    BODY_HORIZONTAL_SCROLL_CONTAINER,
    BODY_HORIZONTAL_SCROLL_SIZE,
    SCROLLBAR_INVISIBLE
  } = Fancy.cls;

  const div = Fancy.div;

  class Scroller {
    startRow = 0;
    endRow = 0;

    scrollTop = 0;
    scrollLeft = 0;
    maxScrollTop = 0;
    maxDomHeight = 16000000;
    scrollScale = 1;
    rowOrigin = 0;
    nativeScrollTop = 0;

    topBufferRows = 10;
    bufferRows = 30;
    extraBufferRows = 20;

    columnViewStart = 0;
    columnViewEnd = 0;
    columnsViewRange = [];

    scrollBarWidth = 17;

    isDomInvisibleScrollbar = false;

    constructor(config) {
      const me = this;

      me.grid = config.grid;

      me.calcScrollBarWidth();
      me.calcViewRange();

      me.initResizeObserver();
    }
    deltaChange(delta) {
      const me = this;

      if(!me.isVerticalVisible()){
        me.scrollTop = 0;
        me.updateScrollTop();
        return false;
      }

      let changed = false;
      let scrollTop = me.scrollTop - delta;

      if (scrollTop < 0) (scrollTop = 0);
      if (scrollTop > me.maxScrollTop) (scrollTop = me.maxScrollTop);
      if (me.scrollTop !== scrollTop) (changed = true);

      me.scrollTop = scrollTop;
      me.updateScrollTop();
      if(me.scrollScale !== 1 && !me.grid.wheelScrolling){
        me.onVerticalScroll();
      }

      return changed;
    }
    horizontalDeltaChange(delta){
      const me = this;

      if(!me.isHorizontalVisible()){
        me.scrollLeft = 0;
        me.horizontalScrollContainerEl.scrollLeft = 0;
        return false;
      }

      let changed = false;
      let scrollLeft = me.scrollLeft - delta;

      if (scrollLeft < 0) (scrollLeft = 0);

      if (me.horizontalScrollContainerEl.scrollLeft !== scrollLeft) (changed = true);

      me.horizontalScrollContainerEl.scrollLeft = scrollLeft;
      me.syncHorizontalScroll();

      return changed;
    }
    calcVisibleRows() {
      const me = this;
      let requiresRenderMoreRows = false;
      const newBufferRows = Math.ceil(me.grid.height / me.grid.rowHeight) + me.extraBufferRows;

      if (me.bufferRows < newBufferRows) (requiresRenderMoreRows = true);

      me.bufferRows = newBufferRows;

      return requiresRenderMoreRows;
    }
    calcMaxScrollTop() {
      const me = this;

      me.maxScrollTop = me.grid.store.getDisplayedDataTotal() * me.grid.rowHeight - me.grid.bodyInnerEl.clientHeight;

      if (me.maxScrollTop < 0) (me.maxScrollTop = 0);
    }
    updateScrollTop() {
      const me = this;

      if(me.scrollTop > me.maxScrollTop){
        me.scrollTop = me.maxScrollTop;
      }

      const el = me.verticalScrollContainerEl;
      el.scrollTop = me.scrollScale === 1 ? me.scrollTop : Math.round(me.scrollTop / me.scrollScale);
      me.nativeScrollTop = el.scrollTop;
    }
    rowPosition(position){
      const me = this;

      return me.scrollScale === 1 ? position : Math.max(-me.grid.rowHeight, Math.min(me.maxDomHeight - me.grid.rowHeight, position - me.rowOrigin));
    }
    syncBodyScroll(){
      const me = this;
      const grid = me.grid;
      const page = me.maxDomHeight / 2;
      const height = grid.store.getDisplayedDataTotal() * grid.rowHeight;
      const origin = Math.min(Math.floor(me.scrollTop / page) * page, Math.max(0, height - me.maxDomHeight));

      if(origin !== me.rowOrigin){
        grid.activeEditor && grid.hideActiveEditor();
        grid.terminateVisibleRows();
        me.rowOrigin = origin;
      }

      grid.bodyInnerEl.scrollTop = me.scrollTop - me.rowOrigin;
    }
    getStartRow() {
      this.calcStartRow();

      return this.startRow;
    }
    calcStartRow() {
      const me = this;
      let startRow = Math.round(me.scrollTop / me.grid.rowHeight) - me.topBufferRows;
      const endRow = me.getEndRow();
      const deltaRows = endRow - startRow;

      if (deltaRows < me.bufferRows) {
        startRow = endRow - me.bufferRows;
      }

      if (startRow < 0) (startRow = 0);

      me.startRow = startRow;
    }
    getEndRow() {
      const me = this;
      const store = me.grid.store;
      const {
        rowGroups
      } = store;

      const displayedDataTotal = store.getDisplayedDataTotal();

      let startRow = Math.round(me.scrollTop / me.grid.rowHeight) - me.topBufferRows;
      let endRow = startRow + me.bufferRows;

      if (!rowGroups.length && endRow > me.grid.store.getDataTotal()) {
        endRow = me.grid.store.getDataTotal();
      }

      if (endRow > displayedDataTotal) (endRow = displayedDataTotal);

      me.endRow = endRow;

      return endRow;
    }
    render() {
      this.renderVerticalScroll();
      this.renderHorizontalScroll();
      this.setVerticalSize();

      this.ons();
    }
    renderVerticalScroll() {
      const me = this;

      const verticalScrollEl = div(BODY_VERTICAL_SCROLL);

      me.isDomInvisibleScrollbar && verticalScrollEl.classList.add(SCROLLBAR_INVISIBLE);

      const verticalScrollContainerEl = div(BODY_VERTICAL_SCROLL_CONTAINER,{
        width: me.scrollBarWidth + 'px'
      });

      const verticalScrollSizeEl = div(BODY_VERTICAL_SCROLL_SIZE, {
        width: me.scrollBarWidth + 'px'
      });

      verticalScrollContainerEl.appendChild(verticalScrollSizeEl);
      verticalScrollEl.appendChild(verticalScrollContainerEl);
      me.grid.bodyEl.appendChild(verticalScrollEl);

      me.verticalScrollEl = verticalScrollEl;
      me.verticalScrollContainerEl = verticalScrollContainerEl;
      me.verticalScrollSizeEl = verticalScrollSizeEl;

      me.setVerticalSize();
    }
    renderHorizontalScroll() {
      const me = this;
      const scrollBarWidth = `${me.scrollBarWidth}px`;

      const horizontalScrollEl = div(BODY_HORIZONTAL_SCROLL,{
        height: scrollBarWidth,
        minHeight: scrollBarWidth,
        maxHeight: scrollBarWidth,
        width: (me.isDomInvisibleScrollbar || !me.isVerticalVisible())? '100%':
          `calc(100% - ${scrollBarWidth})`
      });

      me.isDomInvisibleScrollbar && horizontalScrollEl.classList.add(SCROLLBAR_INVISIBLE);

      const horizontalScrollContainerEl = div(BODY_HORIZONTAL_SCROLL_CONTAINER, {
        height: scrollBarWidth,
        minHeight: scrollBarWidth,
        maxHeight: scrollBarWidth
      });

      const horizontalScrollSizeEl = div(BODY_HORIZONTAL_SCROLL_SIZE, {
        height: scrollBarWidth,
        minHeight: scrollBarWidth,
        maxHeight: scrollBarWidth
      });

      horizontalScrollContainerEl.appendChild(horizontalScrollSizeEl);
      horizontalScrollEl.appendChild(horizontalScrollContainerEl);
      me.grid.gridEl.appendChild(horizontalScrollEl);

      me.horizontalScrollEl = horizontalScrollEl;
      me.horizontalScrollContainerEl = horizontalScrollContainerEl;
      me.horizontalScrollSizeEl = horizontalScrollSizeEl;

      me.setHorizontalSize();
    }
    updateHorizontalScrollSize() {
      const me = this, grid = me.grid;
      const el = me.horizontalScrollEl;
      if(!el) return;
      const g = grid.getPinnedGeometry();
      const v = me.verticalScrollEl;
      if(v) {
        v.style.position = g.enabled ? 'absolute' : '';
        v.style.right = g.enabled ? g.rightWidth + 'px' : '';
        v.style.top = g.enabled ? '0px' : '';
        v.style.bottom = g.enabled ? '0px' : '';
        v.style.width = g.enabled ? g.gutter + 'px' : '';
        v.style.zIndex = g.enabled ? '400' : '';
        v.style.backgroundColor = g.enabled ? 'var(--grid-body-bg)' : '';
      }

      // All three scrolling viewports need the same content width and max scroll.
      // In pinned mode the right columns occupy the space AFTER the scrollbar.
      const contentWidth = g.total + g.gutter;
      grid.bodyInnerContainerEl.style.width = contentWidth + 'px';
      const headerWidth = g.enabled ? contentWidth : g.total + me.scrollBarWidth;
      grid.headerInnerEl.style.width = headerWidth + 'px';
      if(grid.filterBar) grid.filterBarInnerEl.style.width = headerWidth + 'px';

      const viewport = g.enabled ? g.viewport : grid.bodyInnerEl.clientWidth;
      el.style.width = Math.max(0, g.enabled ? g.centerWidth : viewport) + 'px';
      el.style.marginLeft = g.leftWidth ? g.leftWidth + 'px' : '';
      el.style.position = g.enabled ? 'relative' : '';
      el.style.right = g.enabled ? 'auto' : '';
      me.horizontalScrollContainerEl.style.width = '100%';
      me.horizontalScrollContainerEl.style.minWidth = '0';
      me.horizontalScrollSizeEl.style.width = Math.max(0, g.total - g.leftWidth - g.rightWidth) + 'px';
      grid.updatePinnedLayout(g);
      me.syncHorizontalScroll();
    }
    syncHorizontalScroll() {
      const me = this, grid = me.grid;
      const scrollLeft = me.horizontalScrollContainerEl.scrollLeft;
      const changed = me.scrollLeft !== scrollLeft;
      me.scrollLeft = scrollLeft;
      // Wheel, trackpad and native scrollbar share the exact same synchronous path.
      grid.headerEl.scrollLeft = scrollLeft;
      grid.bodyInnerEl.scrollLeft = scrollLeft;
      if(grid.filterBar) grid.filterBarEl.scrollLeft = scrollLeft;
      grid.updatePinnedScroll();
      if(changed) grid.destroyHeaderCellMenuList();
    }
    ons() {
      const me = this;

      me.verticalScrollContainerEl.addEventListener('scroll', me.onVerticalScroll);
      me.horizontalScrollContainerEl.addEventListener('scroll', me.onHorizontalScroll);
    }
    onVerticalScroll = () => {
      const me = this;

      const nativeScrollTop = me.verticalScrollContainerEl.scrollTop;

      if(!me.grid.wheelScrolling || (me.scrollScale !== 1 && nativeScrollTop !== me.nativeScrollTop)){
        if(me.scrollScale === 1 || nativeScrollTop !== me.nativeScrollTop){
          me.scrollTop = me.scrollScale === 1 ? nativeScrollTop : Math.min(me.maxScrollTop, Math.round(nativeScrollTop * me.scrollScale));
        }

        me.nativeScrollTop = nativeScrollTop;
        me.syncBodyScroll();

        cancelAnimationFrame(me.grid.animationRenderId);

        me.grid.animationRenderId = requestAnimationFrame(() => {
          me.grid.renderVisibleRows();
        });

        cancelAnimationFrame(me.grid.animationRemoveId);

        me.grid.animationRemoveId = requestAnimationFrame(() => {
          me.grid.removeNotNeededRows();
        });
      }
    }
    onHorizontalScroll = () => {
      const me = this;
      const grid = me.grid;

      me.syncHorizontalScroll();

      cancelAnimationFrame(grid.horizontalScrollId);

      me.grid.horizontalScrollId = requestAnimationFrame(() => {
        me.generateNewRange();
      });
    }
    generateNewRange(doRender = true) {
      const me = this;
      const grid = me.grid;
      const geometry = grid.getPinnedGeometry();
      const {
        columnStart: newColumnStart,
        columnEnd: newColumnEnd,
        range: newRange
      } = me.getColumnsViewRange(geometry);

      const newRangeSet = new Set(newRange);
      const rangeSet = new Set(me.columnsViewRange);

      const columnsToAdd = [];
      const columnsToRemove = [];

      if(doRender){
        newRange.forEach(newColumnIndex => {
          const column = grid.columns[newColumnIndex];
          if (!column.hidden && !rangeSet.has(newColumnIndex) && !grid.isPinnedColumnIndex(newColumnIndex)){
            columnsToAdd.push(newColumnIndex);
          }
        });

        rangeSet.forEach(columnIndex => {
          if(!newRangeSet.has(columnIndex) && !geometry.left.includes(columnIndex) &&
            !geometry.right.includes(columnIndex)){
            columnsToRemove.push(columnIndex);
          }
        });
      }

      // Pinned cells have a separate lifecycle from the virtual center.
      const pinnedChanges = doRender ? grid.getPinnedColumnChanges(geometry, rangeSet, newRangeSet) : null;

      me.columnsViewRange = newRange;
      me.columnViewStart = newColumnStart;
      me.columnViewEnd = newColumnEnd;
      grid.setPinnedColumnRanges(geometry);

      grid.addColumnCells(columnsToAdd);
      grid.removeColumnCells(columnsToRemove);
      if(pinnedChanges){
        grid.addColumnCells(pinnedChanges.columnsToAdd);
        grid.removeColumnCells(pinnedChanges.columnsToRemove);
      }
      if(doRender) {
        grid.syncNestedColumnHeaders();
        grid.updatePinnedHeaderControls();
      }

      return {
        columnsViewRange: me.columnsViewRange,
        columnViewStart: me.columnViewStart,
        columnViewEnd: me.columnViewEnd,
        columnsToAdd: pinnedChanges ? columnsToAdd.concat(pinnedChanges.columnsToAdd) : columnsToAdd,
        columnsToRemove: pinnedChanges ? columnsToRemove.concat(pinnedChanges.columnsToRemove) : columnsToRemove
      };
    }
    setVerticalSize() {
      const me = this;
      const grid = me.grid;
      const store = grid.store;
      const {
        filters,
        rowGroups
      } = store;

      let height;

      if (filters.length || rowGroups.length) {
        height = store.getDisplayedDataTotal() * grid.rowHeight;
      } else {
        height = store.getDataTotal() * grid.rowHeight;
      }

      me.verticalScrollSizeEl.style.height = Math.min(height, me.maxDomHeight) + 'px';

      if (me.isVerticalVisible()) {
        me.verticalScrollEl.style.display = '';
      } else {
        me.verticalScrollEl.style.display = 'none';
      }
      if(me.horizontalScrollEl) {
        const previousGutter = grid.pinnedScrollGutter;
        const wasPinned = grid.pinningActive;
        me.setHorizontalSize();

        if(grid.pinningActive && grid.flexAmount && grid.resizeDownColumnIndex === undefined &&
          grid.$flexScrollBarWidth !== undefined && grid.$flexScrollBarWidth !== grid.pinnedScrollGutter){
          grid.calcFlexColumns();
          grid.reCalcColumnsPositions();
          grid.updateWidth();
          grid.updateCellPositions();
          me.generateNewRange();
        } else if(previousGutter !== grid.pinnedScrollGutter || wasPinned !== grid.pinningActive){
          me.generateNewRange();
        }
      }
      me.calcMaxScrollTop();
      const el = me.verticalScrollContainerEl;
      me.scrollScale = height > me.maxDomHeight ?
        me.maxScrollTop / Math.max(1, el.scrollHeight - el.clientHeight) : 1;
      me.updateScrollTop();
      grid.updateVisibleHeight();
    }
    isHorizontalVisible() {
      const me = this;
      const geometry = me.grid.getPinnedGeometry();
      if(geometry.enabled) return geometry.total + geometry.gutter > geometry.viewport;
      const bodyWidth = me.grid.bodyInnerEl?.clientWidth ?? me.grid.width;
      const visibleColumnsWidth = me.grid.columns.reduce((sum, column) => {
        if (column.hidden) return sum;

        return sum + column.width;
      }, 0);

      return visibleColumnsWidth > bodyWidth;
    }
    isVerticalVisible() {
      const me = this;
      const grid = me.grid;
      const store = grid.store;
      const {
        filters,
        rowGroups
      } = store;
      const bodyHeight = grid.bodyEl.getBoundingClientRect().height;
      const rowHeight = grid.rowHeight;

      let visibleRowsHeight;

      if (filters.length || rowGroups.length) {
        visibleRowsHeight = store.getDisplayedDataTotal() * rowHeight;
      } else {
        visibleRowsHeight = store.getDataTotal() * rowHeight;
      }

      return bodyHeight < visibleRowsHeight;
    }
    setHorizontalSize() {
      const me = this;
      me.updateHorizontalScrollSize();

      if (!me.isHorizontalVisible()) {
        me.horizontalScrollEl.style.display = 'none';
      } else {
        me.horizontalScrollEl.style.display = '';
      }
      me.grid.updatePinnedDividers();
    }
    calcViewRange() {
      const me = this;
      const geometry = me.grid.getPinnedGeometry();
      const {
        columnStart,
        columnEnd,
        range
      } = me.getColumnsViewRange(geometry);

      me.grid.setPinnedColumnRanges(geometry);
      me.columnViewStart = columnStart;
      me.columnViewEnd = columnEnd;
      me.columnsViewRange = range;
    }
    getColumnsViewRange(geometry = this.grid.getPinnedGeometry()) {
      const me = this;
      const gridWidth = me.grid.bodyInnerEl?.clientWidth || me.grid.width;
      if(geometry.enabled){
        const start = me.scrollLeft + geometry.leftWidth;
        const end = start + geometry.centerWidth + geometry.gutter;
        const center = [];
        let columnPastWidth = geometry.leftWidth;
        let previousIndex;

        const firstIndex = geometry.left.length ? geometry.left[geometry.left.length - 1] + 1 : 0;

        for(let i = firstIndex, iL = me.grid.columns.length; i < iL; i++){
          const column = me.grid.columns[i];

          if(column.hidden || column.pinned) continue;

          // Use one overscan column on each side, without scanning the full center.
          if(columnPastWidth + column.width > start && columnPastWidth < end){
            if(!center.length && previousIndex !== undefined) center.push(previousIndex);
            center.push(i);
          } else if(center.length && columnPastWidth >= end){
            center.push(i);
            break;
          }

          previousIndex = i;
          columnPastWidth += column.width;
        }

        return {
          columnStart: center[0],
          columnEnd: center[center.length - 1],
          range: center
        };
      }

      let columnStart;
      let columnEnd;
      let range = [];

      let columnPastWidth = 0;

      for (let i = 0; i < me.grid.columns.length; i++) {
        const column = me.grid.columns[i];

        if (column.hidden) continue;

        if (columnStart === undefined && columnPastWidth <= me.scrollLeft && (columnPastWidth + column.width) > me.scrollLeft) {
          columnStart = i;
        }

        if (columnStart !== undefined) range.push(i);

        if (columnEnd === undefined && columnPastWidth <= me.scrollLeft + gridWidth && columnPastWidth + column.width >= me.scrollLeft + gridWidth) {
          const nextColumn = me.grid.columns[i + 1];
          if (nextColumn) {
            columnEnd = i + 1;
            range.push(i + 1);
          } else {
            columnEnd = i;
          }

          break;
        }

        columnPastWidth += column.width;
      }

      if (columnEnd === undefined) {
        columnEnd = me.grid.columns.length - 1;
      }

      return {
        columnStart,
        columnEnd,
        range
      };
    }
    calcScrollBarWidth() {
      this.scrollBarWidth = this.getScrollbarWidth();
    }
    getScrollbarWidth() {
      const body = document.body;
      const el = div([],{
        width: '100px',
        height: '100px',
        opacity: '0',
        overflow: 'scroll',
        msOverflowStyle: 'scrollbar', // needed for WinJS apps
        position: 'absolute'
      });
      body.appendChild(el);

      let width = el.offsetWidth - el.clientWidth;

      el.parentNode && el.parentNode.removeChild(el);

      if (width === 0) {
        this.isDomInvisibleScrollbar = width === 0;
        width = 16;
      }

      return width;
    }
    initResizeObserver(){
      const me = this;
      const grid = me.grid;

      me.resizeObserver = new ResizeObserver((entries) => {
        if (!Array.isArray(entries) || !entries.length) return;

        if(grid.resizeDownColumnIndex === undefined && grid.checkSize()){
          grid.calcFlexColumns();
          me.updateSize();
          const scrollTop = me.scrollTop;
          me.setVerticalSize();
          if(scrollTop !== me.scrollTop){
            grid.renderVisibleRows();
            grid.removeNotNeededRows();
          }
        }
      });

      me.resizeObserver.observe(me.grid.sideBarHostEl || me.grid.containerEl);
    }
    updateSize(){
      const me = this;
      const grid = me.grid;

      const changedBufferedRows = me.calcVisibleRows();
      me.generateNewRange();
      grid.reCalcColumnsPositions();
      grid.updateWidth();
      grid.updateCellPositions();
      me.generateNewRange();

      changedBufferedRows && grid.renderVisibleRows();
    }
    isColumnVisible(checkColumn){
      const me = this;

      if (!checkColumn) return false;

      const columnIndex = me.grid.columnsIdIndexMap.get(checkColumn.id);
      if(me.grid.isPinnedColumnIndex(columnIndex)) return true;

      for(let i = 0, iL = me.columnsViewRange.length;i<iL;i++){
        const columnIndex = me.columnsViewRange[i];
        const column = me.grid.columns[columnIndex];

        if (column.id === checkColumn.id) return true;
      }

      return false;
    }
  }

  Fancy.Scroller = Scroller;
})();
