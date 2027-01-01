(() => {
  const { ROW_GROUP, ROW_GROUP_CELL_AMOUNT } = Fancy.cls;

  /**
   * @mixin GridMixinRowGroup
   */
  const GridMixinRowGroup = {
    toggleExpand(group) {
      const me = this;

      me.beforeGrouping();

      if (me.grouping) return;

      me.store.toggleExpand(group);

      me.afterGrouping();
    },
    expand(group) {
      const me = this;
      const store = me.store;

      if (me.grouping) return;
      if (store.expandedGroups[group]) return false;

      me.beforeGrouping();

      me.grouping = true;

      if(store.filters.length){
        store.expandForFiltering(group);
      } else {
        store.expand(group);
      }

      me.updateRowGroupCellExpandedCls(group);
      me.afterGrouping();
    },
    expandAll() {
      const me = this;

      me.beforeGrouping();

      if (me.grouping) return;

      me.grouping = true;

      me.store.expandAll();

      me.updateAllRowGroupCellsExtendedCls();
      me.afterGrouping();
    },
    collapse(group) {
      const me = this;
      const store = me.store;

      if (me.grouping) return;

      if (!store.expandedGroups[group]) return false;

      me.beforeGrouping();

      me.grouping = true;

      if(store.filters.length){
        store.collapseForFiltering(group);
      } else {
        store.collapse(group);
      }

      me.updateRowGroupCellExpandedCls(group);
      me.afterGrouping();
    },
    collapseAll() {
      const me = this;

      me.beforeGrouping();

      if (me.grouping) return;

      me.grouping = true;

      me.store.collapseAll();

      me.updateAllRowGroupCellsExtendedCls();
      me.afterGrouping();
    },
    beforeGrouping(){
      const me = this;

      me.isEditing && me.hideActiveEditor();
      me.activeCell && me.clearActiveCell();
    },
    afterGrouping() {
      const me = this;
      const scroller = me.scroller;

      scroller.calcMaxScrollTop();
      scroller.updateScrollTop();
      scroller.calcViewRange();
      scroller.setVerticalSize();
      scroller.updateHorizontalScrollSize();
      me.updateVisibleHeight();

      me.renderVisibleRowsAfterGrouping();
      me.store.memorizePrevRowIndexesMap();
    },
    renderVisibleRowsAfterGrouping() {
      const me = this;
      const startRow = me.scroller.getStartRow();
      const endRow = me.scroller.getEndRow();
      const newExpendedRowEls = [];

      me.actualRowsIdSet = new Set();

      let i = startRow;

      for (; i < endRow; i++) {
        const item = me.store.getItemByRowIndex(i);

        if (!item) {
          console.warn(`FG-Grid: Item with index equals to ${i} does not exist`);
        } else {
          if (!me.renderedRowsIdMap.has(item.id)) {
            //me.renderRowOnPrevPosition(item, true);
            //me.renderRowOnPrevPosition(item);
            if (item.$isGroupRow) {
              newExpendedRowEls.push(me.renderRowGroup(i, item, {
                'z-index': 0,
                opacity: 0
              }));
            } else {
              newExpendedRowEls.push(me.renderRow(i, item, {
                'z-index': 0,
                opacity: 0
              }));
            }
          }

          me.actualRowsIdSet.add(item.id);
        }
      }

      const itemsToRemove = [];

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          me.renderedRowsIdMap.forEach((rowEl, id) => {
            const item = me.store.getItemById(id);
            if (!item) { me.removeDomRowById(id); return; }

            if (!me.actualRowsIdSet.has(item.id)) itemsToRemove.push(item);

            me.updateRowPosition(item);
            me.fakeRowPosition(item);
          });

          itemsToRemove.forEach(item => {
            const rowEl = me.renderedRowsIdMap.get(item.id);
            if (!rowEl) return;
            rowEl.style.zIndex = '0';
            rowEl.style.opacity = '0';
          });

          clearTimeout(me.timeOutRemoveRows);

          newExpendedRowEls.forEach(rowEl => {
            rowEl.style.opacity = 1;
          });

          me.timeOutRemoveRows = setTimeout(() => {
            itemsToRemove.forEach(item => { if (!me.actualRowsIdSet.has(item.id)) me.removeDomRowById(item.id); });
            me.store.releaseRetiredView?.();

            newExpendedRowEls.forEach(rowEl => {
              rowEl.style['z-index'] = '';
              rowEl.style.opacity = '';
            });

            me.grouping = false;
          }, 500);
        });
      });
    },
    updateRowGroupAmount() {
      const me = this;
      const store = me.store;
      const filters = store.filters;
      const rowAmounts = me.bodyEl.querySelectorAll(`.${ROW_GROUP_CELL_AMOUNT}`);

      rowAmounts.forEach(amountEl => {
        const row = amountEl.closest(`.${ROW_GROUP}`);
        const $rowGroupValue = row.getAttribute('row-group').replaceAll('-', '/').replaceAll('$', '-');
        const groupDetail = filters.length? store.groupDetailsForFiltering[$rowGroupValue]:store.groupDetails[$rowGroupValue];

        //if(filters.length || !groupDetail){
        if(!groupDetail) return;

        let amount = ` (${groupDetail.amount})`;
        const domAmount = Number(amountEl.innerHTML);

        if(domAmount !== groupDetail.amount){
          amountEl.innerHTML = amount;
        }
      });
    },
    updateRowGroupAggregations(){
      const me = this;
      const store = me.store;
      const filters = store.filters;

      // Aggregations work only for rowGroupType equals to 'column'
      if(me.rowGroupType === 'row') return;

      store.aggregations.forEach(ag => {
        const rowGroups = me.bodyEl.querySelectorAll(`.${ROW_GROUP}`);
        rowGroups.forEach(row => {
          const $rowGroupValue = row.getAttribute('row-group').replaceAll('-', '/').replaceAll('$', '-');
          const groupDetail = filters.length? store.groupDetailsForFiltering[$rowGroupValue]:store.groupDetails[$rowGroupValue];

          // Group was removed because all children were removed
          if(!groupDetail) return;

          const oldCell = row.querySelector(`div[col-id="${ag.index}"]`);
          const columnIndex = Number(oldCell.getAttribute('col-index'));
          const rowIndex = row?.getAttribute('row-index');

          const newCell = me.createCellGroupTypeColumn(rowIndex, groupDetail, columnIndex);
          if(oldCell.innerHTML != newCell.innerHTML){
            oldCell.remove();
            row.appendChild(newCell);
          }
        });
      });
    },
    getRowGroups(){
      return [...this.store.rowGroups];
    },
    setRowGroups(indices){
      const me = this;

      if(!Array.isArray(indices) || me.grouping || me.columnDragging) return false;
      const next = [...new Set(indices)];
      const candidates = next.map(index => me.getColumn(index));
      if(candidates.some(column => !column || column.index === undefined || column.$isRowGroupColumn || column.type === 'order' || column.rowGroupable === false || column.getter)) return false;
      const previous = me.store.rowGroups.slice();
      if(previous.length === next.length && previous.every((index, i) => index === next[i])) return true;
      const nextSet = new Set(next),
        previousSet = new Set(previous);
      const visibility = me.$rowGroupVisibilityBeforeGroup ||= new Map();
      const projectedVisible = me.columns.some(column => {
        if(column.$isRowGroupColumn || nextSet.has(column.index)) return false;
        if(column.type === 'order' && me.rowGroupType !== 'column' && next.length) return false;
        return previousSet.has(column.index) ? !visibility.get(column.index) : !column.hidden;
      });
      if(!projectedVisible && (me.rowGroupType !== 'column' || !next.length)) return false;

      // If the set is unchanged, only the hierarchy and GroupBar order change.
      // Keep headers, filter fields, scroll position and bar nodes intact.
      if(previous.length === next.length && next.every(index => previousSet.has(index))){
        me.beforeGrouping();
        candidates.forEach((column, index) => column.rowGroupOrder = index);
        me.syncRowGroupBarOrder(candidates);
        me.reConfigRowGroups(next);
        return true;
      }

      // The grouping engine remains the original Store. Rebuild only the visible grid
      // DOM when the generated group column or the hidden-column set changes.
      me.beforeGrouping();
      me.destroyHeaderCellMenuList();
      me.terminateVisibleRows();
      me.columns.forEach(column => {
        column.filterField?.destroy();
        me.clearColumFromLinks(column);
      });
      me.headerInnerContainerEl.replaceChildren();
      me.filterBarInnerContainerEl?.replaceChildren();
      if(me.nestedHeaderContainerEl){
        me.nestedHeaderContainerEl.replaceChildren();
        me.nestedHeaderCells = new Map();
      }

      previous.forEach(index => {
        if(nextSet.has(index)) return;
        const column = me.getColumn(index);
        if(!column) return;
        column.hidden = !!visibility.get(index);
        delete column.rowGroup;
        delete column.rowGroupOrder;
        visibility.delete(index);
      });
      candidates.forEach((column, index) => {
        if(!previousSet.has(column.index)) visibility.set(column.index, !!column.hidden);
        column.hidden = true;
        column.rowGroup = true;
        column.rowGroupOrder = index;
      });

      if(me.rowGroupType === 'column'){
        const generated = me.$rowGroupColumn;
        if(generated){
          const index = me.columns.indexOf(generated);
          if(next.length) generated.hidden = false;
          if(next.length && index === -1){
            const at = me.columns[0]?.type === 'order' ? 1 : 0;
            generated.hidden = false;
            me.columns.splice(at, 0, generated);
            me.columnIdsMap.set(generated.id, generated);
          } else if(!next.length && index !== -1){
            me.columns.splice(index, 1);
            me.columnIdsMap.delete(generated.id);
          }
        }
      } else if(me.columnOrder){
        me.columnOrder.hidden = !!next.length;
      }

      me.syncRowGroupBarOrder(candidates);
      me.gridEl.classList.toggle(Fancy.cls.ROW_GROUPING, !!next.length);
      me.store.aggregations = me.columns.filter(column => column.agFn && column.index !== undefined).map(column => ({
        index: column.index,
        fn: column.agFn
      }));

      me.columns = me.orderPinnedColumns(me.columns);
      me.reSetColumnsIdIndexMap();
      if(me.flexAmount) me.calcFlexColumns();
      me.reCalcColumnsPositions();
      const scroller = me.scroller;
      const oldLeft = scroller.scrollLeft;
      me.updateWidth();
      const geometry = me.getPinnedGeometry();
      scroller.horizontalScrollContainerEl.scrollLeft = oldLeft;
      scroller.scrollLeft = scroller.horizontalScrollContainerEl.scrollLeft;
      me.headerEl.scrollLeft = scroller.scrollLeft;
      me.bodyInnerEl.scrollLeft = scroller.scrollLeft;
      if(me.filterBarEl) me.filterBarEl.scrollLeft = scroller.scrollLeft;
      scroller.calcViewRange();
      me.updatePinnedLayout(geometry);
      me.renderVisibleHeaderCells();
      if(me.filterBar) me.renderVisibleFilterBarCells();
      me.updatePinnedHeaderControls();
      me.reConfigRowGroups(next);
      return true;
    },
    syncRowGroupBarOrder(columns){
      const me = this;

      if(!me.rowGroupBarEl) return;

      const oldItems = new Map((me.rowGroupBarItemColumns || []).map((column, i) => [column.index, me.rowGroupBarItems[i]]));
      const first = new Map();
      oldItems.forEach((item, index) => {
        first.set(index, item.getBoundingClientRect().left);
        item.$groupOrderAnimation?.cancel();
      });
      const keep = new Set(columns.map(column => column.index));
      oldItems.forEach((item, index) => {
        if(!keep.has(index)) item.remove();
      });
      me.rowGroupBarItems = [];
      me.rowGroupBarItemColumns = [];
      columns.forEach((column, position) => {
        const item = oldItems.get(column.index) || me.generateRowGroupBarItemEl(column);
        if(me.rowGroupBarSeparator){
          const selector = '.' + Fancy.cls.SVG_CHEVRON_RIGHT;
          const separator = item.querySelector(selector);
          if(position === 0) separator?.remove();
          else if(!separator){
            const el = Fancy.span([Fancy.cls.SVG_ITEM, Fancy.cls.SVG_CHEVRON_RIGHT]);
            el.innerHTML = Fancy.svg.chevronRight;
            item.prepend(el);
          }
        }
        me.rowGroupBarItems.push(item);
        me.rowGroupBarItemColumns.push(column);
        me.rowGroupBarEl.appendChild(item);
      });
      me.reSetRowGroupOrderIndex();
      delete me.activeRowGroupBarItemEl;
      me.rowGroupBarEmptyTextEl.style.setProperty('display', columns.length ? 'none' : '');
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        columns.forEach((column, index) => {
          const item = me.rowGroupBarItems[index];
          const delta = first.get(column.index) - item.getBoundingClientRect().left;
          if(Number.isFinite(delta) && delta && item.animate){
            item.$groupOrderAnimation = item.animate([{
              transform: 'translateX(' + delta + 'px)'
            }, {
              transform: 'translateX(0)'
            }], {
              duration: 210,
              easing: 'cubic-bezier(.2,.8,.2,1)'
            });
          }
        });
      }
    },
    reConfigRowGroups(rowGroups){
      const me = this;

      const store = me.store;
      const scroller = me.scroller;

      me.grouping = true;

      me.terminateVisibleRows();

      if(rowGroups === undefined){
        rowGroups = [];
        if(me.rowGroupBarItemColumns?.length !== undefined){
          me.rowGroupBarItemColumns.forEach(column => {
            rowGroups.push(column.index);
          });
        } else {
          rowGroups = store.rowGroups;
        }
      }

      store.reConfigRowGroups(rowGroups);

      scroller.calcMaxScrollTop();
      scroller.updateScrollTop();
      scroller.calcViewRange();
      scroller.setVerticalSize();
      scroller.updateHorizontalScrollSize();
      me.updateVisibleHeight();

      scroller.calcVisibleRows();

      me.renderVisibleRows();
      store.memorizePrevRowIndexesMap();
      store.releaseRetiredView?.();

      me.grouping = false;
    }
  };

  Object.assign(Grid.prototype, GridMixinRowGroup);
})();
