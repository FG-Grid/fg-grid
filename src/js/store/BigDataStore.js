(() => {
  const { ColumnStorage, ColumnarQuery: Q } = Fancy;
  const NONE = 0xffffffff;
  const groupId = path => '@fg-group:' + path;
  const segment = value => encodeURIComponent(String(value));
  const groupPath = (storage, fields, slot) => fields.map(key => segment(storage.get(key,slot))).join('/');
  function findSpan(spans, index, start, end) {
    let lo = 0, hi = spans.length - 1;
    while (lo <= hi) {
      const m = (lo + hi) >>> 1, span = spans[m];
      if (index < span[start]) hi = m - 1;
      else if (index >= span[end]) lo = m + 1;
      else return span;
    }
  }

  /**
   * Opt-in Store for scalar, columnar data. No per-row object array or per-row
   * position Map is retained. Each instance owns its storage, view and indexes.
   */
  class BigDataStore {
    isColumnar = true;
    [Symbol.for('fg-grid.BigDataStore')] = true;
    sorters = [];
    filters = [];
    prevAction = '';
    selectedCount = 0;
    selected = null;
    groupDetails = Object.create(null);
    expandedGroups = Object.create(null);

    constructor(config = {}) {
      this.columns = config.columns || [];
      this.filterConditionSeed = 0;
      this.rowGroups = config.rowGroups || [];
      this.aggregations = config.aggregations || [];
      this.defaultRowGroupSort = config.defaultRowGroupSort || 'asc-string';
      this.initialExpansion = config.rowGroupExpanded || [];
      this.expansionOverrides = new Map();
      this.indexFields = Object.keys(config.dataIndexes || {});
      this.onChange = config.onChange;
      this.indexFields = [...new Set([...this.indexFields,...this.columns.filter(c=>c.dataIndex).map(c=>c.index)])];
      this.setData(config.data || []);
    }
    // Grid view metadata is attached once without re-encoding the source.
    attach(grid, config, columns) {
      if (this.grid && this.grid !== grid) throw new Error('BigDataStore is already attached to a grid');
      this.grid = grid;
      this.columns = columns;
      this.onGridChange = config.onChange;
      this.rowGroups = config.rowGroups || [];
      this.aggregations = config.aggregations || [];
      this.defaultRowGroupSort = config.defaultRowGroupSort;
      this.initialExpansion = config.rowGroupExpanded || [];
      this.expansionOverrides.clear();
      this.indexFields = [...new Set([...this.indexFields, ...Object.keys(config.dataIndexes || {})])];
      // A detached store may have been queried. The grid owns its view state.
      this.filters = [];
      this.sorters = [];
      this.buildIndexes();
      this.rebuild();
      this.releaseRetiredView();
    }
    detach(grid) {
      if (this.grid === grid) {
        this.grid = null;
        this.onGridChange = null;
        this.columns = this.columns.map(({index, type, getter}) => ({index,type,getter}));
        this.filters = [];
        this.sorters = [];
        this.rowGroups = [];
        this.aggregations = [];
        this.rebuild();
        this.releaseRetiredView();
      }
    }
    resolveColumn(column) {
      if (!column) throw new TypeError('Expected column');
      if (typeof column !== 'string') return column.id === undefined || !column.type ? {...column,id:column.id ?? column.index,type:column.type || (this.storage.columns.get(column.index)?.dictionary ? 'string' : 'number')} : column;
      const c = this.columns.find(c => c.index === column || c.id === column);
      if (c) return c.id === undefined || !c.type ? {...c,id:c.id ?? c.index,type:c.type || (this.storage.columns.get(c.index)?.dictionary ? 'string' : 'number')} : c;
      const col = this.storage.columns.get(column);
      if (!col && column !== 'id') throw new Error('Unknown column: ' + column);
      return {id:column,index:column,type:column === 'id' || col?.dictionary ? 'string' : 'number'};
    }
    createFilterConditionId() {
      let id;
      do { id = 'fg-condition-' + (++this.filterConditionSeed); } while (this.filters.some(f => f.id === id));
      return id;
    }
    getFilterConditions() {
      return this.filters.map(f => ({...f,value:Array.isArray(f.value) ? f.value.slice() : f.value}));
    }
    applyFilterConditions(conditions) {
      const next = conditions.map(f => ({...f,column:this.resolveColumn(f.column),id:f.id || this.createFilterConditionId(),value:Array.isArray(f.value) ? f.value.slice() : f.value}));
      next.forEach(f => Q.predicate(f.value,f.sign));
      this.filters = next;
      this.prevAction = 'filter';
      this.rebuild();
    }
    setSorters(sorters) {
      this.sorters = sorters.map(s => ({column:this.resolveColumn(s.column),dir:s.dir}));
      this.prevAction = 'sort';
      this.rebuild();
    }
    setData(data) {
      const storage = new ColumnStorage(data);
      this.storage = storage;
      this.selected = null;
      this.selectedCount = 0;
      this.indexes = new Map();
      this.buildIndexes();
      this.view = null;
      this.previous = null;
      this.retired = null;
      this.rebuild();
      this.memorizePrevRowIndexesMap();
    }
    buildIndexes() {
      this.indexes.clear();
      for (const key of this.indexFields) this.refreshIndex(key);
    }
    refreshIndex(key) {
      this.indexes.delete(key);
      const col = this.storage.columns.get(key);
      if (col?.dictionary) this.indexes.set(key,Q.buildIndex(col));
    }
    getDataTotal() { return this.storage.length; }
    getDisplayedDataTotal() { return this.view.length; }
    getValue(column, slot) {
      if (column.getter) return column.getter({ item: this.storage.row(slot), column });
      return this.storage.get(column.index, slot);
    }
    getRowIndexById(id, view = this.view) {
      if (!view) return undefined;
      const group = view.groupPositions.get(String(id));
      if (group !== undefined) return group;
      const slot = this.storage.slotById(id);
      if (slot === undefined) return undefined;
      const raw = view.inverse ? view.inverse[slot] : slot;
      if (raw === NONE || raw >= view.count) return undefined;
      if (!view.grouped) return raw;
      const span = findSpan(view.leaves,raw,'raw','rawEnd');
      return span ? span.start + raw - span.raw : undefined;
    }
    getPrevRowIndexById(id) { return this.getRowIndexById(id,this.previous); }
    memorizePrevRowIndexesMap() { this.previous = this.view; }
    materialize(slot, rowIndex) {
      const item = this.storage.row(slot);
      item.originalRowIndex = slot;
      item.rowIndex = rowIndex;
      item.$selected = this.isSelected(slot);
      if (this.rowGroups.length) item.$rowGroupValue = groupPath(this.storage,this.rowGroups,slot);
      return item;
    }
    getItemByRowIndex(index) {
      index = Number(index);
      if (!Number.isInteger(index) || index < 0 || index >= this.view.length) return undefined;
      const view = this.view;
      if (!view.grouped) return this.materialize(view.order ? view.order[index] : index,index);
      const span = findSpan(view.spans,index,'start','end');
      if (!span) return undefined;
      return span.node || this.materialize(view.order[span.raw + index - span.start],index);
    }
    getItemById(id) {
      const key = String(id);
      if (key.startsWith('@fg-group:')) return this.view.groups.get(key) || this.retired?.groups.get(key);
      const slot = this.storage.slotById(id);
      if (slot === undefined) return undefined;
      const index = this.getRowIndexById(id) ?? this.getRowIndexById(id,this.retired) ?? slot;
      return this.materialize(slot,index);
    }
    getDataRange(start = 0, count = 100) {
      if (!Number.isSafeInteger(start) || start < 0 || !Number.isSafeInteger(count) || count < 0) throw new RangeError('Invalid data range');
      const result = [], end = Math.min(this.getDisplayedDataTotal(),start+count);
      for (let i = Math.max(0,start); i < end; i++) result.push(this.getItemByRowIndex(i));
      return result;
    }
    getData() { return this.getDataRange(0,this.getDisplayedDataTotal()); }
    get rowCount() { return this.getDataTotal(); }
    get displayedRowCount() { return this.getDisplayedDataTotal(); }
    getColumnData(column) {
      column = this.resolveColumn(column);
      if (!column.index) return false;
      return Array.from({length:this.storage.length},(_,i) => this.getValue(column,i));
    }
    getUniqueColumnData(column) {
      column = this.resolveColumn(column);
      if (column.getter) { const result = new Set(); for (let i=0;i<this.storage.length;i++) result.add(this.getValue(column,i)); return [...result].sort(); }
      const col = this.storage.columns.get(column.index);
      if (col?.dictionary) return col.dictionary.slice().sort();
      const values = new Set();
      for (let i = 0; i < this.storage.length; i++) values.add(this.storage.get(column.index,i));
      return Array.from(values).sort();
    }
    get memoryBytes() {
      let size = this.storage.byteLength + (this.selected?.byteLength || 0);
      for (const index of this.indexes.values()) size += index.offsets.byteLength + index.postings.byteLength;
      const buffers = new Set();
      for (const view of [this.view,this.previous,this.retired]) if (view) {
        for (const arr of [view.order,view.inverse]) if (arr && !buffers.has(arr.buffer)) {
          buffers.add(arr.buffer); size += arr.buffer.byteLength;
        }
      }
      return size;
    }

    rebuild() {
      const n = this.storage.length;
      const grouped = this.rowGroups.length > 0;
      let order = null, inverse = null, count = n;
      if (grouped || this.sorters.length || this.filters.length) {
        let filters = this.filters;
        // Exact or single-dictionary-match filter can start directly from postings.
        if (filters.length) {
          const first = filters[0], index = this.indexes.get(first.column.index);
          const col = this.storage.columns.get(first.column.index);
          if (index && !first.column.getter) {
            const test = Q.predicate(first.value,first.sign), codes = [];
            for (let i=0;i<col.dictionary.length;i++) if (test(col.dictionary[i])) codes.push(i);
            if (codes.length <= 1) {
              order = codes.length ? index.postings.slice(index.offsets[codes[0]],index.offsets[codes[0]+1]) : new Uint32Array(0);
              filters = filters.slice(1);
            }
          }
        }
        order ||= Q.typedOrder(n);
        if (filters.length) order = Q.filterSlots(order,filters,this.storage,this.getValue.bind(this));
        count = order.length;
        if (this.sorters.length || grouped) {
          const scratch = new Uint32Array(count);
          // The most recently added sort is the primary sort in the legacy Store.
          for (let i = 0; i < this.sorters.length; i++) {
            const {column,dir} = this.sorters[i];
            const index = !this.filters.length && i === 0 && this.sorters.length === 1 ?
              this.indexes.get(column.index) : undefined;
            Q.sortSlots(order,column,dir,this.storage,this.getValue.bind(this),scratch,index);
          }
          // Stable group keys are applied last, leaving sorted order within leaves.
          for (let i = this.rowGroups.length-1; i >= 0; i--) {
            const key = this.rowGroups[i];
            const index = !this.filters.length && !this.sorters.length && i === this.rowGroups.length-1 ?
              this.indexes.get(key) : undefined;
            Q.sortSlots(order,{index:key,type:'string'},'ASC',this.storage,this.getValue.bind(this),scratch,index);
          }
        }
        inverse = new Uint32Array(n);
        inverse.fill(NONE);
        for (let i = 0; i < count; i++) inverse[order[i]] = i;
      }
      const old = this.view;
      this.retired = old;
      this.previous = old;
      const view = { order,inverse,count,length:count,grouped,groups:new Map(),groupPositions:new Map(),spans:[],leaves:[],roots:[] };
      this.view = view;
      if (grouped) {
        view.roots = this.buildGroups(view,0,0,count,'');
        this.flattenGroups();
      } else {
        this.groupDetails = Object.create(null);
        this.groupDetailsForFiltering = this.groupDetails;
        this.expandedGroups = Object.create(null);
      }
      if (!this.grid) this.releaseRetiredView();
    }
    isExpanded(path) {
      if (this.expansionOverrides.has(path)) return this.expansionOverrides.get(path);
      if (typeof this.initialExpansion === 'function') return Boolean(this.initialExpansion(path));
      if (Array.isArray(this.initialExpansion)) return this.initialExpansion.includes(path);
      return this.initialExpansion === true;
    }
    buildGroups(view,level,start,end,parent) {
      const key = this.rowGroups[level], nodes = [], col = this.storage.columns.get(key);
      const fastValues = col && !col.nulls && (!col.dictionary || new Set(col.dictionary.map(String)).size === col.dictionary.length) ? col.values : null;
      let i = start;
      while (i < end) {
        const slot = view.order[i], value = this.storage.get(key,slot);
        const part = segment(value), path = parent ? parent + '/' + part : part;
        let j = i+1;
        if (fastValues) {
          const code = fastValues[slot];
          while (j < end && (fastValues[view.order[j]] === code || Object.is(fastValues[view.order[j]],code))) j++;
        } else while (j < end && segment(this.storage.get(key,view.order[j])) === part) j++;
        const node = { id:groupId(path), $isGroupRow:true, $rowGroupValue:path, $rowDisplayGroupValue:String(value),
          $groupLevel:level, $hasChildrenGroups:level+1<this.rowGroups.length, start:i,end:j,amount:j-i,
          rowIndex:-1,expanded:this.isExpanded(path),$agValues:{} };
        if (node.$hasChildrenGroups) node.children = this.buildGroups(view,level+1,i,j,path);
        node.childrenAmount = node.children?.length ?? node.amount;
        for (const ag of this.aggregations) node.$agValues[ag.index] = this.aggregate(ag,view.order,i,j);
        view.groups.set(node.id,node);
        nodes.push(node); i=j;
      }
      const dir = String(this.defaultRowGroupSort).startsWith('desc') ? -1 : 1;
      if (String(this.defaultRowGroupSort).endsWith('amount')) nodes.sort((a,b)=>dir*(a.amount-b.amount));
      else nodes.sort((a,b)=>dir*a.$rowDisplayGroupValue.localeCompare(b.$rowDisplayGroupValue));
      return nodes;
    }
    aggregate(ag,order,start,end) {
      let sum=0,min=Infinity,max=-Infinity,count=0;
      if (typeof ag.fn === 'function') {
        return ag.fn(Array.from(order.subarray(start,end),slot=>this.storage.get(ag.index,slot)));
      }
      for (let i=start;i<end;i++) {
        const value=this.storage.get(ag.index,order[i]);
        if (value==null || !Number.isFinite(Number(value))) continue;
        const v=Number(value); sum+=v; if(v<min)min=v; if(v>max)max=v; count++;
      }
      switch(ag.fn){case 'sum':return sum;case 'avg':return count?Number((sum/count).toFixed(2)):null;
        case 'min':return count?min:null;case 'max':return count?max:null;case 'count':return count;default:return '';}
    }
    flattenGroups() {
      const view = this.view;
      view.spans = []; view.leaves=[]; view.groupPositions=new Map();
      this.groupDetails=Object.create(null); this.expandedGroups=Object.create(null);
      for (const node of view.groups.values()) {
        node.rowIndex=-1; node.expanded=this.isExpanded(node.$rowGroupValue);
        this.groupDetails[node.$rowGroupValue]=node;
        if (node.expanded) this.expandedGroups[node.$rowGroupValue]=true;
      }
      let pos=0;
      const visit=nodes=>{
        for(const node of nodes) {
          node.rowIndex=pos; view.groupPositions.set(node.id,pos);
          view.spans.push({start:pos,end:++pos,node});
          if(!node.expanded)continue;
          if(node.children) visit(node.children);
          else {
            const span={start:pos,end:pos+node.amount,raw:node.start,rawEnd:node.end};
            view.spans.push(span);view.leaves.push(span);pos=span.end;
          }
        }
      };
      visit(view.roots); view.length=pos;
      // Display spans may be reordered by amount; raw spans must remain sorted.
      view.leaves.sort((a,b)=>a.raw-b.raw);
      this.groupDetailsForFiltering=this.groupDetails;
      this.updateGroupSelection();
    }
    reConfigRowGroups(groups) {
      if (groups.join('\0') !== this.rowGroups.join('\0')) { this.expansionOverrides.clear(); this.initialExpansion=[]; }
      this.rowGroups=groups.slice();this.rebuild();
    }
    changeExpansion(change) {
      // Preserve the old view's position index for the original row animation.
      this.previous=this.view;
      this.retired=this.view;
      this.view={...this.view};
      change(); this.flattenGroups();
      if(!this.grid) this.releaseRetiredView();
    }
    expand(group) { this.changeExpansion(()=>this.expansionOverrides.set(group,true)); }
    collapse(group) { this.changeExpansion(()=>this.expansionOverrides.set(group,false)); }
    toggleExpand(group) { this.isExpanded(group)?this.collapse(group):this.expand(group); }
    expandForFiltering(group) { this.expand(group); }
    collapseForFiltering(group) { this.collapse(group); }
    expandAll() { this.changeExpansion(()=>{ for(const g of this.view.groups.values())this.expansionOverrides.set(g.$rowGroupValue,true); }); }
    collapseAll() { this.changeExpansion(()=>{ for(const g of this.view.groups.values())this.expansionOverrides.set(g.$rowGroupValue,false); }); }

    sort(column,dir='ASC',multi=false) {
      column = this.resolveColumn(column);
      this.sorters=multi?this.sorters.filter(s=>s.column.id!==column.id):[];
      this.sorters.push({column,dir});this.prevAction='sort';this.rebuild();
    }
    clearSort(column,multi) {
      if (column) column = this.resolveColumn(column);
      this.sorters=column&&multi?this.sorters.filter(s=>s.column.id!==column.id):[];this.rebuild();
    }
    removeFilter(column,sign) {
      if (column) column = this.resolveColumn(column);
      this.filters=column?this.filters.filter(f=>f.column.id!==column.id || sign&&f.sign!==sign):[];
    }
    filter(column,value,sign='=',oneFilterPerColumn=false) {
      if(!column)return;
      column = this.resolveColumn(column);
      if(value!==null) Q.predicate(value,sign); // validate before changing state
      this.removeFilter(column,oneFilterPerColumn?undefined:sign);
      if(value!==null)this.filters.push({id:this.createFilterConditionId(),column,value:Array.isArray(value)?value.slice():value,sign});
      this.prevAction='filter';this.rebuild();
    }
    clearFilter(column,sign) { this.removeFilter(column,sign);this.rebuild(); }
    filterForRowGrouping(...args) { this.filter(...args); }
    clearFilterForGrouping(...args) { this.clearFilter(...args); }

    isSelected(slot) { return Boolean(this.selected && (this.selected[slot>>>3] & (1<<(slot&7)))); }
    setSelected(slot,value) {
      this.selected ||= new Uint8Array(Math.ceil(this.storage.length/8));
      const was=this.isSelected(slot);
      if(was===value)return;
      if(value)this.selected[slot>>>3]|=1<<(slot&7);
      else this.selected[slot>>>3]&=~(1<<(slot&7));
      this.selectedCount+=value?1:-1;
    }
    selectRowItem(item,value=true) {
      const slot=this.storage.slotById(item.id);
      if(slot!==undefined){this.setSelected(slot,Boolean(value));item.$selected=Boolean(value);this.updateGroupSelection();}
    }
    selectGroupRowItems(item,value=true) {
      const node=this.view.groups.get(item.id);
      if(node)for(let i=node.start;i<node.end;i++)this.setSelected(this.view.order[i],Boolean(value));
      this.updateGroupSelection();
    }
    selectAll(value=true) {
      if(value){this.selected=new Uint8Array(Math.ceil(this.storage.length/8));this.selected.fill(255);this.selectedCount=this.storage.length;}
      else {this.selected=null;this.selectedCount=0;}
      this.updateGroupSelection();
    }
    updateGroupSelection() {
      if(!this.view?.grouped)return;
      for(const node of this.view.groups.values()){
        let n=0;
        if(this.selectedCount===this.storage.length)n=node.amount;
        else if(this.selectedCount)for(let i=node.start;i<node.end;i++)if(this.isSelected(this.view.order[i]))n++;
        node.selectedStatus=!n?false:n===node.amount?'full':'partly';node.$selected=node.selectedStatus==='full';
      }
    }
    getSelectedCount(){return this.selectedCount;}
    isItemSelected(id){const slot=this.storage.slotById(id);return slot!==undefined&&this.isSelected(slot);}
    getSelection(){
      const items=[];
      if(this.selectedCount)for(let i=0;i<this.storage.length;i++)if(this.isSelected(i))items.push(this.getItemById(this.storage.idAt(i)));
      return items;
    }
    getPrevVisibleRowIndex(i){return this.getPrevPageVisibleRowIndex(i,1);}
    getNextVisibleRowIndex(i){return this.getNextPageVisibleRowIndex(i,1);}
    getPrevPageVisibleRowIndex(i,n){for(let j=i-1;j>=0;j--)if(!this.getItemByRowIndex(j)?.$isGroupRow&&!--n)return j;}
    getNextPageVisibleRowIndex(i,n){for(let j=i+1;j<this.view.length;j++)if(!this.getItemByRowIndex(j)?.$isGroupRow&&!--n)return j;}

    setById(id,key,value){
      const slot=this.storage.slotById(id);if(slot===undefined)return false;
      const changes=typeof key==='object'?Object.entries(key):[[key,value]];
      const events=[];
      for(const [field,next] of changes){
        const oldValue=this.storage.get(field,slot);this.storage.set(field,slot,next);
        if(oldValue!==next)events.push({id:String(id),key:field,value:next,oldValue});
      }
      const changed = new Set(events.map(event=>event.key));
      for (const field of changed) if (this.indexFields.includes(field)) this.refreshIndex(field);
      const affectsView = this.rowGroups.some(key=>changed.has(key)) ||
        this.aggregations.some(ag=>changed.has(ag.index)) ||
        [...this.sorters,...this.filters].some(({column})=>column.getter || changed.has(column.index));
      if (affectsView) this.rebuild();
      const item=this.getItemById(id);
      for(const event of events){ this.onChange?.({...event,item}); this.onGridChange?.({...event,item}); }
      return item;
    }
    // Structural mutations repack columns, not row objects. O(N) by design.
    replaceSlots(length,readSlot,added=[]) {
      const old=this.storage, oldSelected=this.selected, oldCount=this.selectedCount;
      const next=new ColumnStorage([]);
      next.length=length;
      next.readIds(length,i=>{const s=readSlot(i);return s>=0?old.idAt(s):added[-s-1].id;});
      const fields=new Set(old.columns.keys());
      for(const row of added)for(const key of Object.keys(row))if(!['id','rowIndex','originalRowIndex','$selected','$rowGroupValue','$isGroupRow'].includes(key))fields.add(key);
      for(const key of fields)next.columns.set(key,ColumnStorage.encode(length,i=>{
        const s=readSlot(i);return s>=0?old.get(key,s):added[-s-1][key];
      }));
      this.storage=next;this.selected=null;this.selectedCount=0;
      if(oldCount)for(let i=0;i<length;i++){const s=readSlot(i);if(s>=0&&(oldSelected[s>>>3]&(1<<(s&7))))this.setSelected(i,true);}
      this.view=null;this.previous=null;this.retired=null;this.buildIndexes();this.rebuild();this.memorizePrevRowIndexesMap();
    }
    add(items,position) {
      const rows=(Array.isArray(items)?items:[items]).map(item=>({...item}));
      const ids=new Set();let seed=this.storage.length;
      for(const row of rows){
        if(row.id===undefined){while(this.storage.slotById(seed)!==undefined||ids.has(String(seed)))seed++;row.id=String(seed++);}
        const id=String(row.id);if(ids.has(id)||this.storage.slotById(id)!==undefined)throw new Error('Duplicate row id: '+id);ids.add(id);
      }
      const pos=Math.max(0,Math.min(this.storage.length,typeof position==='object'?position.originalRowIndex:position??this.storage.length));
      this.replaceSlots(this.storage.length+rows.length,i=>i<pos?i:i<pos+rows.length?-(i-pos)-1:i-rows.length,rows);
    }
    remove(rows) {
      const list=Array.isArray(rows)?rows:[rows], removed=new Set();
      for(const row of list){
        const slot=this.storage.slotById(typeof row==='object'?row.id:row);
        if(slot!==undefined)removed.add(slot);
      }
      if(!removed.size)return;
      const keep=new Uint32Array(this.storage.length-removed.size);
      for(let i=0,j=0;i<this.storage.length;i++)if(!removed.has(i))keep[j++]=i;
      this.replaceSlots(keep.length,i=>keep[i]);
    }
    releaseRetiredView(){this.retired=null;this.previous=this.view;}
    destroy(){if(this.grid) throw new Error('Destroy the grid before destroying its BigDataStore');this.storage=null;this.view=null;this.previous=null;this.retired=null;this.indexes.clear();this.selected=null;this.groupDetails=Object.create(null);this.groupDetailsForFiltering=this.groupDetails;this.expandedGroups=Object.create(null);this.expansionOverrides.clear();this.filters=[];this.sorters=[];}
  }

  Fancy.BigDataStore=BigDataStore;
})();
