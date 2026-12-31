(() => {
  const { ANIMATE_CELLS_POSITION } = Fancy.cls;

  /**
   * @mixin GridMixinColumnPinning
   */
  const GridMixinColumnPinning = {
    orderPinnedColumns(columns){
      const left = [];
      const center = [];
      const right = [];

      columns.forEach(column => {
        switch(column.pinned){
          case 'left':
            left.push(column);
            break;
          case 'right':
            right.push(column);
            break;
          default:
            center.push(column);
        }
      });

      return left.concat(center, right);
    },
    isSamePinnedColumnRange(oldRange, newRange){
      if(!oldRange || oldRange.length !== newRange.length) return false;

      for(let i = 0, iL = oldRange.length; i < iL; i++){
        if(oldRange[i] !== newRange[i]) return false;
      }

      return true;
    },
    setPinnedColumnRanges(geometry){
      const me = this;

      if(!me.isSamePinnedColumnRange(me.pinnedLeftColumns, geometry.left)){
        me.pinnedLeftColumns = geometry.left;
      }

      if(!me.isSamePinnedColumnRange(me.pinnedRightColumns, geometry.right)){
        me.pinnedRightColumns = geometry.right;
      }
    },
    getPinnedColumnRange(side){
      return side === 'left' ? this.pinnedLeftColumns : this.pinnedRightColumns;
    },
    isPinnedColumnIndex(columnIndex){
      const me = this;

      return me.pinnedLeftColumns.includes(columnIndex) || me.pinnedRightColumns.includes(columnIndex);
    },
    getRenderedColumnIndexes(){
      const me = this;
      const range = me.scroller.columnsViewRange;

      if(!me.pinnedLeftColumns.length && !me.pinnedRightColumns.length) return range;

      // For operations that explicitly affect ALL rendered columns, not row rendering.
      return me.pinnedLeftColumns.concat(range, me.pinnedRightColumns);
    },
    getPinnedColumnChanges(geometry, oldCenter, newCenter){
      const me = this;
      const oldLeft = me.pinnedLeftColumns;
      const oldRight = me.pinnedRightColumns;
      const newLeft = geometry.left;
      const newRight = geometry.right;
      if(me.isSamePinnedColumnRange(oldLeft, newLeft) &&
        me.isSamePinnedColumnRange(oldRight, newRight)) return;

      const columnsToAdd = [];
      const columnsToRemove = [];

      // A column that moves between regions keeps its existing elements.
      const collect = (oldRange, newRange) => {
        newRange.forEach(columnIndex => {
          if(!oldCenter.has(columnIndex) && !oldLeft.includes(columnIndex) &&
            !oldRight.includes(columnIndex)){
            columnsToAdd.push(columnIndex);
          }
        });

        oldRange.forEach(columnIndex => {
          if(!newCenter.has(columnIndex) && !newLeft.includes(columnIndex) &&
            !newRight.includes(columnIndex)){
            columnsToRemove.push(columnIndex);
          }
        });
      };

      collect(oldLeft, newLeft);
      collect(oldRight, newRight);

      return {
        columnsToAdd,
        columnsToRemove
      };
    },
    insertPinnedRowGroupColumn(){
      const me = this;
      const column = me.$rowGroupColumn;
      const columns = me.columns.slice();
      const columnIndex = columns[0]?.type === 'order' ? 1 : 0;

      delete column.hidden;
      columns.splice(columnIndex, 0, column);
      me.columnIdsMap.set(column.id, column);

      // Inserting a row-group column must not split the contiguous center.
      me.applyPinnedColumnOrder(me.orderPinnedColumns(columns));
    },
    renderPinnedRowCells(rowEl, rowIndex, side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        const cell = me.createCell(rowIndex, columns[i]);
        rowEl.appendChild(cell);
      }
    },
    renderPinnedGroupRowCells(rowEl, rowIndex, item, side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        const cell = me.createCellGroupTypeColumn(rowIndex, item, columns[i]);
        rowEl.appendChild(cell);
      }
    },
    renderPinnedHeaderCells(side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        me.appendHeaderCell(columns[i]);
      }
    },
    renderPinnedFilterBarCells(side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        me.renderFilterBarCellIfNeeded(columns[i]);
      }
    },
    updatePinnedHeaderPositions(){
      const me = this;

      const update = columns => {
        for(let i = 0, iL = columns.length; i < iL; i++){
          const columnIndex = columns[i];
          const column = me.columns[columnIndex];

          if(!column.headerCellEl) me.appendHeaderCell(columnIndex);

          column.headerCellEl.style.left = column.left + 'px';
          column.headerCellEl.style.width = column.width + 'px';

          if(column.filterCellEl){
            column.filterCellEl.style.left = column.left + 'px';
            column.filterCellEl.style.width = column.width + 'px';
          }
        }
      };

      update(me.pinnedLeftColumns);
      update(me.pinnedRightColumns);
    },
    getPinnedGeometry(viewport = this.bodyEl?.clientWidth || this.width || 0){
      const me = this;
      const left = [];
      const right = [];
      let leftWidth = 0;
      let rightWidth = 0;
      let total = 0;
      let centerCount = 0;
      let region = 0;
      let ordered = true;

      me.columns.forEach((column, index) => {
        if(column.hidden) return;

        total += column.width;

        switch(column.pinned){
          case 'left':
            if(region !== 0) ordered = false;
            left.push(index);
            leftWidth += column.width;
            break;
          case 'right':
            region = 2;
            right.push(index);
            rightWidth += column.width;
            break;
          default:
            if(region === 2) ordered = false;
            region = 1;
            centerCount++;
        }
      });

      const gutter = me.bodyEl && me.scroller?.isVerticalVisible() ? me.scroller.scrollBarWidth : 0;
      const enabled = ordered && centerCount > 0 &&
        leftWidth + rightWidth + gutter + 48 <= viewport && !!(leftWidth || rightWidth);

      return {
        enabled,
        viewport,
        left: enabled ? left : [],
        right: enabled ? right : [],
        leftWidth: enabled ? leftWidth : 0,
        rightWidth: enabled ? rightWidth : 0,
        gutter: enabled ? gutter : 0,
        centerWidth: enabled ? viewport - leftWidth - rightWidth - gutter : viewport,
        total
      };
    },
    updatePinnedLayout(geometry = this.getPinnedGeometry()){
      const me = this;

      if(!me.gridEl) return;
      me.pinnedLeftWidth = geometry.leftWidth;
      me.pinnedRightWidth = geometry.rightWidth;
      me.pinningActive = geometry.enabled;
      me.pinnedScrollGutter = geometry.gutter;
      // As in the original grid, the header spans the body scrollbar track.
      me.pinnedHeaderRight = geometry.viewport - geometry.rightWidth;
      me.updatePinnedDividers(geometry);

      if(!me.$pinStyle && !geometry.enabled) return;
      if(!me.$pinStyle){
        me.$pinStyle = document.createElement('style');
        me.gridEl.appendChild(me.$pinStyle);
      }

      const root = '#' + CSS.escape(me.id);
      let rules = '';
      let offset = 0;
      const hasFreeSpace = geometry.enabled && geometry.total + geometry.gutter < geometry.viewport;

      if(hasFreeSpace){
        rules += root + ' :is(.fg-row,.fg-row-group){width:' + (geometry.total - geometry.rightWidth) + 'px;}';
      }

      if(geometry.enabled){
        rules += root + ' .fg-pin-control-clipped {visibility:hidden !important;}';
      }
      const addRule = (column, x) => {
        const id = CSS.escape(String(column.id));
        const select = root + ' :is(.fg-header-cell,.fg-filter-bar-cell,.fg-cell,.fg-row-group-cell)[col-id="' + id + '"]';
        rules += select + ' {translate: calc(var(--fg-pin-scroll, 0px) + ' + (x - column.left) + 'px) 0; z-index: 200 !important;}';
        rules += select + '.fg-cell-active{z-index: 250 !important;}';
        rules += select + ':is(.fg-header-cell,.fg-filter-bar-cell){background-color: var(--grid-header-bg);}';
        rules += select + ':is(.fg-cell,.fg-row-group-cell):not(.fg-cell-selected):not(.fg-cell-active){background-color: inherit;}';

        if(column.pinned === 'right'){
          rules += select + '.fg-header-cell > .fg-header-cell-resize {left:0;right:auto;}';

          if(hasFreeSpace){
            rules += select + ':is(.fg-cell,.fg-row-group-cell){height:calc(100% + var(--grid-row-border-bottom-width));box-sizing:border-box;border-bottom:var(--grid-row-border-bottom-width) solid var(--grid-row-border-bottom-color);}';
          }
        }
      };

      geometry.left.forEach(index => {
        const column = me.columns[index];
        addRule(column, offset);
        offset += column.width;
      });

      offset = geometry.viewport - geometry.rightWidth;
      geometry.right.forEach(index => {
        const column = me.columns[index];
        addRule(column, offset);
        offset += column.width;
      });

      if(me.$pinStyle.textContent !== rules) me.$pinStyle.textContent = rules;
      me.updatePinnedScroll();
    },
    updatePinnedHeaderControls(){
      const me = this;

      // Hide only partial control icons at the actual pinned region boundaries.
      // The scrollbar track does not clip the header or filter bar.
      const previous = me.$clippedHeaderControls || new Set();
      const clipped = new Set();
      if(me.pinningActive && me.headerEl && me.scroller){
        const origin = me.headerEl.getBoundingClientRect().left;
        const left = me.pinnedLeftWidth;
        const right = me.pinnedHeaderRight;
        const scroll = me.headerEl.scrollLeft;
        for(const index of me.scroller.columnsViewRange){
          const column = me.columns[index];
          if(!column || column.hidden || column.pinned) continue;
          const x = column.left - scroll;
          const end = x + column.width;
          if(x >= left && end <= right) continue;
          if(end <= left || x >= right) continue; // fully covered by pinned columns or outside the header
          const headerControls = [column.elMenu, column.elFilter, column.elSortOrder, column.elSortAsc, column.elSortDesc];
          const filter = column.filterField;
          const filterControls = [filter?.elSign, filter?.elButton];
          for(const el of headerControls.concat(filterControls)){
            if(!el?.isConnected) continue;
            const rect = el.getBoundingClientRect();
            if(rect.width && (rect.left < origin + left - 0.5 || rect.right > origin + right + 0.5)){
              clipped.add(el);
            }
          }
        }
      }

      previous.forEach(el => {
        if(!clipped.has(el)) el.classList.remove('fg-pin-control-clipped');
      });

      clipped.forEach(el => {
        if(!previous.has(el)) el.classList.add('fg-pin-control-clipped');
      });

      me.$clippedHeaderControls = clipped;
    },
    updatePinnedDividers(geometry = this.getPinnedGeometry()){
      const me = this;

      if(!me.gridEl || !me.headerEl || !me.bodyEl) return;
      if(!me.$pinDividers) me.$pinDividers = {};

      const dividers = me.$pinDividers;
      const top = me.headerEl.offsetTop;
      const bottom = me.gridEl.clientHeight;
      for(const side of ['left', 'right']){
        const width = side === 'left' ? geometry.leftWidth : geometry.rightWidth;
        if(!geometry.enabled || !width){
          dividers[side]?.remove();
          delete dividers[side];
          continue;
        }
        let line = dividers[side];
        if(!line){
          line = Fancy.div(['fg-pinned-divider', 'fg-pinned-divider-' + side], {
            position: 'absolute',
            width: '1px',
            pointerEvents: 'none',
            backgroundColor: 'var(--grid-border-color)',
            zIndex: '500'
          });
          line.setAttribute('aria-hidden', 'true');
          me.gridEl.appendChild(line);
          dividers[side] = line;
        }
        const boundary = side === 'left' ? geometry.leftWidth : geometry.viewport - geometry.rightWidth;
        line.style.left = me.headerEl.offsetLeft + boundary - (side === 'left' ? 1 : 0) + 'px';
        line.style.top = top + 'px';
        line.style.height = Math.max(0, bottom - top) + 'px';
      }
    },
    updatePinnedScroll(){
      const me = this;

      if(!me.$pinStyle) return;
      me.gridEl.style.setProperty('--fg-pin-scroll', me.scroller.scrollLeft + 'px');
      // Compensation uses each viewport's REAL offset, including rounding/clamping.
      // Never use a requested scrollbar position while a viewport is still catching up.
      for(const area of [me.headerEl, me.bodyInnerEl, me.filterBarEl]){
        if(area) area.style.setProperty('--fg-pin-scroll', area.scrollLeft + 'px');
      }
      me.updatePinnedHeaderControls();
    },
    pinColumn(id, side = 'left'){
      const me = this;

      if(![null, 'left', 'right'].includes(side)) throw new TypeError('Invalid pin side');
      const column = me.getColumnById(id) || me.getColumn(id);
      if(!column) throw new Error('Unknown column: ' + id);
      if((column.pinned || null) === side) return;
      column.pinned = side;
      me.applyPinnedColumnOrder(me.orderPinnedColumns(me.columns), true);
    },
    unpinColumn(id){
      const me = this;

      me.pinColumn(id, null);
    },
    moveColumnToPinRegion(column, side, target, after = false){
      const me = this;

      if(!column || column.type === 'order') return false;
      const previousSide = column.pinned || null;
      if(previousSide === side) return false;
      const ordered = me.columns.filter(item => item !== column);
      column.pinned = side;
      let index = -1;
      if(target && (target.pinned || null) === side){
        index = ordered.indexOf(target);
        if(index !== -1 && (after || target.type === 'order')) index++;
      }
      if(index === -1){
        if(side === 'left' || (side === null && previousSide === 'left')){
          index = ordered.findIndex(column => column.pinned !== 'left');
        } else {
          index = ordered.findIndex(column => column.pinned === 'right');
        }
        if(index === -1) index = ordered.length;
      }
      ordered.splice(index, 0, column);
      me.applyPinnedColumnOrder(me.orderPinnedColumns(ordered), true);
      return true;
    },
    applyPinnedColumnOrder(columns, crossRegion = false){
      const me = this;

      // Preserve the DOM nodes shared by both virtual windows; their left transition
      // is the same animation FG-Grid uses for regular column dragging.
      const scroller = me.scroller;
      const oldColumns = me.columns;
      const oldRange = me.getRenderedColumnIndexes().slice();
      const oldVisible = oldRange.map(i => oldColumns[i]).filter(Boolean);
      me.destroyHeaderCellMenuList();
      me.clearActiveCell?.();
      me.clearSelectionRange?.();
      me.animatingColumnsPosition = true;
      const oldX = new Map();
      if(crossRegion){
        me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
        oldVisible.forEach(column => {
          if(column.headerCellEl?.isConnected) oldX.set(column, column.headerCellEl.getBoundingClientRect().left);
        });
      } else {
        me.gridEl.classList.add(ANIMATE_CELLS_POSITION);
      }
      // Commit the starting layout once before changing left coordinates.
      void me.gridEl.offsetWidth;

      me.columns = columns;
      me.reSetColumnsIdIndexMap();
      me.reCalcColumnsPositions();
      me.updateWidth();
      const geometry = me.getPinnedGeometry();
      const next = scroller.getColumnsViewRange(geometry);
      const nextRendered = geometry.left.concat(next.range, geometry.right);
      const nextVisible = new Set(nextRendered.map(index => columns[index]));

      // Remove only outgoing virtual columns using their OLD indices, before
      // updating col-index on the shared header, filter and body elements.
      me.columns = oldColumns;
      me.removeColumnCells(oldRange.filter(i => !nextVisible.has(oldColumns[i])));
      me.columns = columns;
      me.setPinnedColumnRanges(geometry);
      scroller.columnsViewRange = next.range;
      scroller.columnViewStart = next.columnStart;
      scroller.columnViewEnd = next.columnEnd;
      me.reSetVisibleHeaderColumnsIndex();

      // Row-group cells carry col-id as well; update by identity, not old range
      // positions (pinned ranges are intentionally discontiguous).
      const indices = new Map();
      columns.forEach((column, index) => {
        indices.set(String(column.id), index);
      });

      me.renderedRowsIdMap.forEach(row => {
        row.querySelectorAll(':is(.fg-cell,.fg-row-group-cell)[col-id]').forEach(cell => {
          const index = indices.get(cell.getAttribute('col-id'));
          if(index !== undefined) cell.setAttribute('col-index', index);
        });
      });
      const oldVisibleSet = new Set(oldVisible);
      me.addColumnCells(nextRendered.filter(index => !columns[index].hidden && !oldVisibleSet.has(columns[index])));
      me.updateCellPositions();
      // Crossing regions changes translate compensation as well as natural left.
      // Animate the visual difference independently of --fg-pin-scroll.
      if(crossRegion){
        const shifts = new Map();
        nextRendered.forEach(i => {
          const column = columns[i];
          if(!oldX.has(column) || !column.headerCellEl?.isConnected) return;
          const dx = oldX.get(column) - column.headerCellEl.getBoundingClientRect().left;
          if(Math.abs(dx) > 0.5) shifts.set(String(column.id), dx);
        });
        if(shifts.size){
          const elements = me.gridEl.querySelectorAll(':is(.fg-header-cell,.fg-filter-bar-cell,.fg-cell,.fg-row-group-cell)[col-id]');
          elements.forEach(el => {
            const dx = shifts.get(el.getAttribute('col-id'));
            if(dx !== undefined && el.animate) el.animate(
              [{transform: 'translateX(' + dx + 'px)', composite: 'add'},
                {transform: 'translateX(0px)', composite: 'add'}],
              {duration: 200, easing: 'ease'}
            );
          });
        }
      }

      clearTimeout(me.$pinAnimationTimer);
      me.$pinAnimationTimer = setTimeout(() => {
        me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
        delete me.animatingColumnsPosition;
        delete me.$pinAnimationTimer;
        me.updatePinnedHeaderControls();
      }, 300);
    }
  };
  Object.assign(Grid.prototype, GridMixinColumnPinning);
})();
