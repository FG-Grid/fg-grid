(() => {
  const {
    GRID,
    GRID_CELLS_RIGHT_BORDER,
    ROW_ANIMATION,
    ROW_GROUPING,
    HEADER,
    HEADER_INNER,
    HEADER_ROW,
    HEADER_ROW_COLUMN_GROUP,
    HEADER_CELL_ROW_GROUP,
    BODY,
    BODY_INNER,
    BODY_INNER_CONTAINER,
    CELL,
    EDITORS_CONTAINER,
    SHOW_ACTIVE_ROW,
    TOUCH
  } = Fancy.cls;

  const lang = {
    group: 'Group',
    groupBarDragEmpty: 'Drag columns here to generate row groups',
    search: 'Search...',
    reset: 'Reset',
    selectAll: 'Select All',
    loading: 'Loading...',
    columns: 'Columns',
    filters: 'Filters',
    groups: 'Groups',
    sorters: 'Sorters',
    gridTools: 'Grid tools',
    toolPanels: 'Tool panels',
    resizeToolPanel: 'Resize tool panel',
    closePanel: 'Close panel',
    findColumn: 'Find a column',
    noMatchingColumns: 'No matching columns',
    visibleColumns: '{visible} of {total} visible',
    showAll: 'Show all',
    showMatches: 'Show matches',
    grouped: 'Grouped',
    groupBy: 'Group by',
    addGroup: 'Add group',
    addAnotherGroup: 'Add another group',
    chooseGroupColumn: 'Choose a column to group rows.',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    groupingUnavailable: 'Grouping cannot be changed while the grid is busy or if no data columns remain visible.',
    filterBy: 'Filter by',
    addFilter: 'Add filter',
    filterPlaceholder: 'Filter...',
    filterValueFor: 'Filter value for {column}',
    invalidRegularExpression: 'Invalid regular expression',
    filterConditions: '{count} filters',
    editFilterConditions: 'Edit {count} filters in Filters panel',
    sortBy: 'Sort by',
    addSort: 'Add sort',
    ascending: 'Ascending',
    descending: 'Descending',
    sortColumn: 'Sort {column} {direction}',
    clearAll: 'Clear all',
    moveUp: 'Move up',
    moveDown: 'Move down',
    moveSortUp: 'Move sort up',
    moveSortDown: 'Move sort down',
    removeSort: 'Remove sort',
    moveGroupUp: 'Move group up',
    moveGroupDown: 'Move group down',
    removeGroup: 'Remove group',
    remove: 'Remove {column}',
    hiddenColumnsCount: '{panel}, {count} hidden',
    groupLevelsCount: '{panel}, {count} levels',
    activeToolsCount: '{panel}, {count} active',
    find: 'Find...',
    findInVisibleRows: 'Find in visible rows',
    next: 'Next',
    findNext: 'Find next matching row',
    noMatches: 'No matches',
    rowNumber: 'Row {number}',
    rowCount: '{count} rows',
    selectionCount: '{count} selected',
    button: 'Button',
    toggle: 'Toggle',
    sign: {
      clear: 'Clear',
      list: 'List',
      contains: 'Contains',
      notContains: 'Not Contains',
      equals: 'Equals',
      notEquals: 'Not Equals',
      empty: 'Empty',
      notEmpty: 'Not Empty',
      startsWith: 'Starts with',
      endsWith: 'Ends with',
      regex: 'Regex',
      greaterThan: 'Greater Than',
      lessThan: 'Less Than',
      positive: 'Positive',
      negative: 'Negative',
      t: 'True',
      f: 'False'
    }
  };

  const div = Fancy.div;
  /**
   * @mixes GridMixinBody
   * @mixes GridMixinColumn
   * @mixes GridMixinColumnDrag
   * @mixes GridMixinEdit
   * @mixes GridMixinFilter
   * @mixes GridMixinHeader
   * @mixes GridMixinKeyNavigation
   * @mixes GridMixinRowGroup
   * @mixes GridMixinRowGroupBar
   * @mixes GridMixinScroll
   * @mixes GridMixinSelection
   * @mixes GridMixinSort
   */
  class Grid {
    theme = 'default';
    defaultColumnWidth = 120;

    headerRowHeight = 32;
    rowHeight = 28;
    rowAnimation = true;
    cloneData = true;

    minColumnWidth = 35;

    rowGroupType = 'row';
    // asc-string desc-string asc-amount desc-amount
    defaultRowGroupSort = 'desc-amount';

    rowGroupBarSeparator = false;

    actualRowsIdSet;
    renderedRowsIdMap;

    activeCell = true;
    selectingCells = true;

    editorEnterAction = 'stay'; // 'stay' | 'down' | 'right'

    startEditByTyping = true;
    flashChanges = true;
    flashChangesColors = ['#e0e5e9','beige'];

    filterBar = false;
    cellsRightBorder = false;
    columnLines = false;
    rowGroupBar = false;

    activeRow = false;

    loading = false;

    $defaultRowGroupColumn = {
      title: 'Group',
      width: 120,
      sortable: false,
      type: 'string',
      rowGroupIndent: true,
      editable: false,
      extraCls: HEADER_CELL_ROW_GROUP,
      render(params){
        const {
          value
        } = params;

        return value || '';
      }
    };
    constructor(config, extraConfig) {
      const me = this;

      if(extraConfig){
        extraConfig.renderTo = config;
        config = extraConfig;
      }

      me.initContainer(config.renderTo);
      me.initId(config.id);

      me.actualRowsIdSet = new Set();
      me.renderedRowsIdMap = new Map();
      me.columnsIdIndexMap = new Map();

      if(Fancy.hasRowGroupBarItem(config) && config.rowGroupBar === undefined){
        config.rowGroupBar = true;
      }

      config = me.prepareConfig(config);

      Object.assign(me, config);

      me.reSetColumnsIdIndexMap();
      me.checkInitialSize();
      me.initBarsLayout();
      me.initSideBar();
      me.checkSize();

      if(me.sideBarHostEl && me.flexAmount){
        me.calcFlexColumns(null, me.width);
      }

      me.initScroller();
      me.render();
      const scroller = me.scroller;
      scroller.calcMaxScrollTop();
      scroller.calcVisibleRows();
      if(me.loading){
        me.initLoading();
      }
      me.renderVisibleRows();
      me.renderVisibleHeaderCells();
      me.filterBar && me.renderVisibleFilterBarCells();
      me.updatePinnedHeaderControls();
      me.activeCell && me.initKeyNavigation();

      me.ons();
      me.renderSideBarPanel();

      me.onReady?.(me);
    }
    initContainer(renderTo){
      const me = this;

      if(renderTo.tagName){
        me.containerEl = renderTo;
      } else if(typeof renderTo === 'string'){
        me.containerEl = document.getElementById(renderTo);

        if(!me.containerEl){
          me.containerEl = document.querySelector(renderTo);
        }
      }

      !me.containerEl && console.error('FG-Grid: Could not find renderTo element');
    }
    initId(id){
      const me = this;

      if (id) (me.id = id);

      if(!me.id){
        me.id = `fg-grid-${Fancy.gridIdSeed}`;
        Fancy.gridIdSeed++;
      }

      Fancy.gridsMap.set(me.id, me);
    }
    render() {
      const me = this;
      const gridCls = [GRID, 'fg-theme-' + me.theme];

      me.rowAnimation && gridCls.push(ROW_ANIMATION);
      (me.cellsRightBorder || me.columnLines) && gridCls.push(GRID_CELLS_RIGHT_BORDER);
      me.activeRow && gridCls.push(SHOW_ACTIVE_ROW);
      Fancy.isTouchDevice && gridCls.push(TOUCH);
      me.store.rowGroups?.length && gridCls.push(ROW_GROUPING);
      const gridEl = div(gridCls);

      gridEl.setAttribute('id', me.id);

      (me.sideBarHostEl || me.containerEl).appendChild(gridEl);
      me.gridEl = gridEl;

      me.rowGroupBar && me.renderRowGroupBar();
      me.mountRowGroupBar();
      me.renderHeader();
      me.filterBar && me.renderFilterBar();
      me.renderBody();
      me.scroller.render();
      me.scroller.calcViewRange();
    }
    updateWidth(){
      const me = this;
      const width = me.getTotalColumnsWidth();
      if(me.sideBarHostEl) me.updateBarsLayout();
      // Scroller owns the actual scrollable widths (including the center gutter).
      // Do not temporarily shrink them: at max scroll that clamps scrollLeft.
      me.headerInnerContainerEl.style.width = width + 'px';
      if(me.nestedHeaderContainerEl) me.nestedHeaderContainerEl.style.width = width + 'px';
      if(me.filterBar) me.filterBarInnerContainerEl.style.width = width + 'px';
      me.scroller.setHorizontalSize();
    }
    renderHeader() {
      const me = this;
      const headerRowHeight = me.headerRowHeight;
      const columnsLevel = me.columnsLevel;
      const headerHeight = columnsLevel * headerRowHeight + 1;
      const columnsWidth = me.getTotalColumnsWidth();
      const scrollBarWidth = me.scroller.scrollBarWidth;

      const headerEl = div(HEADER, {
        height: headerHeight + 'px'
      });

      const headerInnerEl = div(HEADER_INNER, {
        width: (columnsWidth + scrollBarWidth) + 'px'
      });

      if(me.nestedColumnHeaders){
        me.nestedHeaderContainerEl = div([HEADER_ROW, HEADER_ROW_COLUMN_GROUP, 'fg-nested-header-groups'], {
          width: columnsWidth + 'px',
          height: (columnsLevel * headerRowHeight) + 'px'
        });
        headerInnerEl.appendChild(me.nestedHeaderContainerEl);
      }

      const headerInnerContainerEl = div(HEADER_ROW, {
        height: (me.nestedColumnHeaders ? columnsLevel * headerRowHeight : headerRowHeight) + 'px',
        width: columnsWidth + 'px'
      });

      headerInnerEl.appendChild(headerInnerContainerEl);
      headerEl.appendChild(headerInnerEl);
      me.gridEl.appendChild(headerEl);

      me.headerInnerContainerEl = headerInnerContainerEl;
      me.headerInnerEl = headerInnerEl;
      me.headerEl = headerEl;
    }
    renderBody() {
      const me = this;
      const bodyEl = div(BODY);
      const bodyInnerEl = div(BODY_INNER);
      const bodyInnerContainerEl = div(BODY_INNER_CONTAINER,{
        width: me.getTotalColumnsWidth() + 'px',
        height: Math.min(me.store.getDisplayedDataTotal() * me.rowHeight, me.scroller.maxDomHeight) + 'px'
      });
      const editorsContainerEl = div(EDITORS_CONTAINER);

      bodyInnerContainerEl.appendChild(editorsContainerEl);
      bodyInnerEl.appendChild(bodyInnerContainerEl);
      bodyEl.appendChild(bodyInnerEl);
      me.gridEl.appendChild(bodyEl);

      me.editorsContainerEl = editorsContainerEl;
      me.bodyInnerContainerEl = bodyInnerContainerEl;
      me.bodyInnerEl = bodyInnerEl;
      me.bodyEl = bodyEl;
    }
    getBodyHeight(){
      const me = this;
      const rect = me.bodyEl.getBoundingClientRect();

      return rect.height;
    }
    getVisiblePageRows(){
      const me = this;
      const bodyHeight = me.getBodyHeight();

      return Math.ceil(bodyHeight / me.rowHeight);
    }
    updateVisibleHeight(){
      const me = this;
      me.bodyInnerContainerEl.style.height = Math.min(me.store.getDisplayedDataTotal() * me.rowHeight, me.scroller.maxDomHeight) + 'px';
      me.scroller.syncBodyScroll();
    }
    animatedRemoveDomRowById(id){
      const me = this;
      const rowEl = me.renderedRowsIdMap.get(id);

      if(rowEl){
        rowEl.style.opacity = 0;
        setTimeout(() => rowEl.remove(), 200);
      }

      me.actualRowsIdSet.delete(id);
      me.renderedRowsIdMap.delete(id);
    }
    removeDomRowById(id){
      const me = this;
      const rowEl = me.renderedRowsIdMap.get(id);

      rowEl?.remove();

      me.actualRowsIdSet.delete(id);
      me.renderedRowsIdMap.delete(id);
    }
    prepareConfig(config) {
      const me = this;
      let rowGroups = [];
      let aggregations = [];
      const dataIndexes = {};

      const $lang = Fancy.deepClone(lang);

      if(config.lang){
        for(let p in config.lang){
          if(typeof config.lang[p] === 'string'){
            $lang[p] = config.lang[p];
          }
        }

        if(config.lang.sign){
          for(let p in config.lang.sign){
            if(typeof config.lang.sign[p] === 'string') $lang.sign[p] = config.lang.sign[p];
          }
        }

        me.$defaultRowGroupColumn.title = $lang.group;
      }

      me.lang = $lang;
      delete config.lang;

      if(config.columns){
        config.columns = Fancy.deepClone(config.columns);
        me.prepareGroupHeaderColumns(config);
        config.columns = me.orderPinnedColumns(config.columns);

        let left = 0;
        let newRowGroupsOrder = false;

        me.generateColumnIds(config.columns);

        if(config.rowGroupType === 'column') {
          config.rowGroupColumn = config.rowGroupColumn || {};
        }

        let flexAmount = 0;
        let width = 0;

        config.columns.forEach(column => {
          if(column.rowGroup){
            column.hidden = true;
            rowGroups.push(column.index);

            if(column.rowGroupOrder !== undefined){
              newRowGroupsOrder = newRowGroupsOrder || [];
              newRowGroupsOrder[column.rowGroupOrder] = column.index;
            }
          }

          if(column.filter?.defaultFilter){
            switch (column.filter?.defaultFilter?.toLowerCase()){
              case 'list':
              case 'in':
                column.filters = {
                  sign: 'in',
                  value: ''
                };
                break;
            }
            delete column.filter?.defaultFilter;
          }

          if(column.dataIndex){
            dataIndexes[column.index] = {};
          }

          if(column.flex){
            flexAmount += column.flex;
          }
        });

        if(flexAmount){
          me.flexAmount = flexAmount;
          if(config.width){
            width = config.width;
          } else {
            const rect = me.containerEl.getBoundingClientRect();
            width = rect.width;
          }
        }

        if(newRowGroupsOrder){
          const groupsToMerge = structuredClone(rowGroups).filter(group => !newRowGroupsOrder.includes(group));

          rowGroups.forEach((group, index) => {
            if(newRowGroupsOrder[index] === undefined){
              group = groupsToMerge.shift();
              newRowGroupsOrder[index] = group;
            }
          });

          newRowGroupsOrder = newRowGroupsOrder.concat(groupsToMerge);
          rowGroups = newRowGroupsOrder;
        }

        if(config.rowGroupColumn){
          let rowGroupColumn = Object.assign({
            $isRowGroupColumn: true
          }, me.$defaultRowGroupColumn);

          rowGroupColumn.id = rowGroupColumn.id || me.getAutoColumnIdSeed();

          Object.assign(rowGroupColumn, config.rowGroupColumn);
          me.$rowGroupColumn = rowGroupColumn;
          if(rowGroups.length && me.$rowGroupColumn){
            if(config.columns[0].type === 'order'){
              config.columns.splice(1, 0, rowGroupColumn);

            } else {
              config.columns.unshift(rowGroupColumn);
            }
          }
        }

        config.columns = me.orderPinnedColumns(config.columns);
        config.columns.forEach(column => {
          if(column.type === 'order'){
            if((rowGroups.length || config.rowGroupBar) && config.rowGroupType !== 'column'){
              console.error('FG-Grid: Order column is not supported for row grouping with rowGroupType equals to "row"');
              console.error('FG-Grid: For order column use rowGroupType equals to "column"');
            }
          }

          me.prepareColumn(column, config.defaults);

          if(column.type === 'number'){
            if(!column.align){
              column.align = 'right';
            }

            if(!column.headerAlign){
              column.headerAlign = 'right';
            }
          }

          if (column.checkboxSelection) {
            config.checkboxSelection = true;
          }

          if(column.agFn){
            aggregations.push({
              index: column.index,
              fn: column.agFn
            });
          }

          column.left = left;

          if(!column.hidden){
            left += column.width;
          }
        });

        if(flexAmount){
          me.calcFlexColumns(config, width);
        }
      }

      const externalStore = config.store;
      if(externalStore !== undefined && !externalStore?.[Symbol.for('fg-grid.BigDataStore')]) throw new TypeError('store must be a BigDataStore');
      if(externalStore && config.data !== undefined) throw new Error('Use either data or store, not both');
      let data = [];
      switch (Fancy.typeOf(config.data)){
        case 'array':
          data = config.cloneData === false ? config.data : structuredClone(config.data);
          break;
        case 'object':
          break;
      }

      const storeConfig = {
        data: data,
        defaultRowGroupSort: config.defaultRowGroupSort || me.defaultRowGroupSort,
        onChange(params) {
          if(params.value !== params.oldValue){
            me.onChange?.(params);
          }
        }
      };

      if(Object.keys(dataIndexes).length){
        storeConfig.dataIndexes = dataIndexes;
      }

      if(Fancy.hasGroupTools(config)){
        storeConfig.aggregations = aggregations;
      }

      if(rowGroups.length){
        Object.assign(storeConfig, {
          rowGroups,
          aggregations,
          rowGroupExpanded: config.rowGroupExpanded || []
        });
        delete config.rowGroupExpanded;
      }

      me.initStore(storeConfig, externalStore, config.columns || []);
      delete config.store;

      delete config.data;

      return config;
    }
    getLangText(key, params){
      const text = this.lang[key];
      return params ? text.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match) : text;
    }
    initStore(config, externalStore, columns) {
      if (externalStore) {
        externalStore.attach(this, config, columns);
        this.store = externalStore;
      } else {
        this.store = new Fancy.Store(config);
      }
    }
    ons() {
      const me = this;

      me.debouceClearWheelScrollingFn = Fancy.debounce(me.clearWheelScrolling, 50);
      me.bodyEl.addEventListener('wheel', me.onMouseWheel.bind(this));
      me.touchScroller = new Fancy.TouchScroller(me.bodyEl, {
        onTouchScroll: me.onTouchScroll.bind(this)
      });

      me.headerInnerContainerEl.addEventListener('click', me.onHeaderCellClick.bind(this));
      me.headerInnerContainerEl.addEventListener('mousedown', me.onHeaderMouseDown.bind(this));
    }
    getTotalColumnsWidth() {
      return this.columns.reduce((sum, column) => {
        return sum + (column.hidden? 0: column.width);
      }, 0);
    }
    reCalcColumnsPositions(){
      const me = this;

      me.columns.reduce((left, column) => {
        column.left = left;

        return left + (column.hidden? 0: column.width);
      }, 0);
    }
    checkInitialSize(){
      const me = this;

      if(me.width){
        me.initialWidth = me.width;
        delete me.width;
        me.containerEl.style.width = me.initialWidth + 'px';
      }

      if(me.height){
        me.initialHeight = me.height;
        delete me.height;
        me.containerEl.style.height = me.initialHeight + 'px';
      }
    }
    checkSize(){
      const me = this;
      const rect = (me.sideBarHostEl || me.containerEl).getBoundingClientRect();
      let changed = false;

      if(!me.initialWidth || me.width !== rect.width){
        me.width = rect.width;
        me.initialWidth = me.width;
        changed = true;
      }

      const checkHeight = me.sideBarHostEl ? !me.initialHeight : me.initialHeight;
      if(checkHeight || me.height !== rect.height){
        me.height = rect.height;
        me.initialHeight = me.height;

        changed = true;
      }

      return changed;
    }
    setData(data){
      const me = this;
      const store = me.store;

      store.$dontDropExpandedGroups = true;

      store.setData(store.isColumnar || me.cloneData === false ? data : structuredClone(data));
      me.updateHeaderCheckboxSelection();
      me.reRender();
      delete store.$dontDropExpandedGroups;
    }
    reRender(){
      const me = this;
      const store = me.store;
      const scroller = me.scroller;

      if(me.store.rowGroups.length && !store.isColumnar){
        me.reConfigRowGroups();
      } else {
        me.terminateVisibleRows();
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
      }
    }
    destroy(){
      const me = this;

      clearTimeout(me.$pinAnimationTimer);
      clearTimeout(me.$columnDragTimer);
      clearTimeout(me.$columnMoveTimer);
      me.clearColumnPinDropPreview();
      me.destroyHeaderCellMenuList();
      me.scroller.resizeObserver?.disconnect();
      me.touchScroller.destroy();

      if(me.keyNavigationHandler){
        document.body.removeEventListener('keydown', me.keyNavigationHandler);
      }

      if(Fancy.gridsMap.get(me.id) === me) Fancy.gridsMap.delete(me.id);
      me.store.detach?.(me);
      me.destroyToolPanels?.();
      me.destroyBars?.();
      if(me.sideBarEl){
        me.sideBarEl.remove();
      } else {
        me.gridEl.remove();
      }
    }
    onBodyCellClick(e){
      const cell = e.currentTarget;

      if(!cell.parentElement){
        return;
      }

      const {
        item,
        column,
        rowIndex,
        columnIndex,
        value
      } = this.getCellParams(cell);

      this.onCellClick?.({
        event: e,
        item,
        column,
        rowIndex,
        columnIndex,
        value
      });
    }
    onBodyCellDBLClick(e){
      const cell = e.currentTarget;

      if(!cell.parentElement){
        return;
      }

      const {
        item,
        column,
        rowIndex,
        columnIndex,
        value
      } = this.getCellParams(cell);

      this.onCellDblClick?.({
        event: e,
        item,
        column,
        rowIndex,
        columnIndex,
        value
      });
    }
    getCellParams(cell){
      const row = cell.parentElement;
      const rowId = row.getAttribute('row-id');
      const rowIndex = Number(row.getAttribute('row-index'));
      const columnIndex = Number(cell.getAttribute('col-index'));
      const columnId = cell.getAttribute('col-id');

      const item = this.getItemById(rowId);
      const column = this.getColumnById(columnId);
      let value = item && item[column?.index];

      if(column.getter){
        const params = {
          item,
          column,
          rowIndex,
          columnIndex,
          value,
          cell
        };

        value = column.getter(params);
      }

      return {
        item,
        column,
        rowIndex,
        columnIndex,
        value
      }
    }
    remove(rows){
      const me = this;
      const store = me.store;
      if (store.isColumnar) {
        store.remove(rows);
        me.reRender();
        me.updateHeaderCheckboxesSelection();
        return;
      }
      rows = me.$processRowsToRemove(rows);

      if (rows.length === 0) return;

      let itemsToRemove = [];
      let dataItemsToRemove = [];
      let rowGroups = new Map();

      for(let i = 0;i<rows.length;i++){
        const row = rows[i];

        me.animatedRemoveDomRowById(row.id);

        let item = store.removeItemById(row.id);
        itemsToRemove.push(item);
        if(item.$rowGroupValue){
          let values = rowGroups.get(item.$rowGroupValue) || [];
          values.push(item.id);
          rowGroups.set(item.$rowGroupValue, values);

          store.selectRowItem(item, false);
        }

        if (item.$isGroupRow !== true) dataItemsToRemove.push(item);
      }

      const passedGroupForAgUpdate = {};
      rowGroups.forEach((items, groupValue) => {
        const splitted = groupValue.split('/');

        for(let i = 0;i<splitted.length;i++){
          const name = splitted.slice(0, splitted.length - i).join('/');
          const groupDetails = store.groupDetails[name];
          let groupRemove = false;

          groupDetails.amount -= items.length;
          if(groupDetails.$hasChildrenGroups === false){
            groupDetails.childrenAmount -= items.length;
          }

          if(groupDetails.amount === 0){
            groupDetails.childrenAmount = 0;
            me.animatedRemoveDomRowById(groupDetails.id);
            delete store.groupDetails[name];
            delete store.expandedGroupsWithDataChildren[name];
            delete store.groupsChildren[name];

            groupRemove = true;
            let item = me.store.removeItemById(groupDetails.id);
            itemsToRemove.push(item);

            const parentGroup = splitted.slice(0, splitted.length - i - 1).join('/');
            const parentGroupDetails = store.groupDetails[parentGroup];
            store.groupsChildren[parentGroup] = store.groupsChildren[parentGroup].filter(item => {
              return item.id !== groupDetails.id;
            });
            if(parentGroupDetails) {
              parentGroupDetails.childrenAmount--;
            }
            store.clearGroup(name);
          } else {
            store.groupsChildren[name] = store.groupsChildren[name].filter(item => {
              return items.includes(item.id) === false;
            });
          }

          if(store.groupDetailsForFiltering){
            const groupDetailsForFiltering = store.groupDetailsForFiltering[name];
            groupDetailsForFiltering.amount -= items.length;
            if(groupDetailsForFiltering.amount <= 0){
              groupDetailsForFiltering.childrenAmount = 0;
              me.animatedRemoveDomRowById(groupDetailsForFiltering.id);
              delete store.groupDetailsForFiltering[name];
              delete store.expandedGroupsWithDataChildrenForFiltering[name];
              delete store.groupsChildrenForFiltering[name];

              if(!groupRemove){
                let item = me.store.removeItemById(groupDetails.id);
                itemsToRemove.push(item);
              }

              const parentGroup = splitted.slice(0, splitted.length - i - 1).join('/');
              store.groupsChildrenForFiltering[parentGroup] = store.groupsChildrenForFiltering[parentGroup].filter(item => {
                return item.id !== groupDetails.id;
              });
            } else {
              store.groupsChildrenForFiltering[name] = store.groupsChildrenForFiltering[name].filter(item => {
                return items.includes(item.id) === false;
              });
            }
          }

          if(!passedGroupForAgUpdate[name]){
            store.agGroupUpdateData(name, dataItemsToRemove);
            passedGroupForAgUpdate[name] = true;
          }
        }
      });

      const rowIndexes = dataItemsToRemove.sort((a, b) => a.originalRowIndex - b.originalRowIndex);
      rowIndexes.forEach((item, index) => {
        store.data.splice(item.originalRowIndex - index, 1);
      });
      delete store.$isOriginalDataIndexesSet;

      if(store.displayedData?.length){
        // Filter items that are in collapsed groups
        const displayedItemsToRemove = itemsToRemove.filter(item => {
          if (!item.$rowGroupValue) return true;

          return !store.isItemInCollapsedGroup(item);
        });
        const rowIndexes = displayedItemsToRemove.sort((a, b) => a.rowIndex - b.rowIndex);

        rowIndexes.forEach((item, index) => {
          store.displayedData.splice(item.rowIndex - index, 1);
        });
      }

      if(rowGroups.size){
        me.updateRowGroupAmount();
        me.updateRowGroupAggregations();
        me.updateRowGroupRowsAndCheckBoxes();
      }

      store.updateIndexes();

      me.scroller.calcVisibleRows();
      me.renderVisibleRows();
      me.updateAfterAddRemove();

      me.updateHeaderCheckboxesSelection();

      me.updateOrderColumn();

      store.updateDataIndexes(rows);
    }
    add(items, position){
      const me = this;
      const store = me.store;

      store.add(items, position);
      if (store.isColumnar) {
        me.reRender();
        me.updateHeaderCheckboxesSelection();
        return;
      }
      delete store.$isOriginalDataIndexesSet;

      if(store.rowGroups.length){
        let rowGroups = {};
        items.forEach(item => {
          rowGroups[item.$rowGroupValue] = rowGroups[item.$rowGroupValue] || [];
          rowGroups[item.$rowGroupValue].push(item);
        });

        for(let group in rowGroups){
          const splitted = group.split('/');

          for(let i = 0;i<splitted.length;i++) {
            const name = splitted.slice(0, splitted.length - i).join('/');

            store.agGroupUpdateData(name, rowGroups[group], '+');
          }
        }

        me.updateRowGroupAmount();
        me.updateRowGroupAggregations();
        me.updateRowGroupRowsAndCheckBoxes();
      }

      me.scroller.calcVisibleRows();
      me.renderVisibleRows();
      me.updateAfterAddRemove();

      me.updateHeaderCheckboxesSelection();

      me.updateOrderColumn();

      store.updateDataIndexes(Fancy.typeOf(items) === 'object'? [items]: items);
    }
    setById(id, index, value){
      const me = this;
      const store = me.store;
      if (store.isColumnar) {
        store.setById(id, index, value);
        me.reRender();
        return;
      }
      const row = me.renderedRowsIdMap.get(id);
      const flashChangesColors = me.flashChangesColors;
      const rowIndex = row?.getAttribute('row-index');

      const rerenderCell = (cell) => {
        if (!cell) return;

        const columnIndex = Number(cell.getAttribute('col-index'));
        const newCell = me.createCell(rowIndex, columnIndex);

        if (cell.innerHTML === newCell.innerHTML) return;

        cell.remove();
        cell = newCell;
        const cellStyle = cell.style;
        if(me.flashChanges && !cell.style.backgroundColor){
          cellStyle.transition = 'background-color 2000ms';
          cellStyle.backgroundColor = flashChangesColors[store.selectedItemsMap.has(id)?1:0];

          setTimeout(() => cellStyle.backgroundColor = '');

          setTimeout(() => {
            cellStyle.transition = '';
            cellStyle.backgroundColor = '';
          }, 2000);
        }
        row.appendChild(cell);
      };

      if(typeof index === 'object'){
        for(let p in index){
          store.setById(id, p, index[p]);

          let cells = row?.querySelectorAll(`div.${CELL}`);
          cells.forEach(cell => {
            const colId = cell.getAttribute('col-id');
            if(colId.includes(p)){
              rerenderCell(cell);
            }
          });
        }
      } else {
        store.setById(id, index, value);

        let cell = row?.querySelector(`div[col-id="${index}"]`);
        rerenderCell(cell);
      }

      row && me.rowCellsUpdateWithColumnRender(row, me.flashChanges);
    }
    getItemById(id) {
      return this.store.getItemById(id);
    }
    getItem(rowIndex){
      const item = this.store.getItemByRowIndex(rowIndex);
      return item;
    }
    getData(){
      const me = this;
      const store = me.store;
      if (store.isColumnar) return store.getData();
      const data = store.displayedData || store.data;

      return data;
    }
    scrollToRow(rowIndex){
      if(!Number.isSafeInteger(rowIndex) || rowIndex < 0 || rowIndex >= this.store.getDisplayedDataTotal()) return false;
      const scroller = this.scroller;
      scroller.calcMaxScrollTop();
      scroller.scrollTop = Math.min(rowIndex * this.rowHeight, scroller.maxScrollTop);
      scroller.updateScrollTop();
      scroller.syncBodyScroll();
      this.renderVisibleRows();
      this.removeNotNeededRows();
      return true;
    }
    getDataRange(start = 0, count = 100){
      return this.store.getDataRange(start, count);
    }
    getColumnData(column){
      if(this.store.isColumnar) return this.store.getColumnData(column);
      const me = this;
      const columnData = [];

      if(!column.index){
        return false;
      }

      me.store.data.forEach(item => {
        columnData.push(item[column.index]);
      });

      return columnData;
    }
    getUniqueColumnData(column){
      if(this.store.isColumnar) return this.store.getUniqueColumnData(column);
      const me = this;
      const columnData = me.getColumnData(column);
      const dataSet = new Set(columnData);
      const uniqueData = Array.from(dataSet).sort();

      return uniqueData;
    }
    fire(eventName, params){
      this.on(eventName, params);
    }
    on(eventName, callback){

    }
  }

  window.Grid = Grid;
  Fancy.Grid = Grid;
})();
