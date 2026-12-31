(() => {
  const {
    ANIMATE_CELLS_POSITION,
    COLUMN_DRAGGING,
    FAKE_COLUMN_CELL_DRAGGING,
    FAKE_COLUMN_CELL_DRAGGING_ALLOW,
    FAKE_COLUMN_CELL_DRAGGING_DENY,
    SVG_ITEM,
    SVG_BLOCK,
    SVG_GROUP,
    SVG_DRAG
  } = Fancy.cls;

  const OFFSET_DRAG_CELL = 10;
  const { span, div, EL } = Fancy;

  /**
   * @mixin GridMixinColumnDrag
   */
  const GridMixinColumnDrag = {
    onColumnDragMouseMove(event){
      const me = this;

      if(me.columnDragging){
        clearTimeout(me.$columnDragTimer);
        const columnDragging = me.columnDragging;
        const dragColumnCellEl = EL(columnDragging.dragColumnCellEl);
        const {
          pageX,
          pageY
        } = event;

        dragColumnCellEl.prop('left', (pageX - OFFSET_DRAG_CELL) + 'px');
        dragColumnCellEl.prop('top', (pageY - OFFSET_DRAG_CELL) + 'px');

        if(me.rowGroupBar && me.isCursorInRowGroupBar(event, columnDragging.rowGroupBarElRect)){
          me.clearColumnPinDropPreview();
          if(!columnDragging.inBar){
            columnDragging.inBar = true;
            let isColumnPresentedInRowGroupBar = false;

            me.rowGroupBarItemColumns?.forEach(column => {
              if(column.title === columnDragging.column.title){
                isColumnPresentedInRowGroupBar = true;
              }
            });

            if((isColumnPresentedInRowGroupBar && !columnDragging.dragItemFromRowGroupBar) || columnDragging.column.$isRowGroupColumn){
              dragColumnCellEl.cls(FAKE_COLUMN_CELL_DRAGGING_DENY);
              dragColumnCellEl.removeCls(FAKE_COLUMN_CELL_DRAGGING_ALLOW);
            } else {
              dragColumnCellEl.cls(FAKE_COLUMN_CELL_DRAGGING_ALLOW);
              dragColumnCellEl.removeCls(FAKE_COLUMN_CELL_DRAGGING_DENY);

              if(!columnDragging.dragItemFromRowGroupBar){
                me.onRowGroupBarMouseEnter(event);
                me.hideColumn(me.columnDragging.column, true);
              }
            }

            columnDragging.rowGroupBarItemsRect = me.getRowGroupBarItemsRect();
          } else {
            const cursorInRowGroupBarItem = me.isCursorInAnotherRowGroupBarItem(event, columnDragging.rowGroupBarItemsRect);
            const activeRowGroupIndex = Number(me.activeRowGroupBarItemEl.getAttribute('row-group-order-index'));
            if(cursorInRowGroupBarItem !== undefined && cursorInRowGroupBarItem !== activeRowGroupIndex){
              me.changeRowGroupBarItemOrder(activeRowGroupIndex, cursorInRowGroupBarItem);
            }
          }
        } else if(columnDragging.inBar) {
          delete columnDragging.inBar;

          if(columnDragging.dragItemFromRowGroupBar){
            dragColumnCellEl.removeCls(FAKE_COLUMN_CELL_DRAGGING_ALLOW, FAKE_COLUMN_CELL_DRAGGING_DENY);
            dragColumnCellEl.cls(FAKE_COLUMN_CELL_DRAGGING_ALLOW);
          } else {
            if (!dragColumnCellEl.containCls(FAKE_COLUMN_CELL_DRAGGING_DENY)) {
              me.showColumn(columnDragging.column, true);
              me.onRowGroupBarMouseLeave(event);
            }
            dragColumnCellEl.removeCls(FAKE_COLUMN_CELL_DRAGGING_ALLOW, FAKE_COLUMN_CELL_DRAGGING_DENY);
          }
        } else {
          me.updateColumnPinDropPreview(event);
          me.$columnDragTimer = setTimeout(() => me.onColumnDragging(event), 50);
        }
      } else {
        me.isEditing && me.hideActiveEditor();

        const deltaX = Math.abs(event.pageX - me.columnDragDownX);
        const deltaY = Math.abs(event.pageY - me.columnDragDownY);

        if(deltaX > me.deltaStartColumnDrag || deltaY > me.deltaStartColumnDrag){
          const column = me.columnDragMouseDownColumn;

          me.columnDragging = {
            column,
            dragColumnCellEl: me.createDragColumnCellEl(column)
          };

          if(me.rowGroupBar) (me.columnDragging.rowGroupBarItemsRect = me.getRowGroupBarItemsRect());

          me.gridEl.classList.add(COLUMN_DRAGGING);

          if(me.rowGroupBar) (me.columnDragging.rowGroupBarElRect = me.getRowGroupBarElRect());
        }
      }
    },
    createDragColumnCellEl(column){
      const cell = div([FAKE_COLUMN_CELL_DRAGGING, 'fg-theme-' + this.theme], { pointerEvents: 'none' });

      const textEl = span();
      textEl.innerHTML = column.title;

      const svgGroup = Fancy.svg.group;
      const groupLogoEl = span([SVG_ITEM, SVG_GROUP]);
      groupLogoEl.innerHTML = svgGroup;

      const dragSvgEl = span([SVG_ITEM, SVG_DRAG]);
      dragSvgEl.innerHTML = Fancy.svg.groupCellDrag;

      const blockSvgEl = span([SVG_ITEM, SVG_BLOCK]);
      blockSvgEl.innerHTML = Fancy.svg.block;

      cell.append(blockSvgEl, groupLogoEl, dragSvgEl, textEl);
      document.body.appendChild(cell);

      return cell;
    },
    isCursorInRowGroupBar({ pageX, pageY }, barRect){
      return pageX < barRect.bottomX && pageX > barRect.x && pageY < barRect.rightY && pageY > barRect.y;
    },
    isCursorInAnotherRowGroupBarItem({ pageX }, barItemsRect){
      if(barItemsRect.length === 0) return;

      for(let i = 0, iL = barItemsRect.length;i<iL;i++){
        const itemRect = barItemsRect[i];

        if(pageX > itemRect.x && pageX < itemRect.rightX) return i;
      }

      if(pageX < barItemsRect[0].x) return 0;
      if(pageX > barItemsRect[barItemsRect.length - 1].rightX) return barItemsRect.length - 1;
    },
    isCursorInAnotherColumn({ pageX, clientX }){
      const me = this;
      const headerRect = me.headerEl.getBoundingClientRect();
      const columnsViewRange = me.scroller.columnsViewRange;

      const source = me.columnDragMouseDownColumn;
      if(me.pinningActive){
        if(!source?.pinned && (clientX < headerRect.left + me.pinnedLeftWidth || clientX >= headerRect.left + me.bodyInnerEl.clientWidth - me.pinnedRightWidth)) return;
        const range = source?.pinned ? me.getPinnedColumnRange(source.pinned) : columnsViewRange;
        for(const i of range){
          const c = me.columns[i];
          if((c.pinned || null) !== (source?.pinned || null)) continue;
          const rect = c.headerCellEl?.getBoundingClientRect();
          if(rect && clientX >= rect.left && clientX < rect.right) return i;
        }
        return;
      }
      pageX -= headerRect.x;
      pageX += me.scroller.scrollLeft;
      for(let i = 0, iL = columnsViewRange.length;i<iL;i++){
        const columnIndex = columnsViewRange[i];
        const column = me.columns[columnIndex];
        if(pageX >= column.left && pageX <= column.left + column.width) return columnIndex;
      }
    },
    getColumnPinDropTarget(event) {
      const me = this, source = me.columnDragMouseDownColumn;
      if(!source || source.type === 'order' || source.draggable === false) return;
      if(me.columnDragging?.inBar) return;
      const rect = me.headerEl.getBoundingClientRect();
      const x = event.clientX - rect.left;
      // Only pin when released within the header, not when dragging out of the grid.
      if(event.clientY < rect.top || event.clientY > rect.bottom || x < 0 || x >= rect.width) return;
      const g = me.getPinnedGeometry();
      const left = g.leftWidth || 24;
      const right = g.rightWidth || 24;
      const rightStart = g.viewport - right;
      let side = x < left ? 'left' : x >= rightStart ? 'right' : null;
      const previous = source.pinned || null;
      if(side === previous) return;

      // Leave at least a usable center; never silently disable active pinning
      // because of a drag that overfills the pinned areas.
      if(side) {
        const pins = me.columns.filter(c => !c.hidden && c !== source && c.pinned);
        const pinnedWidth = pins.reduce((n,c)=>n+c.width,0) + source.width;
        const gutter = me.scroller.isVerticalVisible() ? me.scroller.scrollBarWidth : 0;
        if(pinnedWidth + gutter + 48 > g.viewport) return;
      }

      let target, after = false;
      for(const i of me.getRenderedColumnIndexes()) {
        const c = me.columns[i];
        if(c === source || c.hidden || (c.pinned || null) !== side) continue;
        const cell = c.headerCellEl;
        const r = cell?.getBoundingClientRect();
        if(r && event.clientX >= r.left && event.clientX < r.right) {
          target = c;
          after = event.clientX >= (r.left + r.right) / 2;
          break;
        }
      }
      const start = side === 'left' ? 0 : side === 'right' ? rightStart : g.leftWidth;
      const end = side === 'left' ? left : side === 'right' ? g.viewport : g.viewport - g.rightWidth;
      return { side, target, after, start, end };
    },
    updateColumnPinDropPreview(event) {
      const target = this.getColumnPinDropTarget(event);
      if(!target) return this.clearColumnPinDropPreview();
      let el = this.$pinDropPreview;
      if(!el) {
        el = div('fg-column-pin-drop-preview', {
          position: 'absolute', pointerEvents: 'none',
          backgroundColor: 'rgba(80, 125, 185, 0.12)',
          boxShadow: 'inset 0 0 0 1px rgba(80, 125, 185, 0.85)',
          zIndex: '500'
        });
        el.setAttribute('aria-hidden', 'true');
        this.gridEl.appendChild(el);
        this.$pinDropPreview = el;
      }
      el.style.left = this.headerEl.offsetLeft + target.start + 'px';
      el.style.top = this.headerEl.offsetTop + 'px';
      el.style.height = this.headerEl.clientHeight + 'px';
      el.style.width = Math.max(0, target.end - target.start) + 'px';
    },
    clearColumnPinDropPreview() {
      this.$pinDropPreview?.remove();
      delete this.$pinDropPreview;
    },
    finishColumnDrag(event){
      const me = this;

      clearTimeout(me.$columnDragTimer);
      delete me.$columnDragTimer;

      const target = me.columnDragging && me.getColumnPinDropTarget(event);

      me.clearColumnPinDropPreview();

      if(target){
        me.moveColumnToPinRegion(me.columnDragMouseDownColumn, target.side, target.target, target.after);
        return;
      }

      if(!me.columnDragging || me.columnDragging.inBar) return;

      const rect = me.headerEl.getBoundingClientRect();

      if(event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;

      me.onColumnDragging(event, true);
    },
    onColumnDragging(event, finish = false){
      const me = this;

      if(!me.columnDragMouseDownColumn || !me.columnDragging || (me.animatingColumnsPosition && !finish) || me.columnDragging.inBar || me.getColumnPinDropTarget(event)) return;

      const cursorInColumnIndex = me.isCursorInAnotherColumn(event);

      if(cursorInColumnIndex !== undefined && me.columnDragMouseDownColumnIndex !== cursorInColumnIndex){
        if(me.columns[cursorInColumnIndex]?.type === 'order') return;

        me.moveColumn(me.columnDragMouseDownColumnIndex, cursorInColumnIndex);
        me.columnDragMouseDownColumnIndex = cursorInColumnIndex;
      }
    },
    moveColumn(columnIndex, toIndex){
      const me = this;
      if(me.nestedColumnHeaders || me.columns.some(column => column.pinned)){
        const column = me.columns[columnIndex], target = me.columns[toIndex];
        if(!column || !target || (column.pinned || null) !== (target.pinned || null)) return;
        const ordered = me.columns.slice();
        ordered.splice(columnIndex, 1);
        ordered.splice(toIndex, 0, column);
        me.applyPinnedColumnOrder(ordered);
        return;
      }

      me.animatingColumnsPosition = true;
      me.gridEl.classList.add(ANIMATE_CELLS_POSITION);

      const columnsViewRange = me.scroller.columnsViewRange;

      const reRenderColumns = [];

      if(columnsViewRange.length > 1){
        if(columnIndex > columnsViewRange.at(-1)){
          const lastColumnIndexInViewRange = me.scroller.columnsViewRange.at(-1);
          me.removeColumnCells([lastColumnIndexInViewRange]);
          reRenderColumns.push(toIndex);
        }

        if(toIndex > columnsViewRange.at(-1) && columnIndex >= columnsViewRange[0]){
          me.removeColumnCells([columnIndex]);
          const lastColumnIndexInViewRange = me.scroller.columnsViewRange.at(-1);
          reRenderColumns.push(lastColumnIndexInViewRange);
        }

        if(columnIndex < columnsViewRange[0] && me.isColumnIndexInViewRange(toIndex)) {
          const firstColumnIndexInViewRange = me.scroller.columnsViewRange[0];
          me.removeColumnCells([firstColumnIndexInViewRange]);
          reRenderColumns.push(toIndex);
        }

        if(toIndex < columnsViewRange[0] && me.isColumnIndexInViewRange(columnIndex)){
          const firstColumnIndexInViewRange = me.scroller.columnsViewRange[0];
          me.removeColumnCells([columnIndex]);
          reRenderColumns.push(firstColumnIndexInViewRange);
        }
      }

      const column = me.columns.splice(columnIndex, 1)[0];

      me.columns.splice(toIndex, 0, column);
      let oldOrders = [];

      me.reSetVisibleHeaderColumnsIndex();
      if(columnIndex<toIndex){
        for(let i=columnIndex, iL = toIndex;i<=iL;i++) oldOrders.push(i);

        const removedIndex = oldOrders.shift();
        oldOrders.push(removedIndex);

        me.reSetVisibleBodyColumnsIndex(columnIndex, toIndex, oldOrders);
      } else {
        for(let i=toIndex, iL=columnIndex;i<=iL;i++) oldOrders.push(i);

        const removedIndex = oldOrders.pop();
        oldOrders.unshift(removedIndex);

        me.reSetVisibleBodyColumnsIndex(toIndex, columnIndex, oldOrders);
      }

      me.reSetColumnsIdIndexMap();
      me.scroller.generateNewRange(false);
      me.reCalcColumnsPositions();
      me.updateCellPositions();

      reRenderColumns.length && me.addColumnCells(reRenderColumns);

      clearTimeout(me.$columnMoveTimer);
      me.$columnMoveTimer = setTimeout(() => {
        me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
        delete me.animatingColumnsPosition;
        delete me.$columnMoveTimer;
      }, 300);
    }
  };

  Object.assign(Grid.prototype, GridMixinColumnDrag);
})();
