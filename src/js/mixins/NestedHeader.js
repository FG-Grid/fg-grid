(() => {
  const {
    HEADER_CELL,
    HEADER_CELL_COLUMN_GROUP,
    HEADER_CELL_COLUMN_GROUP_CHILD,
    HEADER_CELL_LABEL,
    HEADER_CELL_TEXT,
    HEADER_CELL_RESIZE,
    HEADER_CELL_STICKY,
    HEADER_CELL_ALIGN_CENTER,
    HEADER_CELL_ALIGN_RIGHT,
    COLUMN_DRAGGING
  } = Fancy.cls;

  const { div } = Fancy;

  /**
   * @mixin GridMixinNestedHeader
   */
  const GridMixinNestedHeader = {
    getColumnHeaderDepth(columns){
      const me = this;
      let depth = 1;

      columns.forEach(column => {
        if(column.children?.length){
          depth = Math.max(depth, 1 + me.getColumnHeaderDepth(column.children));
        }
      });

      return depth;
    },
    prepareNestedColumnHeaders(config){
      const me = this;
      const leaves = [];
      let groupSeed = 0;

      const flatten = (columns, path, inheritedPin) => {
        columns.forEach(column => {
          if(column.children?.length){
            const group = Object.assign({}, column);
            delete group.children;
            group.$key = groupSeed++;

            const nextPath = path.concat(group);
            const pinned = column.pinned === undefined ? inheritedPin : column.pinned;
            flatten(column.children, nextPath, pinned);
          } else {
            if(column.pinned === undefined && inheritedPin){
              column.pinned = inheritedPin;
            }

            delete column.children;
            column.$headerPath = path;
            leaves.push(column);
          }
        });
      };

      config.columnsLevel = me.getColumnHeaderDepth(config.columns);
      flatten(config.columns, []);
      config.columns = leaves;
      config.nestedColumnHeaders = true;
    },
    getNestedHeaderRuns(){
      const me = this;
      const runs = [];
      const active = [];

      me.columns.forEach((column, index) => {
        if(column.hidden) return;
        const path = column.$headerPath || [];
        const pinned = column.pinned || null;

        for(let depth = 0; depth < me.columnsLevel - 1; depth++){
          const group = path[depth];

          if(!group){
            active[depth] = undefined;
            continue;
          }

          let run = active[depth];
          if(!run || run.group !== group || run.pinned !== pinned){
            run = {
              group,
              depth,
              index,
              left: column.left,
              width: 0,
              children: [],
              pinned,
              key: group.$key + ':' + column.id
            };

            runs.push(run);
            active[depth] = run;
          }

          run.width += column.width;
          run.children.push(column);
        }
      });

      return runs;
    },
    createNestedHeaderCell(run){
      const me = this;
      const group = run.group;
      const cell = div([HEADER_CELL, HEADER_CELL_COLUMN_GROUP]);

      if(run.depth) cell.classList.add(HEADER_CELL_COLUMN_GROUP_CHILD);
      if(group.sticky) cell.classList.add(HEADER_CELL_STICKY);
      if(group.headerAlign === 'center') cell.classList.add(HEADER_CELL_ALIGN_CENTER);
      if(group.headerAlign === 'right') cell.classList.add(HEADER_CELL_ALIGN_RIGHT);
      if(group.extraCls) cell.classList.add(group.extraCls);

      const label = div(HEADER_CELL_LABEL);
      const text = div(HEADER_CELL_TEXT);
      text.innerHTML = group.title || '';

      label.appendChild(text);
      cell.appendChild(label);

      cell.addEventListener('mousedown', me.onNestedHeaderMouseDown.bind(me));
      cell.setAttribute('role', 'columnheader');

      return cell;
    },
    syncNestedColumnHeaders(){
      const me = this;
      const container = me.nestedHeaderContainerEl;
      if(!container) return;

      const old = me.nestedHeaderCells || new Map();
      const next = new Map();
      const visibleIndexes = new Set(me.getRenderedColumnIndexes());

      me.getNestedHeaderRuns().forEach(run => {
        const visible = run.children.some(column => {
          return visibleIndexes.has(me.columnsIdIndexMap.get(column.id));
        });

        if(!visible) return;

        let cell = old.get(run.key);
        if(!cell){
          cell = me.createNestedHeaderCell(run);
          container.appendChild(cell);
        }

        cell.style.left = run.left + 'px';
        cell.style.top = run.depth * me.headerRowHeight + 'px';
        cell.style.width = run.width + 'px';
        cell.style.height = me.headerRowHeight + 'px';
        cell.setAttribute('col-index', run.index);
        cell.setAttribute('col-id', run.children[0].id);
        cell.setAttribute('aria-colspan', run.children.length);
        cell.$nestedHeaderRun = run;

        const resizable = run.group.resizable !== false && run.children.every(column => column.resizable !== false);
        cell.$nestedGroupChildren = resizable ? run.children : undefined;

        const resize = cell.querySelector('.' + HEADER_CELL_RESIZE);

        if(resizable && !resize){
          const handle = div(HEADER_CELL_RESIZE);
          handle.addEventListener('mousedown', me.onResizeMouseDown.bind(me));
          cell.appendChild(handle);
        } else if(!resizable && resize){
          resize.remove();
        }

        next.set(run.key, cell);
      });

      old.forEach((cell, key) => {
        if(!next.has(key)) cell.remove();
      });

      me.nestedHeaderCells = next;
    },
    onNestedHeaderMouseDown(event){
      const me = this;
      const run = event.currentTarget.$nestedHeaderRun;

      if(event.button !== 0 || !run || run.group.draggable === false) return;
      if(run.children.some(column => column.draggable === false || column.type === 'order')) return;

      event.preventDefault();

      const downX = event.pageX;
      const downY = event.pageY;
      let dragCell;

      const onMouseMove = moveEvent => {
        if(!dragCell){
          if(Math.abs(moveEvent.pageX - downX) <= me.deltaStartColumnDrag &&
            Math.abs(moveEvent.pageY - downY) <= me.deltaStartColumnDrag) return;

          dragCell = me.createDragColumnCellEl(run.group);
          me.gridEl.classList.add(COLUMN_DRAGGING);
        }

        dragCell.style.left = (moveEvent.pageX - 10) + 'px';
        dragCell.style.top = (moveEvent.pageY - 10) + 'px';
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', upEvent => {
        document.removeEventListener('mousemove', onMouseMove);
        if(!dragCell) return;

        dragCell.remove();
        me.gridEl.classList.remove(COLUMN_DRAGGING);
        me.dropNestedHeaderRun(run, upEvent);
      }, {
        once: true
      });
    },
    dropNestedHeaderRun(run, event){
      const me = this;
      const rect = me.headerEl.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const geometry = me.getPinnedGeometry();

      if(x < 0 || x >= rect.width || event.clientY < rect.top || event.clientY >= rect.bottom) return;

      let side = null;
      if(x < (geometry.leftWidth || 24)){
        side = 'left';
      } else if(x >= geometry.viewport - (geometry.rightWidth || 24)){
        side = 'right';
      }

      // Keep the entire contiguous group segment, including hidden leaves inside it.
      const firstIndex = me.columnsIdIndexMap.get(run.children[0].id);
      const lastIndex = me.columnsIdIndexMap.get(run.children[run.children.length - 1].id);
      const moving = me.columns.slice(firstIndex, lastIndex + 1).filter(column => {
        return column.$headerPath?.[run.depth] === run.group && (column.pinned || null) === run.pinned;
      });
      const movingSet = new Set(moving);

      if(side){
        let pinnedWidth = 0;
        let centerCount = 0;

        me.columns.forEach(column => {
          if(column.hidden) return;
          if(movingSet.has(column) || column.pinned){
            pinnedWidth += column.width;
          } else {
            centerCount++;
          }
        });

        const gutter = me.scroller.isVerticalVisible() ? me.scroller.scrollBarWidth : 0;
        if(!centerCount || pinnedWidth + gutter + 48 > geometry.viewport) return;
      }

      let target;
      let after = false;
      for(const index of me.getRenderedColumnIndexes()){
        const column = me.columns[index];
        if(column.hidden || (column.pinned || null) !== side || !column.headerCellEl) continue;

        const box = column.headerCellEl.getBoundingClientRect();
        if(event.clientX < box.left || event.clientX >= box.right) continue;

        if(movingSet.has(column)) return;

        target = column;
        after = event.clientX >= (box.left + box.right) / 2 || column.type === 'order';
        break;
      }

      const columns = me.columns.filter(column => !movingSet.has(column));
      let index = -1;

      if(target){
        // Drop at the edge of a sibling group, not inside it.
        const targetGroup = target.$headerPath?.[run.depth];
        index = columns.indexOf(target);
        if(targetGroup){
          if(after){
            while(index + 1 < columns.length && columns[index + 1].$headerPath?.[run.depth] === targetGroup &&
              (columns[index + 1].pinned || null) === side) index++;
          } else {
            while(index > 0 && columns[index - 1].$headerPath?.[run.depth] === targetGroup &&
              (columns[index - 1].pinned || null) === side) index--;
          }
        }

        if(after) index++;
      } else if(side === 'left' || (!side && run.pinned === 'left')){
        index = columns.findIndex(column => column.pinned !== 'left');
      } else {
        index = columns.findIndex(column => column.pinned === 'right');
      }

      if(index === -1) index = columns.length;

      moving.forEach(column => {
        column.pinned = side;
      });

      const ordered = columns.slice(0, index).concat(moving, columns.slice(index));
      me.applyPinnedColumnOrder(me.orderPinnedColumns(ordered), side !== run.pinned);
    }
  };

  Object.assign(Grid.prototype, GridMixinNestedHeader);
})();
