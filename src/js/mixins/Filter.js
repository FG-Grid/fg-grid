(() => {
  const {
    FILTER_BAR,
    FILTER_BAR_CELL,
    FILTER_BAR_INNER,
    FILTER_BAR_INNER_CONTAINER,
    FILTER_MULTIPLE
  } = Fancy.cls;

  const div = Fancy.div;

  /**
   * @mixin GridMixinFilter
   */
  const GridMixinFilter = {
    getFilterConditions(column){
      const me = this;

      if(typeof column === 'string'){
        column = me.getColumn(column);
        if(!column) return [];
      }
      const conditions = me.store.getFilterConditions();
      return column ? conditions.filter(filter => filter.column.id === column.id) : conditions;
    },
    createFilterConditionId(){
      return this.store.createFilterConditionId();
    },
    addFilterCondition(column, value, sign = '='){
      const me = this;

      const id = me.createFilterConditionId();
      return me.setFilterCondition(id, column, value, sign) ? id : null;
    },
    setFilterCondition(id, column, value, sign = '='){
      const me = this;

      if(typeof column === 'string') column = me.getColumn(column);
      if(!id || !column || !me.columns.includes(column)) return false;
      if(!['=', '!=', '==', '!==', '>', '<', 'a_', '_a', 'regex', 'empty', '!empty', '+', '-'].includes(sign)) return false;
      if(sign === 'regex'){
        try {
          new RegExp(String(value));
        } catch (error){
          return false;
        }
      }
      const conditions = me.store.getFilterConditions();
      const position = conditions.findIndex(filter => filter.id === id);
      if(position !== -1 && conditions[position].column.id !== column.id) return false;
      if(['empty', '!empty', '+', '-'].includes(sign)) value = sign;
      if(value === null || value === undefined || value === '' || Array.isArray(value) && !value.length){
        me.removeFilterCondition(id);
        return true;
      }
      const condition = {
        id,
        column,
        value: Array.isArray(value) ? [...value] : value,
        sign
      };
      if(position === -1) conditions.push(condition);
      else conditions[position] = condition;
      me.applyFilterConditions(conditions, column);
      return true;
    },
    removeFilterCondition(id){
      const me = this;

      const conditions = me.store.getFilterConditions();
      const current = conditions.find(filter => filter.id === id);
      if(!current) return false;
      me.applyFilterConditions(conditions.filter(filter => filter.id !== id), current.column);
      return true;
    },
    applyFilterConditions(conditions, column){
      const me = this;

      me.hideActiveEditor();
      const grouped = !!me.store.rowGroups.length;
      if(grouped) me.beforeGrouping();
      me.store.applyFilterConditions(conditions);
      me.syncFilterConditionColumns(column);
      if(grouped){
        me.afterGrouping();
        me.updateRowGroupAmount();
        me.updateHeaderCells();
        if(me.store.aggregations?.length) me.updateRowGroupAggregations();
      } else me.updateAfterFilter();
      me.refreshGridTools?.(false);
    },
    openFilterConditionsPanel(){
      const me = this;

      const host = me.allToolPanelHosts?.().find(host => host.sideBarActive === 'filters') ||
        me.allToolPanelHosts?.().find(host => host.sideBarTabs.includes('filters'));
      if(host){
        host.openSideBar('filters');
        return true;
      }
      return false;
    },
    syncHeaderFilterCondition(column, conditions, preserveEmpty = false){
      const field = column.filterField;
      if(!field) return;
      const count = conditions.length;
      const hasPanel = this.allToolPanelHosts?.().some(host => host.sideBarTabs.includes('filters'));
      const multiple = count > 1 && hasPanel;
      if(multiple){
        // A header FilterField edits one value. A multi-condition summary opens
        // the panel instead of silently discarding the other conditions.
        if(!field.$multipleFilterCount){
          field.closePopups();
          field.el.classList.add(FILTER_MULTIPLE);
          field.input.readOnly = true;
        }
        field.$multipleFilterCount = count;
        field.input.disabled = false;
        field.input.style.display = '';
        field.elText.style.display = 'none';
        field.elButton.style.display = 'none';
        field.input.value = this.getLangText('filterConditions', { count });
        field.input.title = this.getLangText('editFilterConditions', { count });
        field.input.setAttribute('aria-label', field.input.title);
        return;
      }
      const wasMultiple = !!field.$multipleFilterCount;
      if(wasMultiple){
        delete field.$multipleFilterCount;
        field.el.classList.remove(FILTER_MULTIPLE);
        field.input.readOnly = false;
        field.input.removeAttribute('title');
        field.input.removeAttribute('aria-label');
      }
      if(!count && preserveEmpty && !wasMultiple) return;
      field.closePopups();
      field.setFilterState(conditions.at(-1));
    },
    syncFilterConditionColumns(column, preserveEmpty = false){
      const me = this;

      const filters = me.store.getFilterConditions();
      for(const col of me.columns){
        if(column && col.id !== column.id) continue;
        const conditions = filters.filter(filter => filter.column.id === col.id);
        const last = conditions.at(-1);
        if(last) col.filters = {
          sign: last.sign,
          value: Array.isArray(last.value) ? [...last.value] : last.value
        };
        else delete col.filters;
        me.syncHeaderFilterCondition(col, conditions, preserveEmpty);
      }
    },
    renderVisibleFilterBarCells() {
      const me = this;

      me.renderPinnedFilterBarCells('left');

      let columnStart = me.scroller.columnViewStart,
        columnEnd = me.scroller.columnViewEnd;

      for (let i = columnStart; i <= columnEnd; i++) {
        me.renderFilterBarCellIfNeeded(i);
      }

      me.renderPinnedFilterBarCells('right');
    },
    renderFilterBarCellIfNeeded(columnIndex){
      const me = this;
      const column = me.columns[columnIndex];

      if(column.hidden) return;

      if(column.filterCellEl && column.filter && !column.filterField){
        column.filterCellEl.remove();
        delete column.filterCellEl;
      } else if(column.filterCellEl){
        return;
      }

      const cell = me.createFilterBarCell(columnIndex);
      me.filterBarInnerContainerEl.appendChild(cell);
    },
    renderFilterBar() {
      const me = this;

      const filterBarEl = div(FILTER_BAR,{
        height: (this.headerRowHeight + 1) + 'px'
      });

      const filterBarInnerEl = div(FILTER_BAR_INNER, {
        width: (me.getTotalColumnsWidth() + me.scroller.scrollBarWidth) + 'px'
      });

      const filterBarInnerContainerEl = div(FILTER_BAR_INNER_CONTAINER, {
        height: me.headerRowHeight + 'px',
        width: me.getTotalColumnsWidth() + 'px'
      });

      filterBarInnerEl.appendChild(filterBarInnerContainerEl);
      filterBarEl.appendChild(filterBarInnerEl);
      me.gridEl.appendChild(filterBarEl);

      me.filterBarInnerContainerEl = filterBarInnerContainerEl;
      me.filterBarInnerEl = filterBarInnerEl;
      me.filterBarEl = filterBarEl;
    },
    createFilterBarCell(columnIndex){
      const me = this;

      const column = me.columns[columnIndex];
      const cell = div(FILTER_BAR_CELL, {
        width: column.width + 'px',
        left: column.left + 'px'
      });

      cell.setAttribute('col-index', columnIndex);
      cell.setAttribute('col-id', column.id);

      if(column.filter && !column.filterField){
        const filter = column.filters || {};
        let sign = '',
          value = '';

        if(filter.sign){
          sign = filter.sign;
          value = filter.value;
        }

        column.filterField = new Fancy.FilterField({
          renderTo: cell,
          theme: me.theme,
          lang: me.lang,
          minListWidth: column.minListWidth,
          disabled: column.type === 'boolean',
          onChange: me.onFilterFieldChange.bind(this),
          onChangeValues: me.onFilterFieldValuesChange.bind(this),
          column,
          sign,
          value,
          items: column.filter.items,
          onFocus: me.onFilterFieldFocus.bind(this),
          grid: me
        });
        const field = column.filterField;
        const openMultiple = event => {
          if(!field.$multipleFilterCount) return;
          if(event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          me.openFilterConditionsPanel();
        };
        field.el.addEventListener('click', openMultiple, true);
        field.el.addEventListener('keydown', openMultiple, true);
        const conditions = me.getFilterConditions(column);
        if(conditions.length > 1) me.syncHeaderFilterCondition(column, conditions);
      }

      column.filterCellEl = cell;

      return cell;
    },
    onFilterFieldFocus(){
      this.isEditing && this.hideActiveEditor();
    },
    onFilterFieldValuesChange(value, sign, column){
      const me = this;

      if(column.filterField?.$multipleFilterCount) return;

      column.filters = {
        sign,
        value
      };

      if(value.length === 0){
        me.clearFilter(column, sign);
      } else {
        me.filter(column, value, sign);
      }
    },
    onFilterFieldChange(value, sign, column, signWasChanged){
      const me = this;

      if(column.filterField?.$multipleFilterCount) return;
      signWasChanged && me.store.removeFilter(column, undefined, false);

      if(sign === '=' && value === ''){
        delete column.filters;
      } else {
        column.filters = {
          sign,
          value
        };
      }

      if(value === ''){
        me.clearFilter(column, sign);
      } else {
        me.filter(column, value, sign);
      }
    },
    appendFilterBarCell(columnIndex) {
      const me = this;
      const rowEl = me.filterBarInnerContainerEl;
      const cell = me.createFilterBarCell(columnIndex);

      rowEl.appendChild(cell);
    },
    clearFilter(column, sign){
      const me = this;

      const store = me.store;

      if(Fancy.typeOf(column) === 'string'){
        column = me.getColumn(column);
      }

      if(store.rowGroups.length){
        me.beforeGrouping();
        store.clearFilterForGrouping(column, sign);
        me.syncFilterConditionColumns(column, !!sign);
        me.afterGrouping();
        me.updateRowGroupAmount();
        me.updateHeaderCells();
        store.aggregations?.length && me.updateRowGroupAggregations();
        return;
      }

      store.clearFilter(column, sign);
      me.syncFilterConditionColumns(column, !!sign);

      me.updateAfterFilter();
    },
    filter(column, value, sign = '=', replace = false){
      const me = this;

      const store = me.store;
      me.hideActiveEditor();

      if(Fancy.typeOf(column) === 'string'){
        column = me.getColumn(column);
      }

      switch(value){
        case '+':
        case '-':
        case 'empty':
        case '!empty':
          sign = value;
          break;
      }

      switch(value){
        case '=':
        case '<':
        case '>':
        case '!=':
        case '==':
        case '!==':
        case '_a':
        case 'a_':
        case 'regex':
        case 'empty':
        case '!empty':
        case '+':
        case '-':
          if(String(sign).length >= 2){
            console.warn('FG-Grid: It looks like in method filter, value and sign have wrong argument positions');
          }
      }

      if(store.rowGroups.length){
        me.beforeGrouping();
        me.filterForRowGrouping(column, value, sign, replace);
        me.afterGrouping();
        me.updateRowGroupAmount();
        me.updateHeaderCells();
        me.filterBar && me.updateFilterBarCells();
        store.aggregations?.length && me.updateRowGroupAggregations();
        return;
      }

      store.filter(column, value, sign, replace || me.filterBar === true);
      me.updateFiltersInColumns(column, value, sign);
      me.updateAfterFilter();
      me.filterBar && me.updateFilterBarCells();
    },
    filterForRowGrouping(column, value, sign = '=', replace = false){
      const me = this;

      me.store.filterForRowGrouping(column, value, sign, replace || me.filterBar === true);
      me.updateFiltersInColumns(column, value, sign);
    },
    updateFiltersInColumns(filterColumn, value, sign){
      const conditions = this.getFilterConditions(filterColumn);
      this.columns.forEach(column => {
        if(column.id !== filterColumn.id) return;
        const last = conditions.at(-1);
        if(last) column.filters = {
          sign: last.sign,
          value: last.value
        };
        else delete column.filters;
        if(conditions.length > 1 || column.filterField?.$multipleFilterCount){
          this.syncHeaderFilterCondition(column, conditions);
        }
      });
    },
    updateAfterFilter() {
      const me = this;
      const scroller = me.scroller;

      scroller.calcMaxScrollTop();
      scroller.updateScrollTop();
      scroller.calcViewRange();
      scroller.setVerticalSize();
      scroller.updateHorizontalScrollSize();
      me.updateVisibleHeight();

      me.renderVisibleRowsAfterFilter();
      me.store.memorizePrevRowIndexesMap();
      me.updateHeaderCells();
    },
    renderVisibleRowsAfterFilter() {
      const me = this;
      const scroller = me.scroller;
      const startRow = scroller.getStartRow();
      const endRow = scroller.getEndRow();

      me.actualRowsIdSet = new Set();

      let i = startRow;

      for (; i < endRow; i++) {
        const item = me.store.getItemByRowIndex(i);

        if (!item) {
          console.warn(`FG-Grid: Item with index equals to ${i} does not exist`);
        } else {
          !me.renderedRowsIdMap.has(item.id) && me.renderRowOnPrevPosition(item, true);
          me.actualRowsIdSet.add(item.id);
        }
      }

      const itemsToRemove = [];

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          me.renderedRowsIdMap.forEach((rowEl, id) => {
            const item = me.store.getItemById(id);
            if (!item) { me.removeDomRowById(id); return; }

            if (!me.actualRowsIdSet.has(item.id)) {
              itemsToRemove.push(item);
              me.fakeHideRow(item);
            } else {
              me.fakeRowPosition(item);
            }
          });

          clearTimeout(me.timeOutRemoveRows);

          me.timeOutRemoveRows = setTimeout(() => {
            itemsToRemove.forEach(item => { if (!me.actualRowsIdSet.has(item.id)) me.removeDomRowById(item.id); });
            me.store.releaseRetiredView?.();

            me.filtering = false;
          }, 500);
        });
      });
    },
    updateFilterBarCells(){
      const me = this;

      for(const i of me.getRenderedColumnIndexes()){
        const column = me.columns[i];

        if(column.hidden) continue;

        if(Object.entries(column.filters || {}).length){
          const filterField = column.filterField;
          const filter = column.filters;

          if(filterField && !filterField.$multipleFilterCount && filterField.sign !== filter.sign){
            if(Array.isArray(filter.value)){
              filterField.updateUI('List');
              const keysAsString = filter.value.join(',');

              if(filter.value.length === 0){
                filterField.input.value = '';
              } else {
                filterField.input.value = `(${filter.value.length}) ${keysAsString}`;
              }
              continue;
            }

            if(!(filter.sign === '=' && filterField.sign === '')) filterField.setSign(filter.sign);
            filterField.setValue(filter.value, false);
          }
        }
      }
    }
  };

  Object.assign(Grid.prototype, GridMixinFilter);
})();
