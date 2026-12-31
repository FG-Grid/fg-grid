(() => {
  /**
	 * @mixin GridMixinColumnFlex
	 */
  const GridMixinColumnFlex = {
    calcFlexColumns(config, width){
      const me = this;
      let scrollBarWidth = 17;
      let flexAmount = me.flexAmount;
      let columns = me.columns;

      if(config){
        columns = config.columns;
      }

      let left = 0;
      let columnsWidthWithoutFlex = 0;

      if(width === undefined){
        const rect = (me.sideBarHostEl || me.containerEl).getBoundingClientRect();
        width = rect.width;
      }

      const pinned = columns.some(column => !column.hidden && column.pinned);

      if(pinned && me.bodyEl && me.scroller){
        width = me.bodyEl.clientWidth;
        scrollBarWidth = me.scroller.isVerticalVisible() ? me.scroller.scrollBarWidth : 0;
        me.$flexScrollBarWidth = scrollBarWidth;
      }

      if(pinned){
        flexAmount = 0;
      }

      columns.forEach((column) => {
        if(pinned && column.hidden) return;
        if(!column.flex){
          columnsWidthWithoutFlex += column.width;
        } else if(pinned){
          flexAmount += column.flex;
        }
      });

      let flexWidth = width - columnsWidthWithoutFlex - scrollBarWidth;

      let oneFlexWidth = flexWidth / flexAmount;
      columns.forEach(column => {
        column.left = left;

        if(column.flex && (!pinned || !column.hidden)){
          let newColumnWidth = oneFlexWidth * column.flex;
          let minColumnWidth = column.minWidth || me.minColumnWidth;
          let maxColumnWidth = column.maxWidth;

          if(newColumnWidth < minColumnWidth){
            newColumnWidth = minColumnWidth;
          } else if(maxColumnWidth && newColumnWidth > maxColumnWidth){
            newColumnWidth = maxColumnWidth;
          }

          column.width = newColumnWidth;
        }

        if(!column.hidden){
          left += column.width;
        }
      });
    }
  };

  Object.assign(Grid.prototype, GridMixinColumnFlex);
})();
