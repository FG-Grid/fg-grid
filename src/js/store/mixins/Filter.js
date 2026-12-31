(() => {
  /**
   * @mixin StoreMixinFilter
   */
  const StoreMixinFilter = {
    createFilterConditionId(){
      const me = this;

      let id;
      do {
        me.filterConditionSeed = (me.filterConditionSeed || 0) + 1;
        id = 'fg-condition-' + me.filterConditionSeed;
      } while(me.filters.some(filter => filter.id === id));
      return id;
    },
    getFilterConditions(){
      const me = this;

      me.filters.forEach(filter => {
        if(!filter.id) filter.id = me.createFilterConditionId();
      });
      return me.filters.map(filter => ({
        ...filter,
        value: Array.isArray(filter.value) ? [...filter.value] : filter.value
      }));
    },
    applyFilterConditions(conditions){
      const me = this;

      me.filters = conditions;
      delete me.prevFilterColumn;
      if(me.rowGroups.length){
        me.filteredData = me.filters.reduce((data, filter) => me.filterData(data, filter.column, filter.value, filter.sign), me.data.slice());
        me.rowGroupDataForFiltering();
        me.sortGroupsForFiltering();
        me.generateDisplayedGroupedDataForFiltering();
        me.updateIndexes();
        if(!me.filters.length) delete me.filteredData;
      } else {
        me.reFilter(false);
        me.reSort();
      }
      if(me.filters.length) me.prevAction = 'filter';
      else delete me.prevAction;
    },
    removeFilter(column, sign, removePrevFilterColumn = true){
      const me = this;

      if (sign) {
        me.filters = me.filters.filter(filter => {
          if (filter.column.id === column.id && filter.sign === sign) return false;
          return true;
        });
      } else if(column) {
        me.filters = me.filters.filter(filter => filter.column.id!== column.id);
      } else {
        me.filters = [];
      }

      if(removePrevFilterColumn !== false){
        delete me.prevFilterColumn;
      }
    },
    clearFilter(column, sign) {
      const me = this;

      me.removeFilter(column, sign);

      me.reFilter(false);
      me.reSort();

      if(!column || me.filters.length === 0){
        delete me.prevAction;
        delete me.prevFilterColumn;
      }
    },
    clearFilterForGrouping(column, sign) {
      const me = this;
      const data = me.data.slice();

      me.removeFilter(column, sign);

      me.filteredData = me.filters.reduce((filteredData, filter) => {
        return me.filterData(filteredData, filter.column, filter.value, filter.sign);
      }, data);

      me.rowGroupDataForFiltering();
      me.sortGroupsForFiltering();
      me.generateDisplayedGroupedDataForFiltering();
      me.updateIndexes();

      if (me.filters.length === 0) {
        delete me.filteredData;
      }

      me.prevAction = 'filter';
    },
    reFilter(useSortedDataIfPossible = true) {
      const me = this;
      let data;

      if (useSortedDataIfPossible && me.prevAction === 'sort' && me.sortedData) {
        data = me.sortedData.slice();
      } else {
        data = me.data.slice();
      }

      me.filteredData = me.filters.reduce((filteredData, filter) => {
        return me.filterData(filteredData, filter.column, filter.value, filter.sign);
      }, data);
      me.displayedData = me.filteredData;

      me.updateIndexMapAfterFilter();

      if (me.filters.length === 0) {
        delete me.filteredData;
      }

      me.prevAction = 'filter';
    },
    filter(column, value, sign = '=', oneFilterPerColumn = false) {
      const me = this;
      let data;
      let totalReFilterRequired = false;

      if(!column){
        return;
      }

      const filters = me.filters;
      const columnIsAlreadyFiltered = filters.some(filter => {
        if(filter.column.id === column.id){
          return true;
        }
      });

      if (me.prevAction === 'sort' && me.sortedData && !columnIsAlreadyFiltered) {
        data = me.sortedData.slice();
      } else if (me.prevAction === 'filter' && me.prevFilterColumn?.id !== column.id &&  !columnIsAlreadyFiltered && me.filteredData) {
        data = me.filteredData.slice();
      } else if (me.prevAction === 'filter' && me.prevFilterColumn?.id !== column.id && !columnIsAlreadyFiltered) {
        totalReFilterRequired = true;
      } else if(columnIsAlreadyFiltered) {
        totalReFilterRequired = true;
      } else {
        data = me.data.slice();
      }

      me.removeFilter(column, sign);

      if(oneFilterPerColumn){
        me.filters = me.filters.filter(filter => filter.column.id!== column.id);
      }

      if (value !== null) {
        me.filters.push({
          column,
          value,
          sign
        });
      }

      if (totalReFilterRequired) {
        me.reFilter(false);
        me.reSort();
        me.prevAction = 'filter';
        me.prevFilterColumn = column;
        return;
      }

      me.filteredData = me.filterData(data, column, value, sign);
      me.displayedData = me.filteredData;

      me.updateIndexMapAfterFilter();

      me.prevAction = 'filter';
      me.prevFilterColumn = column;
    },
    filterForRowGrouping(column, value, sign = '=', oneFilterPerColumn = false) {
      const me = this;
      const data = me.data.slice();

      me.removeFilter(column, sign);

      if(oneFilterPerColumn){
        me.filters = me.filters.filter(filter => filter.column.id!== column.id);
      }

      if (value !== null) {
        me.filters.push({
          column,
          value,
          sign
        });
      }

      me.filteredData = me.filters.reduce((filteredData, filter) => {
        return me.filterData(filteredData, filter.column, filter.value, filter.sign);
      }, data);

      me.rowGroupDataForFiltering();
      me.sortGroupsForFiltering();
      me.generateDisplayedGroupedDataForFiltering();
      me.updateIndexes();

      me.prevAction = 'filter';
      me.prevFilterColumn = column;
    },
    updateIndexMapAfterFilter() {
      const me = this;

      me.memorizePrevRowIndexesMap();
      me.idRowIndexesMap = new Map();

      me.filteredData.forEach((item, index) => {
        me.idRowIndexesMap.set(item.id, index);
        item.rowIndex = index;
      });
    },
    filterData(data, column, value, sign) {
      let filteredData = [];

      if(Array.isArray(value)){
        value = value.map(v => String(v).toLocaleLowerCase());
      } else {
        value = String(value).toLocaleLowerCase();
      }

      const getItemValue = (item) => {
        let itemValue;
        if(column.getter){
          itemValue = column.getter({
            item,
            column
          });
        }
        else {
          itemValue = item[column.index];
        }

        return itemValue;
      };

      switch (sign) {
        // Contains
        case '=':
          if(Array.isArray(value)){
            if(value.length === 0){
              filteredData = data;
            } else {
              filteredData = data.filter(item => {
                const itemValue = String(getItemValue(item)).toLocaleLowerCase();

                return value.includes(itemValue);
              });
            }
          } else {
            filteredData = data.filter(item => {
              const itemValue = String(getItemValue(item)).toLocaleLowerCase();

              return itemValue.includes(value);
            });
          }
          break;
        // Not Contains
        case '!=':
          filteredData = data.filter(item => {
            const itemValue = String(getItemValue(item)).toLocaleLowerCase();

            return !itemValue.includes(value);
          });
          break;
        // Equals
        case '==':
          filteredData = data.filter(item => {
            const itemValue = String(getItemValue(item)).toLocaleLowerCase();

            return itemValue === value;
          });
          break;
        // Not Equals
        case '!==':
          filteredData = data.filter(item => {
            const itemValue = String(getItemValue(item)).toLocaleLowerCase();

            return itemValue !== value;
          });
          break;
        // Greater Than
        case '>':
          filteredData = data.filter(item => {
            const itemValue = getItemValue(item);

            return itemValue > value;
          });
          break;
        // Less Than
        case '<':
          filteredData = data.filter(item => {
            const itemValue = getItemValue(item);

            return itemValue < value;
          });
          break;
        // Starts with
        case 'a_':
          filteredData = data.filter(item => {
            const itemValue = String(getItemValue(item)).toLocaleLowerCase();

            return itemValue.startsWith(value);
          });
          break;
        // Ends with
        case '_a':
          filteredData = data.filter(item => {
            const itemValue = String(getItemValue(item)).toLocaleLowerCase();

            return itemValue.endsWith(value);
          });
          break;
        // Regex
        case 'regex':
          filteredData = data.filter(item => {
            const itemValue = String(getItemValue(item)).toLocaleLowerCase();

            return new RegExp(value).test(itemValue);
          });
          break;
        // Empty
        case 'empty':
          filteredData = data.filter(item => {
            const itemValue = getItemValue(item);

            switch (itemValue) {
              case undefined:
              case null:
              case '':
                return true;
            }

            return false;
          });
          break;
        // Not Empty
        case '!empty':
          filteredData = data.filter(item => {
            const itemValue = getItemValue(item);

            switch (itemValue) {
              case undefined:
              case null:
              case '':
                return false;
            }

            return true;
          });
          break;
        // Positive
        case '+':
          filteredData = data.filter(item => {
            const itemValue = getItemValue(item);

            return itemValue >= 0;
          });
          break;
        // Negative
        case '-':
          filteredData = data.filter(item => {
            const itemValue = getItemValue(item);

            return itemValue < 0;
          });
          break;
      }

      return filteredData;
    }
  };

  Object.assign(Fancy.Store.prototype, StoreMixinFilter);
})();
