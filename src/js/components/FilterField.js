(() => {
  const {
    FIELD_DISABLED,
    FILTER_FIELD,
    FILTER_FIELD_INPUT,
    FILTER_FIELD_SIGN,
    FILTER_FIELD_LIST_ITEM,
    FILTER_FIELD_LIST_ITEM_TEXT,
    FILTER_FIELD_LIST_ITEM_IN,
    FILTER_FIELD_LIST,
    FILTER_FIELD_TEXT,
    FIELD_COMBO_BUTTON,
    FIELD_COMBO_LIST,
    FIELD_COMBO_LIST_ITEM,
    FIELD_COMBO_LIST_ITEM_TEXT,
    FILTER_FIELD_COMBO_CONTAINER,
    INPUT_CHECKBOX,
    BBAR,
    BUTTON,
    SIDE_FILTER_POPUP
  } = Fancy.cls;

  const FancyIconSignPaths = {
    'Clear': 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    'Contains': 'M19,10H5V8H19V10M19,16H5V14H19V16Z',
    'Not Contains': 'M21,10H9V8H21V10M21,16H9V14H21V16M4,5H6V16H4V5M6,18V20H4V18H6Z',
    'Equals': 'M 10.56 10 L 1.508 10 L 1.508 8 L 10.56 8 L 10.56 10 M 10.56 16 L 1.508 16 L 1.508 14 L 10.56 14 L 10.56 16 Z M 22.009 10.01 L 12.984 10.01 L 12.984 8.01 L 22.009 8.01 L 22.009 10.01 M 22.009 16.01 L 12.984 16.01 L 12.984 14.01 L 22.009 14.01 L 22.009 16.01 Z',
    'Not Equals': 'M 12.368 10 L 5.449 10 L 5.449 8 L 12.368 8 L 12.368 10 M 12.368 16 L 5.449 16 L 5.449 14 L 12.368 14 L 12.368 16 Z M 23.009 10.01 L 15.05 10.01 L 15.05 8.01 L 23.009 8.01 L 23.009 10.01 M 23.009 16.01 L 15.05 16.01 L 15.05 14.01 L 23.009 14.01 L 23.009 16.01 Z M 2.585 4.076 L 2.575 13.265 L 0.54 13.277 L 0.55 4.087 L 2.585 4.076 M 6.653 13.252 L 6.621 13.255 L 6.649 13.243 L 6.616 13.239 L 6.653 13.252 Z M 2.569 15.074 L 2.559 17.22 L 0.524 17.223 L 0.534 15.077 L 2.569 15.074 M 6.637 17.217 L 6.605 17.218 L 6.633 17.215 L 6.6 17.214 L 6.637 17.217 Z',
    'Empty': 'M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z',
    'Not Empty': 'M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z',
    'Starts with': 'M11.14 4L6.43 16H8.36L9.32 13.43H14.67L15.64 16H17.57L12.86 4M12 6.29L14.03 11.71H9.96M4 18V15H2V20H22V18Z',
    'Ends with': 'M11.14 4L6.43 16H8.36L9.32 13.43H14.67L15.64 16H17.57L12.86 4M12 6.29L14.03 11.71H9.96M20 14V18H2V20H22V14Z',
    'Regex': 'M16,16.92C15.67,16.97 15.34,17 15,17C14.66,17 14.33,16.97 14,16.92V13.41L11.5,15.89C11,15.5 10.5,15 10.11,14.5L12.59,12H9.08C9.03,11.67 9,11.34 9,11C9,10.66 9.03,10.33 9.08,10H12.59L10.11,7.5C10.3,7.25 10.5,7 10.76,6.76V6.76C11,6.5 11.25,6.3 11.5,6.11L14,8.59V5.08C14.33,5.03 14.66,5 15,5C15.34,5 15.67,5.03 16,5.08V8.59L18.5,6.11C19,6.5 19.5,7 19.89,7.5L17.41,10H20.92C20.97,10.33 21,10.66 21,11C21,11.34 20.97,11.67 20.92,12H17.41L19.89,14.5C19.7,14.75 19.5,15 19.24,15.24V15.24C19,15.5 18.75,15.7 18.5,15.89L16,13.41V16.92H16V16.92M5,19A2,2 0 0,1 7,17A2,2 0 0,1 9,19A2,2 0 0,1 7,21A2,2 0 0,1 5,19H5Z',
    'Greater Than': 'M5.5,4.14L4.5,5.86L15,12L4.5,18.14L5.5,19.86L19,12L5.5,4.14Z',
    'Less Than': 'M18.5,4.14L19.5,5.86L8.97,12L19.5,18.14L18.5,19.86L5,12L18.5,4.14Z',
    'chevron': 'M11.293 6.293a1 1 0 0 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 9.586l3.293-3.293z'
  };

  const FancyTextSign = {
    'Clear': '=',
    'List': 'in',
    'Contains': '=',
    'Not Contains': '!=',
    'Equals': '==',
    'Not Equals': '!==',
    'Empty': 'empty',
    'Not Empty': '!empty',
    'Starts with': 'a_',
    'Ends with': '_a',
    'Regex': 'regex',
    'Greater Than': '>',
    'Less Than': '<',
    'Positive': '+',
    'Negative': '-',
    'True': 'T',
    'False': 'F'
  };

  const FancySignText = {
    '=': 'Clear',
    '=': 'Contains',
    'in': 'List',
    '!=': 'Not Contains',
    '==': 'Equals',
    '!==': 'Not Equals',
    'empty': 'Empty',
    '!empty': 'Not Empty',
    'a_': 'Starts with',
    '_a': 'Ends with',
    'regex': 'Regex',
    '>': 'Greater Than',
    '<': 'Less Than',
    '+': 'Positive',
    '-': 'Negative',
    'T': 'True',
    'F': 'False'
  };

  const { div, input, checkbox } = Fancy;

  class FilterField {
    sign = '=';
    defaultSign = '=';
    value = '';
    disabled = false;
    minListWidth = 140;
    constructor(config) {
      Object.assign(this, config);

      this.render();
      this.ons();
    }
    render() {
      const me = this;
      const cls = [FILTER_FIELD];

      me.disabled && cls.push(FIELD_DISABLED);

      const el = div(cls);

      me.container = me.renderTo;

      const elSign = div(FILTER_FIELD_SIGN);
      elSign.innerHTML = [
        '<svg width="17" height="17" viewBox="0 0 24 24" style="vertical-align: middle; fill: currentcolor;">',
        '<path d=""></path>',
        '</svg>'
      ].join('');
      me.elSign = elSign;

      const elInput = input(FILTER_FIELD_INPUT);
      if(me.column.type === 'boolean' && (me.value === true || me.value === false)){
        switch (me.value) {
          case true:
            me.$replacedSign = 'T';
            elInput.value = me.lang.sign.t;
            break;
          case false:
            me.$replacedSign = 'F';
            elInput.value = me.lang.sign.f;
            break;
        }
      } else if(Array.isArray(me.value)) {
        const keysAsString = me.value.join(',');

        elInput.value = `(${me.value.length}) ${keysAsString}`;
      }
      else {
        elInput.value = me.value;
      }
      me.input = elInput;

      if(me.disabled){
        me.input.disabled = true;
      }

      const elText = div(FILTER_FIELD_TEXT);
      me.elText = elText;

      const elButton = div(FIELD_COMBO_BUTTON, {
        display: 'none'
      });
      elButton.innerHTML = [
        '<svg width="16px" height="16px" viewBox="0 0 16 16" style="vertical-align: middle; fill: currentcolor;">',
        `<path d="${FancyIconSignPaths.chevron}"></path>`,
        '</svg>'
      ].join('');
      me.elButton = elButton;

      el.append(elSign, elInput, elButton, elText);
      me.el = el;

      me.updateUI(FancySignText[me.sign || me.defaultSign]);

      me.container.appendChild(el);
    }
    ons() {
      const me = this;

      me.abortController = new AbortController();
      const { signal } = me.abortController;

      me.debouceInputFn = Fancy.debounce(me.onInput.bind(this), 300);
      me.input.addEventListener('input', me.debouceInputFn, { signal });
      me.input.addEventListener('focus', me.#onFocus.bind(this), { signal });
      me.elSign.addEventListener('click', me.signClick.bind(this), { signal });
      me.elButton.addEventListener('click', me.buttonClick.bind(this), { signal });
    }
    uns(){
      this.abortController.abort();
    }
    destroy(){
      const me = this;

      me.destroyed = true;
      me.uns();
      me.closePopups();
      me.el.remove();
    }
    signClick(e){
      const me = this;

      if(me.destroyed) return;
      if(!me.column.type){
        console.warn('FG-Grid: To use column header filter, column type should be set');
        return;
      }

      if(!me.elComboList?.isConnected){
        requestAnimationFrame(() => {
          if(me.destroyed || !me.el.isConnected) return;
          me.hideAllOpenedComboList();
          me.showComboList();
        });
      } else {
        me.destroyComboList();
      }
    }
    buttonClick(){
      const me = this;

      if(!me.elComboButtonList?.isConnected){
        requestAnimationFrame(() => {
          if(me.destroyed || !me.el.isConnected) return;
          me.hideAllOpenedComboList();
          me.showComboButtonList();
        });
      } else {
        me.destroyComboButtonList();
      }
    }
    showComboButtonList(){
      const me = this;

      const elRect = me.el.getBoundingClientRect();
      let top = elRect.top + window.scrollY - 1 + elRect.height;
      let left = elRect.left + window.scrollX;
      let width = elRect.width;

      if(width < me.minListWidth){
        width = me.minListWidth;
      }

      const containerEl = div([FILTER_FIELD_COMBO_CONTAINER, 'fg-theme-' + me.theme], {
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`
      });

      const comboEl = div(FIELD_COMBO_LIST, {
        position: 'static'
      });

      if(me.items === undefined) me.generateItems();
      const fragment = document.createDocumentFragment();
      me.items.forEach(item => {
        const itemEl = div(FIELD_COMBO_LIST_ITEM);
        itemEl.$filterItem = item;
        itemEl.setAttribute('value', String(item.value));
        if(item.hidden) itemEl.style.display = 'none';
        const check = checkbox(INPUT_CHECKBOX);
        check.checked = item.checked !== false;
        const text = div(FIELD_COMBO_LIST_ITEM_TEXT);
        text.textContent = String(item.text ?? '');
        itemEl.append(check, text);
        fragment.append(itemEl);
      });
      comboEl.append(fragment);

      const searchField = input(FILTER_FIELD_INPUT, {});
      searchField.setAttribute('placeholder', me.lang.search);
      me.searchField = searchField;

      const debounceInputFn = Fancy.debounce(me.onInputKeyDown.bind(this), 300);
      searchField.addEventListener('input', debounceInputFn.bind(me));

      const bbar = div(BBAR, {
        justifyContent: 'flex-end'
      });

      const selectButtonEl = div(BUTTON, {
        marginRight: '3px',
        display: 'flex',
        gap: '3px',
        padding: '0px 3px'
      });

      const selectCheckBoxEl = checkbox(INPUT_CHECKBOX);
      const selectAllText = div();
      selectAllText.innerHTML = me.lang.selectAll;
      selectButtonEl.appendChild(selectCheckBoxEl);
      selectButtonEl.appendChild(selectAllText);

      selectButtonEl.addEventListener('click', me.onButtonSelectAllClick.bind(this));

      me.selectCheckBox = selectCheckBoxEl;
      me.updateSelectAllCheckBox();

      const resetButtonEl = div(BUTTON);

      const resetButtonText = div();
      resetButtonText.innerHTML = me.lang.reset;
      resetButtonEl.appendChild(resetButtonText);

      resetButtonEl.addEventListener('click', me.buttonResetClick.bind(this));

      bbar.appendChild(selectButtonEl);
      bbar.appendChild(resetButtonEl);

      containerEl.append(searchField, comboEl, bbar);

      comboEl.addEventListener('click', me.onComboListClick.bind(this));

      document.body.appendChild(containerEl);
      me.elComboButtonList = containerEl;
      me.registerPopup(containerEl);
    }
    registerPopup(el){
      const me = this;

      el.$filterFieldOwner = me;
      me.onDocMouseDownFn ||= me.onDocMouseDown.bind(me);
      document.addEventListener('mousedown', me.onDocMouseDownFn);
      if(!me.sideBar) return;
      el.classList.add(SIDE_FILTER_POPUP);
      el.addEventListener('keydown', event => {
        event.stopPropagation();
        if(event.key === 'Escape') me.closePopups();
      });
      const rect = el.getBoundingClientRect();
      const anchor = me.el.getBoundingClientRect();
      el.style.left = Math.max(window.scrollX + 4, Math.min(window.scrollX + anchor.left, window.scrollX + window.innerWidth - rect.width - 4)) + 'px';
      if(rect.bottom > window.innerHeight - 4 && anchor.top > rect.height){
        el.style.top = (window.scrollY + anchor.top - rect.height + 1) + 'px';
      }
    }
    hideAllOpenedComboList(){
      document.body.querySelectorAll(`.${FILTER_FIELD_LIST},.${FILTER_FIELD_COMBO_CONTAINER}`).forEach(el => {
        if(el.$filterFieldOwner) el.$filterFieldOwner.closePopups();
        else el.remove();
      });
    }
    closePopups(){
      const me = this;

      me.destroyComboList();
      me.destroyComboButtonList();
      if(me.onDocMouseDownFn) document.removeEventListener('mousedown', me.onDocMouseDownFn);
    }
    destroyComboButtonList(){
      this.elComboButtonList?.remove();
      delete this.elComboButtonList;
      if(!this.elComboList && this.onDocMouseDownFn) document.removeEventListener('mousedown', this.onDocMouseDownFn);
    }
    #onFocus(event){
      const me = this;

      me.onFocus?.();
    }
    onInput(event){
      const me = this;

      if(me.destroyed) return;
      const sign = me.sign || me.defaultSign;
      const value = event.target.value;

      !me.preventFire && me.onChange?.(value, sign, me.column, me.signWasChanged);
      delete me.signWasChanged;
    }
    destroyComboList(){
      this.elComboList?.remove();
      delete this.elComboList;
      if(!this.elComboButtonList && this.onDocMouseDownFn) document.removeEventListener('mousedown', this.onDocMouseDownFn);
    }
    showComboList(){
      const me = this;

      const elRect = me.el.getBoundingClientRect();
      const elSignRect = me.elSign.getBoundingClientRect();
      const top = elSignRect.top + window.scrollY - 1 + elSignRect.height;
      const left = elSignRect.left + window.scrollX;
      let width = elRect.width;

      if(width < me.minListWidth){
        width = me.minListWidth;
      }

      const el = div([FILTER_FIELD_LIST, 'fg-theme-' + me.theme], {
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`
      });

      let signs = [];

      switch(me.column.type){
        case 'string':
          signs.push('Clear');
          me.column.filter?.list && signs.push('List');
          signs.push(...['Contains', 'Not Contains', 'Equals', 'Not Equals', 'Empty', 'Not Empty', 'Starts with', 'Ends with', 'Regex']);
          break;
        case 'number':
          signs.push('Clear');
          me.column.filter?.list && signs.push('List');
          signs.push(...['Contains', 'Not Contains', 'Equals', 'Not Equals', 'Empty', 'Not Empty', 'Greater Than', 'Less Than', 'Positive', 'Negative']);
          break;
        case 'boolean':
          signs = ['Clear', 'T', 'F'];
          break;
      }

      el.innerHTML = signs.map(sign => {
        let innerHTML = [`<div sign="${sign}" class="${FILTER_FIELD_LIST_ITEM}">`];

        innerHTML.push('<svg width="17" height="17" viewBox="0 0 24 24" style="vertical-align: middle; fill: currentcolor;">');

        switch(sign){
          case 'Clear':
          case 'Contains':
          case 'Not Contains':
          case 'Equals':
          case 'Not Equals':
          case 'Empty':
          case 'Not Empty':
          case 'Starts with':
          case 'Ends with':
          case 'Regex':
          case 'Greater Than':
          case 'Less Than':
            innerHTML.push(`<path d="${FancyIconSignPaths[sign]}"></path>`);
            innerHTML.push('</svg>');
            break;
          case 'List':
            innerHTML.pop();
            innerHTML.push(`<span class="${FILTER_FIELD_LIST_ITEM_IN}">IN</span>`);
            break;
          case 'Positive':
            innerHTML.pop();
            innerHTML.push('&gt;0');
            break;
          case 'Negative':
            innerHTML.pop();
            innerHTML.push('&lt;0');
            break;
          case 'T':
            innerHTML.pop();
            innerHTML.push('&nbsp;T&nbsp;');
            break;
          case 'F':
            innerHTML.pop();
            innerHTML.push('&nbsp;F&nbsp;');
            break;
        }

        const signText = me.lang.sign[Fancy.toCamelCase(sign.toLowerCase())];

        innerHTML.push(`<div class="${FILTER_FIELD_LIST_ITEM_TEXT}">${signText}</div>`);
        innerHTML.push('</div>');

        return innerHTML.join('');
      }).join('');

      el.addEventListener('click', me.onListClick.bind(this));
      document.body.appendChild(el);
      me.elComboList = el;
      me.registerPopup(el);
    }
    onDocMouseDown(e) {
      const me = this;

      if (
        !e.target.closest(`.${FILTER_FIELD_LIST}`)
        && !e.target.closest(`.${FILTER_FIELD_SIGN}`)
        && !e.target.closest(`.${FILTER_FIELD_COMBO_CONTAINER}`)
        && !e.target.closest(`.${FIELD_COMBO_BUTTON}`)
      ) {
        document.removeEventListener('mousedown', me.onDocMouseDownFn);
        me.destroyComboList();
        me.destroyComboButtonList();
      }
    }
    onComboListClick(e){
      const me = this;

      if(e.target.classList.contains(FIELD_COMBO_LIST_ITEM_TEXT)){
        e.target.previousSibling.checked = !e.target.previousSibling.checked;
      }

      const itemEl = e.target.closest(`.${FIELD_COMBO_LIST_ITEM}`);
      if(!itemEl) return;
      const input = itemEl.querySelector('input');

      if(e.target.classList.contains(FIELD_COMBO_LIST_ITEM)){
        input.checked = !input.checked;
      }

      const item = itemEl.$filterItem;
      item.checked = input.checked;

      me.updateSelectAllCheckBox();
      let values = me.getCheckedValues();
      const {
        checkedMap,
        uncheckedMap
      } = me.getCheckedUncheckedMap();

      if(uncheckedMap.size === 0){
        me.input.value = '';
        values = [];
      } else {
        const keysAsString = [...checkedMap.keys()].join(',');

        me.input.value = `(${checkedMap.size}) ${keysAsString}`;
      }

      me.onChangeValues(values, '=', me.column);
    }
    onListClick(e){
      const me = this;

      const itemEl = e.target.closest(`.${FILTER_FIELD_LIST_ITEM}`);
      if(!itemEl) return;
      let sign = itemEl.getAttribute('sign');
      const wasList = me.$replacedSign === 'List' || me.sign === 'in';

      me.destroyComboList();

      switch(sign){
        case 'T':
          sign = 'Contains';
          me.$replacedSign = 'T';
          me.setSign(sign);
          me.setValue(true);
          break;
        case 'F':
          sign = 'Contains';
          me.$replacedSign = 'F';
          me.setSign(sign);
          me.setValue(false);
          break;
        default:
          delete me.$replacedSign;
          if(wasList && sign !== 'List'){
            if(Array.isArray(me.column.filters?.value)) delete me.column.filters.value;
            me.items?.forEach(item => {
              item.checked = true;
              delete item.hidden;
            });
            me.sign = 'in';
          }
          if(me.setSign(sign) !== false){
            me.setValue('');
          }
      }
    }
    setValue(value, fire = true) {
      const me = this;
      let sign = me.sign || me.defaultSign;

      switch (sign) {
        case 'empty':
        case '!empty':
        case '+':
        case '-':
          value = sign;
          break;
        default:
          if(!me.$replacedSign) {
            me.input.value = value;
          }
      }

      fire && me.onChange?.(value, sign, me.column, me.signWasChanged);
      delete me.signWasChanged;
    }
    setFilterState(filter){
      const me = this;

      const sign = filter?.sign || '=';
      const value = filter?.value ?? '';
      me.sign = sign;
      delete me.$replacedSign;
      if(Array.isArray(value)){
        me.$replacedSign = 'List';
        me.input.value = value.length ? '(' + value.length + ') ' + value.join(', ') : '';
      } else if(me.column.type === 'boolean' && (value === true || value === false || value === 'true' || value === 'false')){
        me.$replacedSign = value === true || value === 'true' ? 'T' : 'F';
        me.input.value = me.$replacedSign === 'T' ? me.lang.sign.t : me.lang.sign.f;
      } else me.input.value = value;
      me.updateUI(FancySignText[sign] || 'Contains');
      delete me.signWasChanged;
      if(me.items){
        const selected = Array.isArray(value) ? new Set(value.map(v => String(v).toLocaleLowerCase())) : null;
        me.items.forEach(item => {
          item.checked = selected ? selected.has(String(item.value).toLocaleLowerCase()) : true;
          delete item.hidden;
        });
      }
    }
    clearValue(preventFire = false) {
      const me = this;

      if(preventFire) (me.preventFire = true);
      me.input.value = '';
      me.setSign('Clear');
      delete me.preventFire;
    }
    setSign(sign){
      const me = this;

      const prevSign = me.sign;

      if(prevSign === FancyTextSign[sign] && sign !== 'Clear' && me.column.type !== 'boolean'){
        return false;
      }

      if(FancySignText[sign]){
        sign = FancySignText[sign];
      }

      me.sign = FancyTextSign[sign] || sign;
      if(prevSign !== me.sign){
        if(Array.isArray(me.column.filters?.value)){
          delete me.column.filters.value;
          me.items?.forEach(item => {
            delete item.checked;
          });
        }
        me.signWasChanged = true;
      }
      me.updateUI(sign);
    }
    updateUI(sign) {
      const me = this;

      if(sign === 'Contains' && Array.isArray(me.column?.filters?.value)){
        me.$replacedSign = 'List';
      }

      if(me.$replacedSign){
        sign = me.$replacedSign;
      }

      switch (sign) {
        case 'Clear':
        case 'Contains':
        case 'Not Contains':
        case 'Equals':
        case 'Not Equals':
        case 'Empty':
        case 'Not Empty':
        case 'Starts with':
        case 'Ends with':
        case 'Regex':
        case 'Greater Than':
        case 'Less Than':
          const svgPathEl = me.elSign.querySelector('svg d');
          const path = sign === 'Clear' ? FancyIconSignPaths['Contains'] : FancyIconSignPaths[sign];

          if (svgPathEl) {
            svgPathEl.setAttribute('d', path);
          } else {
            me.elSign.innerHTML = [
              '<svg width="17" height="17" viewBox="0 0 24 24" style="vertical-align: middle; fill: currentcolor;">',
              `<path d="${path}"></path>`,
              '</svg>'
            ].join('');
          }
          break;
        case 'List':
          me.elSign.innerHTML = 'IN';
          break;
        case 'Positive':
          me.elSign.innerHTML = '&gt;0';
          break;
        case 'Negative':
          me.elSign.innerHTML = '&lt;0';
          break;
        case 'T':
          me.elSign.innerHTML = '&nbsp;T&nbsp;';
          break;
        case 'F':
          me.elSign.innerHTML = '&nbsp;F&nbsp;';
          break;
      }

      const removeDisabling = () => {
        me.el?.classList.remove(FIELD_DISABLED);
        me.input.disabled = false;
      };

      switch (sign) {
        case 'Empty':
        case 'Not Empty':
        case 'Positive':
        case 'Negative':
          me.input.style.display = 'none';
          const signText = me.lang.sign[Fancy.toCamelCase(sign.toLowerCase())];
          me.elText.innerHTML = signText;
          me.elText.style.display = 'block';
          removeDisabling();
          me.elButton.style.display = 'none';
          break;
        case 'List':
          me.el.classList.add(FIELD_DISABLED);
          me.input.style.display = '';
          me.input.disabled = true;
          me.elText.style.display = 'none';
          me.elButton.style.display = '';
          break;
        case 'T':
          me.input.value = me.lang.sign.t;
          me.elButton.style.display = 'none';
          break;
        case 'F':
          me.input.value = me.lang.sign.f;
          me.elButton.style.display = 'none';
          break;
        default:
          me.input.style.display = '';
          me.elText.style.display = 'none';
          removeDisabling();
          me.elButton.style.display = 'none';
      }

      if(me.column.type === 'boolean'){
        me.el?.classList.add(FIELD_DISABLED);
        me.input.disabled = true;
      }
    }
    onInputKeyDown(event){
      const me = this;

      if(!me.elComboButtonList || me.destroyed) return;
      const value = String(event.target.value).toLocaleLowerCase();
      const hiddenMap = new Map();

      me.items.forEach(item => {
        if(!String(item.text).toLocaleLowerCase().includes(value)){
          item.hidden = true;
          hiddenMap.set(String(item.text), true);
        } else {
          item.hidden = false;
        }
      });

      me.elComboButtonList.querySelectorAll(`.${FIELD_COMBO_LIST_ITEM_TEXT}`).forEach(item => {
        const value = item.textContent;
        item.parentElement.style.display = hiddenMap.has(value) ? 'none' : '';
      });

      me.updateSelectAllCheckBox();
    }
    onButtonSelectAllClick(e){
      const me = this;

      const selectCheckBox = me.selectCheckBox;
      const isCheckBox = e.target.classList.contains(INPUT_CHECKBOX);
      const newValue = isCheckBox ? selectCheckBox.checked : !selectCheckBox.checked;
      selectCheckBox.checked = newValue;
      me.selectCheckBox.indeterminate = false;
      const changedItemsMap = new Set();

      me.items.forEach(item => {
        if(!item.hidden){
          item.checked = newValue;
          changedItemsMap.add(String(item.value));
        }
      });

      me.elComboButtonList.querySelectorAll('input').forEach(item => {
        const parent = item.parentElement;
        const value = parent.getAttribute('value');
        if(changedItemsMap.has(value)){
          item.checked = newValue;
        }
      });

      const {
        checkedMap,
        uncheckedMap
      } = me.getCheckedUncheckedMap();

      const values = me.getCheckedValues();

      if(uncheckedMap.size === 0){
        me.input.value = '';
        me.onChangeValues([], '=', me.column);
      } else {
        const keysAsString = [...checkedMap.keys()].join(',');

        me.input.value = `(${checkedMap.size}) ${keysAsString}`;
        me.onChangeValues(values, '=', me.column);
      }
    }
    buttonResetClick(){
      const me = this;

      me.items.forEach(item => {
        item.checked = true;
      });

      me.input.value = '';

      if(me.searchField){
        me.searchField.value = '';
        me.onInputKeyDown({
          target: {
            value: ''
          }
        });
      }

      me.elComboButtonList.querySelectorAll('input').forEach(item => {
        item.checked = true;
      });

      me.selectCheckBox.indeterminate = false;

      me.onChangeValues([], '=', me.column);
    }
    generateItems(){
      const me = this;
      const grid = me.grid;
      const column = me.column;
      let data;

      if(column?.filters?.sign === '=' && Array.isArray(column?.filters?.value)){
        const values = {};
        column?.filters?.value.forEach(value => {
          values[String(value).toLocaleLowerCase()] = true;
        });

        data = grid.getUniqueColumnData(column).map(value => {
          const o = {
            checked: !!values[String(value).toLocaleLowerCase()],
            value,
            text: value
          };

          return o;
        });
      } else {
        data = grid.getUniqueColumnData(column).map(value => {
          return {
            value,
            text: value
          };
        });
      }

      me.items = data;
    }
    updateSelectAllCheckBox(){
      const me = this;
      const {
        checkedMap,
        uncheckedMap
      } = me.getVisibleCheckedUncheckedMap();
      const selectCheckBox = me.selectCheckBox;

      if(uncheckedMap.size && checkedMap.size !== 0){
        selectCheckBox.indeterminate = true;
        selectCheckBox.checked = false;
      } else {
        if(uncheckedMap.size === 0){
          selectCheckBox.checked = true;
        }
        if(checkedMap.size === 0){
          selectCheckBox.checked = false;
        }

        selectCheckBox.indeterminate = false;
      }
    }
    getVisibleCheckedUncheckedMap(){
      const me = this;

      const checkedMap = new Map();
      const uncheckedMap = new Map();

      me.items.forEach(item => {
        if(item.hidden){
          return;
        }

        if(item.checked === false){
          uncheckedMap.set(item.value, true);
        } else {
          checkedMap.set(item.value, true);
        }
      });

      return {
        checkedMap,
        uncheckedMap
      };
    }
    getCheckedUncheckedMap(){
      const me = this;

      const checkedMap = new Map();
      const uncheckedMap = new Map();

      me.items.forEach(item => {
        if(item.checked === false){
          uncheckedMap.set(item.value, true);
        } else {
          checkedMap.set(item.value, true);
        }
      });

      return {
        checkedMap,
        uncheckedMap
      };
    }
    getCheckedValues(){
      return this.items.filter(item => item.checked !== false).map(item => item.value);
    }
  }

  Fancy.FilterField = FilterField;
})();
