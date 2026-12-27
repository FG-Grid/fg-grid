(() => {
  /**
	 * @mixin GridMixinColumnFlex
	 */
  const GridMixinColumnFlex = {
    calcFlexColumns(config, width){
      const me = this;
      const scrollBarWidth = 17;
      const flexAmount = me.flexAmount;
      let columns = me.columns;

      if(config){
        columns = config.columns;
      }

      let left = 0;
      let columnsWidthWithoutFlex = 0;

      if(width === undefined){
        const rect = me.containerEl.getBoundingClientRect();
        width = rect.width;
      }

      columns.forEach((column) => {
        if(!column.flex){
          columnsWidthWithoutFlex += column.width;
        }
      });

      let flexWidth = width - columnsWidthWithoutFlex - scrollBarWidth;

      let oneFlexWidth = flexWidth / flexAmount;
      columns.forEach(column => {
        column.left = left;

        if(column.flex){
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
