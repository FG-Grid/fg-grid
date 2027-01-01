(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') {
    // CommonJS
    module.exports = factory();
  } else if (typeof define === 'function' && define.amd) {
    // AMD
    define([], factory);
  } else if (typeof exports === 'object') {
    // CommonJS-like environments
    exports["Fancy"] = factory();
  } else {
    // Browser globals (root is window)
    root["Fancy"] = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

const Fancy$1 = {
  version: '2.2.1',
  isTouchDevice: 'ontouchstart' in window,
  gridIdSeed: 0,
  gridsMap: new Map(),
  get(id){
    return this.gridsMap.get(id);
  },
  capitalizeFirstLetter(str){
    return str.charAt(0).toUpperCase() + str.slice(1);
  },
  deepClone(obj){
    if (obj === null || typeof obj !== 'object') return obj;

    if (Array.isArray(obj)) {
      return obj.map(item => Fancy$1.deepClone(item));
    }

    const clonedObj = {};
    for (let key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = Fancy$1.deepClone(obj[key]);
      }
    }

    return clonedObj;
  },
  getTranslateY(element) {
    const style = window.getComputedStyle(element);
    const matrix = style.transform;

    if (!matrix || matrix === 'none') return 0;

    const values = matrix.match(/matrix.*\((.+)\)/);
    if (!values) return 0;

    const parts = values[1].split(', ').map(parseFloat);
    return parts.length === 6 ? parts[5] : 0;
  },
  typeOf(value) {
    if (value === null) return 'null';

    const type = typeof value;
    if(type === 'undefined' || type === 'string' || type === 'number' || type === 'boolean'){
      return type;
    }

    const toString = Object.prototype.toString,
      typeToString = toString.call(value);

    if (value.length !== undefined && typeof value !== 'function') return 'array';

    switch(typeToString){
      case '[object Array]': return 'array';
      case '[object Date]': return 'date';
      case '[object Boolean]': return 'boolean';
      case '[object Number]': return 'number';
      case '[object RegExp]': return 'regexp';
    }

    if (type === 'function') return 'function';
    if (type === 'object') return 'object';
  },
  // shortcut to creat div
  /**
   * @param {String|Array} [cls]
   * @param {Object} [style]
   * @return HTMLElement
   */
  div(cls = [], style = {}){
    return Fancy$1.newElement('div', cls, style);
  },
  /**
   * @param {String|Array} [cls]
   * @param {Object} [style]
   * @return HTMLElement
   */
  span(cls = [], style = {}){
    return Fancy$1.newElement('span', cls, style);
  },
  /**
   * @param {String|Array} [cls]
   * @param {Object} [style]
   * @return HTMLElement
   */
  input(cls = [], style = {}){
    return Fancy$1.newElement('input', cls, style);
  },
  /**
   * @param {String|Array} [cls]
   * @param {Object} [style]
   * @return HTMLElement
   */
  checkbox(cls = [], style = {}){
    const el = Fancy$1.newElement('input', cls, style);

    el.type = 'checkbox';

    return el;
  },

  /**
   * @param {String} tag
   * @param {String|Array} cls
   * @param {Object} style
   * @return HTMLElement
   */
  newElement(tag, cls, style = {}){
    const el = document.createElement(tag);

    if(Array.isArray(cls)){
      el.classList.add(...cls);
    } else if(typeof cls === 'string'){
      el.classList.add(cls);
    }

    for (let p in style) {
      if (style[p] === undefined) continue;

      el.style[p] = style[p];
    }

    return el;
  },
  /**
   * @param {HTMLElement} dom
   * @return Element
   */
  EL(dom) {
    return new Fancy$1.Element(dom);
  }
};

(() => {
  class Element {
    constructor(dom) {
      this.dom = dom;
    }
    prop(property, value) {
      const style = this.dom.style;
      if(typeof value === undefined){
        return style.getProperty(property);
      } else {
        style.setProperty(property, value);
      }
    }
    on(eventName, handler, options = {}) {
      this.dom.addEventListener(eventName, handler, options);
    }
    un(eventName, handler) {
      this.dom.removeEventListener(eventName, handler);
    }
    cls(...classNames) {
      this.dom.classList.add(...classNames);
    }
    removeCls(...classNames) {
      this.dom.classList.remove(...classNames);
    }
    containCls(cls) {
      return this.dom.classList.contains(cls);
    }
  }

  Fancy$1.Element = Element;
})();

window.Fancy = window.Fancy || Fancy$1;

Fancy.debounce = (func, delay) => {
  let timeoutId;

  return function(...args) {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

Fancy.svg = {
  close: [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">',
    '<path d="M18 6 6 18" stroke-width="2"></path>',
    '<path d="m6 6 12 12" stroke-width="2"></path>',
    '</svg>'
  ].join(''),
  chevronRight: [
    '<svg viewBox="0 0 16 16" style="shape-rendering: geometricprecision;">',
    '<path fill-rule="evenodd" fill="currentColor" d="M5.054 4.524a1.04 1.04 0 0 1 1.47-1.47l4.211 4.211a1.04 1.04 0 0 1 0 1.47l-4.21 4.21a1.04 1.04 0 0 1-1.47-1.47L8.53 8 5.054 4.524z"></path>',
    '</svg>'
  ].join(''),
  group: [
    '<svg viewBox="0 0 16 16" style="shape-rendering: geometricprecision;">',
    '<path fill-rule="evenodd" fill="currentColor" d="M1 3.006C1 1.898 1.897 1 3.006 1h9.988C14.102 1 15 1.897 15 3.006v9.988A2.005 2.005 0 0 1 12.994 15H3.006A2.005 2.005 0 0 1 1 12.994V3.006zm2 .99v8.009c0 .54.446.995.995.995h8.01c.54 0 .995-.446.995-.995v-8.01c0-.54-.446-.995-.995-.995h-8.01C3.455 3 3 3.446 3 3.995zM7 6c0-.552.444-1 1-1h3c.552 0 1 .444 1 1 0 .552-.444 1-1 1H8c-.552 0-1-.444-1-1zm0 4c0-.552.444-1 1-1h3c.552 0 1 .444 1 1 0 .552-.444 1-1 1H8c-.552 0-1-.444-1-1zM4 6c0-.552.444-1 1-1 .552 0 1 .444 1 1 0 .552-.444 1-1 1-.552 0-1-.444-1-1zm0 4c0-.552.444-1 1-1 .552 0 1 .444 1 1 0 .552-.444 1-1 1-.552 0-1-.444-1-1z"></path>',
    '</svg>'
  ].join(''),
  groupCellDrag: [
    '<svg viewBox="0 0 16 16" style="shape-rendering: geometricprecision;">',
    '<path fill-rule="evenodd" fill="currentColor" d="M5 3.505C5 3.226 5.214 3 5.505 3h.99c.279 0 .505.214.505.505v.99A.497.497 0 0 1 6.495 5h-.99A.497.497 0 0 1 5 4.495v-.99zm4 0C9 3.226 9.214 3 9.505 3h.99c.279 0 .505.214.505.505v.99a.497.497 0 0 1-.505.505h-.99A.497.497 0 0 1 9 4.495v-.99zm-4 4C5 7.226 5.214 7 5.505 7h.99c.279 0 .505.214.505.505v.99A.497.497 0 0 1 6.495 9h-.99A.497.497 0 0 1 5 8.495v-.99zm4 0C9 7.226 9.214 7 9.505 7h.99c.279 0 .505.214.505.505v.99a.497.497 0 0 1-.505.505h-.99A.497.497 0 0 1 9 8.495v-.99zm-4 4c0-.279.214-.505.505-.505h.99c.279 0 .505.214.505.505v.99a.497.497 0 0 1-.505.505h-.99A.497.497 0 0 1 5 12.495v-.99zm4 0c0-.279.214-.505.505-.505h.99c.279 0 .505.214.505.505v.99a.497.497 0 0 1-.505.505h-.99A.497.497 0 0 1 9 12.495v-.99z"></path>',
    '</svg>'
  ].join(''),
  remove: [
    '<svg viewBox="0 0 16 16" style="shape-rendering: geometricprecision;">',
    '<path fill-rule="evenodd" fill="currentColor" d="M3.71428571,7 C3.32,7 3,7.224 3,7.5 L3,8.5 C3,8.776 3.32,9 3.71428571,9 L12.2857143,9 C12.68,9 13,8.776 13,8.5 L13,7.5 C13,7.224 12.68,7 12.2857143,7 L3.71428571,7 Z"></path>',
    '</svg>'
  ].join(''),
  block: [
    '<svg viewBox="0 0 16 16" style="shape-rendering: geometricprecision;">',
    '<path fill-rule="evenodd" fill="currentColor" d="M3.617 4.677A5.48 5.48 0 0 0 2.5 8 5.5 5.5 0 0 0 8 13.5a5.48 5.48 0 0 0 3.323-1.117zm1.06-1.06 7.706 7.706A5.48 5.48 0 0 0 13.5 8 5.5 5.5 0 0 0 8 2.5a5.48 5.48 0 0 0-3.323 1.117M1 8a7 7 0 1 1 14 0A7 7 0 0 1 1 8 Z"></path>"',
    '</svg>'
  ].join(''),
  menu: [
    '<svg viewBox="0 0 28 28">',
    '<path d="M5.5 8a1 1 0 1 1 0-2h17a1 1 0 0 1 0 2h-17Zm0 7a1 1 0 0 1 0-2h17a1 1 0 0 1 0 2h-17Zm0 7a1 1 0 0 1 0-2h17a1 1 0 0 1 0 2h-17Z"></path>',
    '</svg>'
  ].join(''),
  sortAsc: [
    '<svg viewBox="0 0 16 16">',
    '<path d="M12.78 6.47a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69a.75.75 0 0 1-1.5 0V4.56L4.28 7.53a.75.75 0 1 1-1.06-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25Z"></path>',
    '</svg>'
  ].join(''),
  sortDesc: [
    '<svg viewBox="0 0 16 16">',
    '<path d="M3.22 9.53a.75.75 0 0 1 1.06-1.06l2.97 2.97V2.75a.75.75 0 0 1 1.5 0v8.69l2.97-2.97a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.22 9.53Z"></path>',
    '</svg>'
  ].join(''),
  filter: [
    '<svg viewBox="0 0 20 20">',
    '<path d="M7.5 7.75a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM5.11 6A2.5 2.5 0 0 1 9.9 6h6.36a.75.75 0 0 1 0 1.5H9.89a2.5 2.5 0 0 1-4.78 0H3.75a.75.75 0 0 1 0-1.5zm7.39 8.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm2.39-1.75a2.5 2.5 0 0 0-4.78 0H3.75a.75.75 0 0 0 0 1.5h6.36a2.5 2.5 0 0 0 4.78 0h1.36a.75.75 0 0 0 0-1.5z"></path>',
    '</svg>'
  ].join('')
};

Fancy.cls = {
  HIDDEN: 'fg-hidden',
  GRID: 'fg-grid',
  TOUCH: 'fg-touch',
  EDITING: 'fg-editing',
  ROW_GROUPING: 'fg-row-grouping',
  SHOW_ACTIVE_ROW: 'fg-show-active-row',

  // Header
  HEADER: 'fg-header',
  HEADER_INNER: 'fg-header-inner',
  HEADER_ROW: 'fg-header-row',
  HEADER_ROW_COLUMN_GROUP: 'fg-header-row-column-group',
  HEADER_CELL: 'fg-header-cell',
  HEADER_CELL_SORTABLE: 'fg-header-cell-sortable',
  HEADER_CELL_NOT_RESIZABLE: 'fg-header-cell-not-resizable',
  HEADER_CELL_LABEL: 'fg-header-cell-label',
  HEADER_CELL_TEXT: 'fg-header-cell-text',
  HEADER_FILTER_EL: 'fg-header-filter-el',
  HEADER_CELL_RESIZE: 'fg-header-cell-resize',
  HEADER_CELL_MENU: 'fg-header-cell-menu',
  HEADER_CELL_SELECTION: 'fg-header-cell-selection',
  HEADER_CELL_COLUMN_GROUP: 'fg-header-cell-column-group',
  HEADER_CELL_COLUMN_GROUP_CHILD: 'fg-header-cell-column-group-child',
  HEADER_CELL_SPAN_HEIGHT: 'fg-header-span-height',
  HEADER_CELL_STICKY: 'fg-header-cell-sticky',
  HEADER_CELL_ROW_GROUP: 'fg-header-row-group-cell',
  HEADER_CELL_ALIGN_CENTER: 'fg-header-cell-align-center',
  HEADER_CELL_ALIGN_RIGHT: 'fg-header-cell-align-right',

  // Body
  BODY: 'fg-body',
  BODY_INNER: 'fg-body-inner',
  BODY_INNER_CONTAINER: 'fg-body-inner-container',
  EDITORS_CONTAINER: 'fg-editors-container',

  // Column
  COLUMN_RESIZING: 'fg-column-resizing',
  COLUMN_DRAGGING: 'fg-column-dragging',
  FAKE_COLUMN_CELL_DRAGGING: 'fg-fake-column-cell-dragging',
  FAKE_COLUMN_CELL_DRAGGING_ALLOW: 'fg-fake-column-cell-dragging-allow',
  FAKE_COLUMN_CELL_DRAGGING_DENY: 'fg-fake-column-cell-dragging-deny',
  COLUMNS_MENU: 'fg-columns-menu',
  COLUMNS_MENU_ITEM: 'fg-columns-menu-item',
  COLUMNS_MENU_ITEM_TEXT: 'fg-columns-menu-item-text',
  COLUMNS_MENU_ITEM_GROUP_TEXT: 'fg-columns-menu-item-group-text',

  // Cell
  CELL: 'fg-cell',
  CELL_VALUE: 'fg-cell-value',
  ANIMATE_CELLS_POSITION: 'fg-animate-cells-position',
  GRID_CELLS_RIGHT_BORDER: 'fg-enabled-cell-right-border',
  CELL_BOOLEAN: 'fg-cell-boolean',
  CELL_ORDER: 'fg-cell-order',
  CELL_WRAPPER: 'fg-cell-wrapper',
  CELL_SELECTION: 'fg-cell-selection',
  CELL_SELECTED: 'fg-cell-selected',
  CELL_ALIGN_CENTER: 'fg-cell-align-center',
  CELL_ALIGN_RIGHT: 'fg-cell-align-right',
  ACTIVE_CELL: 'fg-cell-active',
  ACTIVE_CELL_ROW: 'fg-cell-active-row',

  // Row Group
  ROW: 'fg-row',
  ROW_ODD: 'fg-row-odd',
  ROW_EVEN: 'fg-row-even',
  ROW_GROUP: 'fg-row-group',
  ROW_SELECTED: 'fg-row-selected',
  ROW_GROUP_VALUE_CELL: 'fg-row-group-value-cell',
  ROW_GROUP_CELL: 'fg-row-group-cell',
  ROW_GROUP_CELL_SELECTION: 'fg-row-group-cell-selection',
  ROW_GROUP_CELL_VALUE: 'fg-row-group-cell-value',
  ROW_GROUP_CELL_AMOUNT: 'fg-row-group-cell-amount',
  ROW_GROUP_CELL_EXPANDER: 'fg-row-group-cell-expander',
  ROW_GROUP_EXPANDED_CELL: 'fg-row-group-cell-expanded',
  ROW_ANIMATION: 'fg-row-animation',
  ROW_HOVER: 'fg-row-hover',
  ROW_GROUP_BAR: 'fg-row-group-bar',
  ROW_GROUP_BAR_EMPTY_TEXT: 'fg-row-group-bar-empty-text',
  ROW_GROUP_BAR_ITEM_CONTAINER: 'fg-row-group-bar-item-container',
  ROW_GROUP_BAR_ITEM: 'fg-row-group-bar-item',
  ROW_GROUP_BAR_ITEM_TEXT: 'fg-row-group-bar-item-text',
  ROW_GROUP_BAR_ITEM_ACTIVE: 'fg-row-group-bar-item-active',

  // Filter
  FILTER_BAR: 'fg-filter-bar',
  FILTER_BAR_CELL: 'fg-filter-bar-cell',
  FILTER_BAR_INNER: 'fg-filter-bar-inner',
  FILTER_BAR_INNER_CONTAINER: 'fg-filter-bar-inner-container',
  FILTER_INDICATOR_CONTAINER: 'fg-filter-indicator-container',
  FILTER_FIELD: 'fg-filter-field',
  FILTER_FIELD_INPUT: 'fg-filter-field-input',
  FILTER_FIELD_TEXT: 'fg-filter-field-text',
  FILTER_FIELD_SIGN: 'fg-filter-field-sign',
  FILTER_FIELD_LIST: 'fg-filter-field-list',
  FILTER_FIELD_LIST_ITEM: 'fg-filter-field-list-item',
  FILTER_FIELD_LIST_ITEM_TEXT: 'fg-filter-field-list-item-text',
  FILTER_FIELD_LIST_ITEM_IN: 'fg-filter-field-list-item-in',
  FILTER_FIELD_COMBO_CONTAINER: 'fg-field-combo-container',

  // Tool panels and bars
  BAR: 'fg-bar',
  BAR_BUTTON: 'fg-bar-button',
  BAR_CUSTOM_ICON: 'fg-bar-custom-icon',
  BAR_GROUP_HOST: 'fg-bar-group-host',
  BAR_INPUT: 'fg-bar-input',
  BAR_ITEM: 'fg-bar-item',
  BAR_LABEL: 'fg-bar-label',
  BAR_SEARCH_STATUS: 'fg-bar-search-status',
  BARS_EDGE: 'fg-bars-edge',
  BARS_LEFT: 'fg-bars-left',
  BARS_MIDDLE: 'fg-bars-middle',
  BARS_RIGHT: 'fg-bars-right',
  BARS_SHELL: 'fg-bars-shell',
  BARS_TOP: 'fg-bars-top',
  DOCK_SIDE: 'fg-dock-side',
  DUAL_DOCKS: 'fg-dual-docks',
  FILTER_MULTIPLE: 'fg-filter-multiple',
  LEGACY_TOP: 'fg-legacy-top',
  SIDE_ACTIVE: 'fg-side-active',
  SIDE_BUTTON: 'fg-side-button',
  SIDE_CLOSED: 'fg-side-closed',
  SIDE_COLUMN: 'fg-side-column',
  SIDE_COLUMN_LABEL: 'fg-side-column-label',
  SIDE_CONTENT: 'fg-side-content',
  SIDE_DOCK: 'fg-side-dock',
  SIDE_DRAGGABLE: 'fg-side-draggable',
  SIDE_DROP_TARGET: 'fg-side-drop-target',
  SIDE_EMPTY: 'fg-side-empty',
  SIDE_FILTER_INDICATOR: 'fg-side-filter-indicator',
  SIDE_FILTER_ITEM: 'fg-side-filter-item',
  SIDE_FILTER_ITEM_HEADING: 'fg-side-filter-item-heading',
  SIDE_FILTER_LIST: 'fg-side-filter-list',
  SIDE_FILTER_POPUP: 'fg-side-filter-popup',
  SIDE_GRID_HOST: 'fg-side-grid-host',
  SIDE_GROUP_ACTIONS: 'fg-side-group-actions',
  SIDE_GROUP_ADD: 'fg-side-group-add',
  SIDE_GROUP_CHOICE: 'fg-side-group-choice',
  SIDE_GROUP_CHOICES: 'fg-side-group-choices',
  SIDE_GROUP_DRAGGING: 'fg-side-group-dragging',
  SIDE_GROUP_DROP_ACTIVE: 'fg-side-group-drop-active',
  SIDE_GROUP_GRIP: 'fg-side-group-grip',
  SIDE_GROUP_HINT: 'fg-side-group-hint',
  SIDE_GROUP_ITEM: 'fg-side-group-item',
  SIDE_GROUP_LABEL: 'fg-side-group-label',
  SIDE_GROUP_LIST: 'fg-side-group-list',
  SIDE_GROUP_NAME: 'fg-side-group-name',
  SIDE_GROUP_OPTIONS: 'fg-side-group-options',
  SIDE_GROUP_PICKER: 'fg-side-group-picker',
  SIDE_GROUP_STATUS: 'fg-side-group-status',
  SIDE_HEADING: 'fg-side-heading',
  SIDE_LAYOUT: 'fg-side-layout',
  SIDE_LEFT: 'fg-side-left',
  SIDE_MUTED: 'fg-side-muted',
  SIDE_NATIVE_FIELD: 'fg-side-native-field',
  SIDE_NATIVE_FILTER_ICON: 'fg-side-native-filter-icon',
  SIDE_PANEL: 'fg-side-panel',
  SIDE_RAIL: 'fg-side-rail',
  SIDE_RESIZE: 'fg-side-resize',
  SIDE_RESIZING: 'fg-side-resizing',
  SIDE_SEARCH: 'fg-side-search',
  SIDE_SORTER_ITEM: 'fg-side-sorter-item',
  SIDE_SORTER_LIST: 'fg-side-sorter-list',
  SIDE_SUMMARY: 'fg-side-summary',
  SIDE_TAB: 'fg-side-tab',
  SIDE_TAB_COUNT: 'fg-side-tab-count',
  SIDE_TAB_HAS_SETTINGS: 'fg-side-tab-has-settings',
  SIDE_TAB_LABEL: 'fg-side-tab-label',
  SIDE_TOP: 'fg-side-top',
  SIDE_TOP_ABOVE: 'fg-side-top-above',
  TOOL_ABOVE: 'fg-tool-above',
  TOOL_LAYER: 'fg-tool-layer',

  // Bars
  BBAR: 'fg-bbar',

  // Button
  BUTTON: 'fg-button',

  // Sort
  SORT_ORDER: 'fg-sort-order',
  SORT_ASC: 'fg-sort-asc',
  SORT_DESC: 'fg-sort-desc',
  SORT_INDICATOR_CONTAINER: 'fg-sort-indicator-container',

  // Scroll
  BODY_VERTICAL_SCROLL: 'fg-body-vertical-scroll',
  BODY_VERTICAL_SCROLL_CONTAINER: 'fg-body-vertical-scroll-container',
  BODY_VERTICAL_SCROLL_SIZE: 'fg-body-vertical-scroll-size',
  BODY_HORIZONTAL_SCROLL: 'fg-body-horizontal-scroll',
  BODY_HORIZONTAL_SCROLL_CONTAINER: 'fg-body-horizontal-scroll-container',
  BODY_HORIZONTAL_SCROLL_SIZE: 'fg-body-horizontal-scroll-size',
  SCROLLBAR_INVISIBLE: 'fg-scrollbar-invisible',

  // Loading
  LOADING: 'fg-loading',
  LOADING_INSIDE: 'fg-loading-inside',

  //Checkbox
  INPUT_CHECKBOX: 'fg-input-checkbox',

  // Field
  FIELD: 'fg-field',
  FIELD_ALIGN_CENTER: 'fg-field-align-center',
  FIELD_ALIGN_RIGHT: 'fg-field-align-right',
  FIELD_DISABLED: 'fg-field-disabled',
  FIELD_INPUT: 'fg-field-input',

  FIELD_COMBO: 'fg-field-combo',
  FIELD_COMBO_BUTTON: 'fg-field-combo-button',
  FIELD_COMBO_LIST: 'fg-field-combo-list',
  FIELD_COMBO_LIST_ITEM: 'fg-field-combo-list-item',
  FIELD_COMBO_LIST_ITEM_ACTIVE: 'fg-field-combo-list-item-active',
  FIELD_COMBO_LIST_ITEM_SELECTED: 'fg-field-combo-list-item-selected',
  FIELD_COMBO_LIST_ITEM_TEXT: 'fg-field-combo-list-item-text',

  // String Field
  STRING_FIELD: 'fg-string-field',
  STRING_FIELD_INPUT: 'fg-string-field-input',

  // Number Field
  NUMBER_FIELD: 'fg-number-field',
  NUMBER_FIELD_INPUT: 'fg-number-field-input',

  // SVG
  SVG_ITEM: 'fg-svg-item',
  SVG_CHEVRON_RIGHT: 'fg-svg-chevron-right',
  SVG_GROUP: 'fg-svg-group',
  SVG_DRAG: 'fg-svg-drag',
  SVG_REMOVE: 'fg-svg-remove',
  SVG_BLOCK: 'fg-svg-block'
};

Fancy.key = {
  BACKSPACE: 8,
  TAB: 9,
  ENTER: 13,
  RETURN: 13,
  SHIFT: 16,
  CTRL: 17,
  ALT: 18,
  PAUSE: 19,
  CAPS_LOCK: 20,
  ESC: 27,
  SPACE: 32,
  PAGE_UP: 33,
  PAGE_DOWN: 34,
  END: 35,
  HOME: 36,
  LEFT: 37,
  UP: 38,
  RIGHT: 39,
  DOWN: 40,
  PRINT_SCREEN: 44,
  INSERT: 45,
  DELETE: 46,
  ZERO: 48,
  ONE: 49,
  TWO: 50,
  THREE: 51,
  FOUR: 52,
  FIVE: 53,
  SIX: 54,
  SEVEN: 55,
  EIGHT: 56,
  NINE: 57,
  A: 65,
  B: 66,
  C: 67,
  D: 68,
  E: 69,
  F: 70,
  G: 71,
  H: 72,
  I: 73,
  J: 74,
  K: 75,
  L: 76,
  M: 77,
  N: 78,
  O: 79,
  P: 80,
  Q: 81,
  R: 82,
  S: 83,
  T: 84,
  U: 85,
  V: 86,
  W: 87,
  X: 88,
  Y: 89,
  Z: 90,
  META: 91,
  CONTEXT_MENU: 93,
  NUM_ZERO: 96,
  NUM_ONE: 97,
  NUM_TWO: 98,
  NUM_THREE: 99,
  NUM_FOUR: 100,
  NUM_FIVE: 101,
  NUM_SIX: 102,
  NUM_SEVEN: 103,
  NUM_EIGHT: 104,
  NUM_NINE: 105,
  NUM_MULTIPLY: 106,
  NUM_PLUS: 107,
  NUM_MINUS: 109,
  NUM_DOT: 110,
  NUM_DIVISION: 111,
  F1: 112,
  F2: 113,
  F3: 114,
  F4: 115,
  F5: 116,
  F6: 117,
  F7: 118,
  F8: 119,
  F9: 120,
  F10: 121,
  F11: 122,
  F12: 123,
  WHEEL_SCALE: 120,
  DOT: 190
};

Fancy.Key = {
  isNum(c){
    const key = Fancy.key;

    switch(c){
      case key.ZERO:
      case key.ONE:
      case key.TWO:
      case key.THREE:
      case key.FOUR:
      case key.FIVE:
      case key.SIX:
      case key.SEVEN:
      case key.EIGHT:
      case key.NINE:
      case key.NUM_ZERO:
      case key.NUM_ONE:
      case key.NUM_TWO:
      case key.NUM_THREE:
      case key.NUM_FOUR:
      case key.NUM_FIVE:
      case key.NUM_SIX:
      case key.NUM_SEVEN:
      case key.NUM_EIGHT:
      case key.NUM_NINE: return true;
      default: return false;
    }
  },
  isNumControl(c, e){
    const key = Fancy.key;

    if( Fancy.Key.isNum(c) ) return true;
    if( e.shiftKey && c === 187) return true;

    switch(c){
      case key.NUM_PLUS:
      case 189:
      case key.NUM_MINUS:
      case key.NUM_DOT:
      case key.BACKSPACE:
      case key.DELETE:
      case key.TAB:
      case key.ENTER:
      case key.RETURN:
      case key.SHIFT:
      case key.CTRL:
      case key.ALT:
      case key.ESC:
      case key.END:
      case key.HOME:
      case key.LEFT:
      case key.UP:
      case key.RIGHT:
      case key.DOWN:
      case key.INSERT:
      case key.DOT: return true;
      default: return false;
    }
  }
};

Fancy.render = {
  boolean(params){
    const {
      column,
      value,
      cell
    } = params;

    if (value === '') return;

    const inputEl = document.createElement('input');
    inputEl.setAttribute('type', 'checkbox');
    inputEl.checked = value;

    inputEl.addEventListener('click', (e) => {
      !column.editable && e.preventDefault();
    });

    inputEl.addEventListener('change', (e) => {
      column.onCheckBoxChange?.(e, inputEl.checked);
    });

    cell.classList.add(Fancy.cls.CELL_BOOLEAN);
    cell.appendChild(inputEl);
  },
  order(params){
    const {
      cell,
      rowIndex
    } = params;

    // For copy CTRL + C
    if(!cell) return Number(rowIndex) + 1;

    cell.classList.add(Fancy.cls.CELL_ORDER);
    cell.innerHTML = rowIndex + 1;
  }
};

Fancy.format = {
  CURRENCY_REGIONS: {
    AUD: 'en-AU',
    CAD: 'en-CA',
    CHF: 'de-CH',
    CNY: 'zh-CN',
    EUR: 'de-DE',
    GBP: 'en-GB',
    INR: 'en-IN',
    JPY: 'ja-JP',
    KRW: 'ko-KR',
    KZT: 'kk-KZ',
    NOK: 'nb-NO',
    PLN: 'pl-PL',
    RUB: 'ru-RU',
    SEK: 'sv-SE',
    TRY: 'tr-TR',
    USD: 'en-US'
  },
  currency(params) {
    const value = params.value;
    const minDecimal = params.minDecimal || 0;
    const maxDecimal = params.maxDecimal || minDecimal || 0;
    const currency = params.currency || 'USD';
    const region = params.region || Fancy.format.CURRENCY_REGIONS[params.currency] || 'en-US';

    if (isNaN(value) || value === '' || value === null) return '';

    return new Intl.NumberFormat(region, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: minDecimal,
      maximumFractionDigits: maxDecimal
    }).format(value);
  }
};

Fancy.toCamelCase = (str) => {
  return str
    .split(' ')
    .map((word, index) => {
      if (index === 0) return word;

      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join('');
};

Fancy.copyText = (text) => {
  if(navigator.clipboard){
    navigator.clipboard.writeText(text)
      .catch(err => console.error('FG-Grid: Error copying: ', err));
  } else {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
};

(() => {
  /**
   * @mixes StoreMixinEdit
   * @mixes StoreMixinFilter
   * @mixes StoreMixinRowGroup
   * @mixes StoreMixinSelection
   * @mixes StoreMixinSort
   */
  class Store {
    data = [];
    sortedData = undefined;
    filteredData = undefined;
    sorters = [];
    filters = [];
    rowGroups = [];
    rowGroupExpanded = [];
    aggregations = [];
    idRowIndexesMap = null;
    idItemMap = null;
    selectedItemsMap = null;
    selectedRowGroupsChildren = null;

    idSeed = 0;

    prevAction = '';

    constructor({ data, rowGroups, rowGroupExpanded, aggregations, defaultRowGroupSort, onChange, dataIndexes }) {
      const me = this;

      me.prevAction = '';

      me.data = data || [];
      me.rowGroups = rowGroups || [];
      me.rowGroupExpanded = rowGroupExpanded || [];
      me.aggregations = aggregations || [];
      me.defaultRowGroupSort = defaultRowGroupSort || [];
      me.selectedItemsMap = new Map();
      me.selectedRowGroupsChildren = {};
      me.groupDetails = {};
      me.onChange = onChange;

      if(dataIndexes){
        me.dataIndexes = dataIndexes;
      }

      if (me.data.length && me.rowGroups.length) {
        me.lightSetIds();
        me.rowGroupData();
        me.setIndexAndItemsMaps();
      } else {
        me.setIds();
      }
    }
    setData(data){
      const me = this;

      me.sortedData = undefined;
      me.filteredData = undefined;
      me.data = data;
      me.selectedItemsMap = new Map();
      me.selectedRowGroupsChildren = {};

      if (me.data.length && me.rowGroups.length) {
        me.lightSetIds();

        // Potential problem
        if(me.filters.length){
          //me.reFilter(false);
          me.reFilter();
        }

        me.rowGroupData();
        me.setIndexAndItemsMaps();
      } else {
        me.setIds();

        me.filters.length && me.reFilter(false);
        me.sorters.length && me.reSort();
      }
    }
    lightSetIds() {
      const me = this;

      me.idSeed = 0;

      me.data.forEach(item => {
        if (item.id === undefined) {
          item.id = me.generateId();
        } else if (typeof item.id === 'number') {
          item.id = String(item.id);
        }
      });
    }
    // For row groups only
    setIndexAndItemsMaps() {
      const me = this;

      if (!me.idItemMap) {
        me.idItemMap = {};
      }
      me.updateIndexes();
    }
    updateIndexes() {
      const me = this;
      const data = me.displayedData || me.data;
      //const data = me.displayedData || me.filteredData || me.data;

      if(!me.$isOriginalDataIndexesSet){
        me.data.forEach((item, index) => {
          item.originalRowIndex = index;
          me.idItemMap[item.id] = item;
        });
        me.$isOriginalDataIndexesSet = true;
      }

      me.idRowIndexesMap = new Map();

      data.forEach((item, index) => {
        me.idRowIndexesMap.set(item.id, index);
        me.idItemMap[item.id] = item;

        item.rowIndex = index;
        item.originalRowIndex = index;
      });
    }
    updateDataIndexes(items){
      const me = this;
      if(me.dataIndexes){
        const toUpdate = {};
        for(let p in me.dataIndexes){
          toUpdate[p] = [];
        }
        items.forEach((item) => {
          for(let p in me.dataIndexes){
            toUpdate[p].push(item[p]);
          }
        });

        for(let p in me.dataIndexes){
          toUpdate[p] = [...new Set(toUpdate[p])];
        }

        me.setDataIndexes(toUpdate);
      }
    }
    setDataIndexes(toUpdate) {
      const me = this;
      if(me.dataIndexes) {
        const data = me.data;
        const dataLength = data.length;

        if(toUpdate){
          for (let p in toUpdate) {
            toUpdate[p].forEach(value => {
              me.dataIndexes[p][value] = [];
            });
          }

          for(let j = 0;j<dataLength;j++) {
            const item = data[j];
            for (let p in toUpdate) {
              toUpdate[p].forEach(value => {
                if(item[p] === value){
                  me.dataIndexes[p][value].push(item.id);
                }
              });
            }
          }

          return;
        }

        for (let p in me.dataIndexes) {
          me.dataIndexes[p] = {};
        }

        for(let i = 0;i<dataLength;i++) {
          const item = data[i];

          for(let p in me.dataIndexes){
            if(!me.dataIndexes[p][item[p]]){
              me.dataIndexes[p][item[p]] = [];
            }
            me.dataIndexes[p][item[p]].push(item.id);
          }
        }
      }
    }
    setIds() {
      const me = this;
      const data = me.data;

      me.idRowIndexesMap = new Map();
      me.idItemMap = {};

      me.idSeed = 0;

      let i = 0;
      const iL = me.data.length;
      if(me.dataIndexes){
        for(let p in me.dataIndexes){
          me.dataIndexes[p] = {};
        }

        for(;i<iL;i++){
          const item = data[i];
          if (item.id === undefined) {
            item.id = String(this.idSeed++);
            item.originalRowIndex = i;
          }
          else {
            item.id = String(item.id);
          }

          for(let p in me.dataIndexes){
            if(!me.dataIndexes[p][item[p]]){
              me.dataIndexes[p][item[p]] = [];
            }
            me.dataIndexes[p][item[p]].push(item.id);
          }

          me.idRowIndexesMap.set(item.id, i);
          //me.idItemMap.set(item.id, item);
          me.idItemMap[item.id] = item;
        }
      } else {
        for(;i<iL;i++){
          const item = data[i];
          if (item.id === undefined) {
            item.id = String(this.idSeed++);
            item.originalRowIndex = i;
          }
          else {
            item.id = String(item.id);
          }

          me.idRowIndexesMap.set(item.id, i);
          me.idItemMap[item.id] = item;
        }
      }
    }
    generateId() {
      return String(this.idSeed++);
    }
    getItemById(id) { return this.idItemMap[id]; }
    getRowIndexById(id) { return this.idRowIndexesMap.get(id); }
    getPrevRowIndexById(id) { return this.prevIdRowIndexesMap?.get(id); }
    getSelectedCount() { return this.selectedItemsMap.size; }
    isItemSelected(id) { return this.selectedItemsMap.has(id); }
    getSelection() {
      const items = [];
      this.selectedItemsMap.forEach(item => !item.$isGroupRow && items.push(item));
      return items;
    }
    getDataRange(start = 0, count = 100) {
      return (this.displayedData || this.data).slice(start, start + count);
    }
    getDataTotal() {
      return this.data.length;
    }
    getDisplayedDataTotal() {
      const me = this;
      const {
        sorters,
        filters,
        rowGroups
      } = me;

      if (sorters.length || filters.length || rowGroups.length) {
        return this.displayedData?.length || 0;
      }

      return me.getDataTotal();
    }
    getItemByRowIndex(rowIndex) {
      const me = this;
      const {
        sorters,
        filters,
        rowGroups
      } = me;
      let item;

      if (sorters.length || filters.length || rowGroups.length) {
        //item = me.sortedData[rowIndex];
        item = me.displayedData[rowIndex];
      } else {
        item = me.data[rowIndex];
      }

      return item;
    }
    memorizePrevRowIndexesMap() {
      this.prevIdRowIndexesMap = this.idRowIndexesMap;
    }
    getPrevVisibleRowIndex(rowIndex){
      const me = this;
      const data = me.displayedData || me.data;

      for(let i = rowIndex - 1;i>-1;i--){
        const row = data[i];
        if (row?.$isGroupRow !== true) return i;
      }
    }
    getPrevPageVisibleRowIndex(rowIndex, pageRows){
      const me = this;
      const data = me.displayedData || me.data;
      let rowI;

      for(let i = rowIndex - 1;i>-1;i--){
        const row = data[i];
        if (row?.$isGroupRow !== true) {
          rowI = i;
          pageRows--;
        }

        if(pageRows === 0){
          return rowI;
        }
      }
    }
    getNextVisibleRowIndex(rowIndex){
      const me = this;
      const totalDisplayed = me.getDisplayedDataTotal();
      const data = me.displayedData || me.data;

      for(let i = rowIndex + 1;i<totalDisplayed;i++){
        const row = data[i];
        if (row?.$isGroupRow !== true) return i;
      }
    }
    getNextPageVisibleRowIndex(rowIndex, pageRows){
      const me = this;
      const totalDisplayed = me.getDisplayedDataTotal();
      const data = me.displayedData || me.data;
      let rowI;

      for(let i = rowIndex + 1;i<totalDisplayed;i++){
        const row = data[i];
        if (row?.$isGroupRow !== true) {
          rowI = i;
          pageRows--;
        }

        if(pageRows === 0){
          return rowI;
        }
      }
    }
    spliceToData(rowIndex, removeNumber, toData, data){
      if(data.length > 100_000){
        const CHUNK = 10_000;
        let pos = rowIndex + 1;

        if (removeNumber > 0) {
          toData.splice(pos, removeNumber);
        }

        for (let i = 0; i < data.length; i += CHUNK) {
          const chunkSize = Math.min(CHUNK, data.length - i);
          toData.splice(
            pos,
            0,
            ...data.slice(i, i + chunkSize)
          );
          pos += chunkSize;
        }
      } else {
        toData.splice(rowIndex + 1, removeNumber, ...data);
      }
    }
  }

  Fancy.Store = Store;
})();

(() => {
  /**
   * @mixin StoreMixinSort
   */
  const StoreMixinSort = {
    // Sorters use native application order (least significant priority first).
    setSorters(sorters){
      const me = this;

      me.prevIdRowIndexesMap = me.idRowIndexesMap;
      if(!sorters.length){
        me.clearSort();
        if(!me.rowGroups.length && !me.filters.length){
          delete me.displayedData;
          delete me.prevAction;
        } else if(me.filters.length) me.prevAction = 'filter';
        return;
      }
      me.sorters = sorters;
      if(me.rowGroups.length){
        me.sortedData = me.filters.length ? me.sortGroupDataForFiltering() : me.sortGroupData();
        me.displayedData = me.sortedData;
        me.idRowIndexesMap = new Map();
        me.sortedData.forEach((item, index) => {
          me.idRowIndexesMap.set(item.id, index);
          item.rowIndex = index;
        });
      } else me.reSort();
      me.prevAction = 'sort';
    },
    reSort() {
      const me = this;
      let data;

      if (me.filteredData) {
        data = me.filteredData.slice();
      } else {
        data = me.data.slice();
      }

      me.sorters.forEach(sorter => {
        data = me.sortData(data, sorter.column, sorter.dir);
      });

      me.sortedData = data;
      me.idRowIndexesMap = new Map();

      me.sortedData.forEach((item, index) => {
        me.idRowIndexesMap.set(item.id, index);
        item.rowIndex = index;
      });

      me.displayedData = me.sortedData;
    },
    sort(column, dir = 'ASC', multi) {
      const me = this;
      let data;
      let dataIndex;

      if (me.prevAction === 'sort' && me.sortedData) {
        if(column.dataIndex && !multi && !me.rowGroups.length && !me.filters.length){
          dataIndex = column.dataIndex;
        } else {
          data = me.sortedData.slice();
        }
      } else if (me.filteredData) {
        data = me.filteredData.slice();
      } else {
        if(column.dataIndex && !multi && !me.rowGroups.length){
          dataIndex = column.dataIndex;
        } else {
          data = me.data.slice();
        }
      }

      if (!me.prevIdRowIndexesMap) {
        me.prevIdRowIndexesMap = me.idRowIndexesMap;
      }

      if (!multi) {
        me.sorters = [];
      } else {
        me.sorters = me.sorters.filter(sorter => sorter.column.id !== column.id);
      }

      me.sorters.push({
        column,
        dir
      });

      switch (dir) {
        case 'ASC':
        case 'DESC':
          if (me.rowGroups.length) {
            me.sortedData = me.filters.length ? me.sortGroupDataForFiltering(column, dir) : me.sortGroupData(column, dir);
          } else {
            if(dataIndex){
              me.sortedData = me.sortDataByDataIndex(column, dir);
            } else {
              me.sortedData = me.sortData(data, column, dir);
            }
          }
          break;
      }

      me.idRowIndexesMap = new Map();

      me.sortedData.forEach((item, index) => {
        me.idRowIndexesMap.set(item.id, index);
        item.rowIndex = index;
      });

      me.displayedData = me.sortedData;
      me.prevAction = 'sort';
    },
    sortGroupData(column, dir) {
      const me = this;
      const sortedData = me.displayedData.slice();

      for (const group in me.expandedGroupsWithDataChildren) {
        if (me.isParentCollapsed(group)) continue;

        const groupData = me.groupsChildren[group].slice();
        const groupDetails = me.groupDetails[group];
        const rowIndex = me.idRowIndexesMap.get(groupDetails.id);
        let sortedGroupData = groupData;

        if (me.sorters.length) {
          me.sorters.forEach(sorter => {
            sortedGroupData = me.sortData(sortedGroupData, sorter.column, sorter.dir);
          });
        } else {
          sortedGroupData = me.sortData(groupData, column, dir);
        }

        //sortedData.splice(rowIndex + 1, sortedGroupData.length, ...sortedGroupData);
        me.spliceToData(rowIndex, sortedGroupData.length, sortedData, sortedGroupData);
      }

      return sortedData;
    },
    sortGroupDataForFiltering(column, dir) {
      const me = this;
      const sortedData = me.displayedData.slice();

      for (const group in me.expandedGroupsWithDataChildrenForFiltering) {
        if (me.isParentCollapsed(group)) continue;

        const groupData = me.groupsChildrenForFiltering[group].slice();
        const groupDetails = me.groupDetailsForFiltering[group];
        const rowIndex = me.idRowIndexesMap.get(groupDetails.id);
        let sortedGroupData = groupData;

        if (me.sorters.length) {
          me.sorters.forEach(sorter => {
            sortedGroupData = me.sortData(sortedGroupData, sorter.column, sorter.dir);
          });
        } else {
          sortedGroupData = me.sortData(groupData, column, dir);
        }

        //sortedData.splice(rowIndex + 1, sortedGroupData.length, ...sortedGroupData);
        me.spliceToData(rowIndex, sortedGroupData.length, sortedData, sortedGroupData);
      }

      return sortedData;
    },
    sortPieceOfData(data) {
      const me = this;

      me.sorters.forEach(sorter => {
        data = me.sortData(data, sorter.column, sorter.dir);
      });

      return data;
    },
    sortDataByDataIndex(column, dir) {
      const me = this;
      const values = Object.keys(me.dataIndexes[column.index]);
      switch (dir){
        case 'ASC':
          values.sort((a, b) => {
            if (!a.localeCompare) console.error(`FG-Grid: ${a} is not a string`);

            return a.localeCompare(b);
          });
          break;
        case 'DESC':
          values.sort((a, b) => {
            if (!a.localeCompare) console.error(`FG-Grid: ${a} is not a string`);

            return b.localeCompare(a);
          });
          break;
      }

      let sortedData = [];
      values.forEach(value => {
        let ids = me.dataIndexes[column.index][value];
        ids.forEach(id => {
          sortedData.push(me.idItemMap[id]);
        });
      });

      return sortedData;
    },
    sortData(data, column, dir) {
      let sortedData = [];
      let N;
      let rowOrder;

      switch (dir) {
        case 'ASC':
          switch (column.type) {
            case 'number':
              /*
              sortedData = data.sort((a, b) => {
                if (column.getter) {
                  a = column.getter({
                    item: a
                  });

                  b = column.getter({
                    item: b
                  });
                }
                else {
                  a = a[column.index];
                  b = b[column.index];
                }

                if (a === null) (a = Number.MIN_SAFE_INTEGER);
                if (b === null) (b = Number.MIN_SAFE_INTEGER);

                return a - b;
              });
              */
              N = data.length;
              const sortValues = new Int32Array(N);
              for (let i = 0; i < N; i++) {
                let value;

                if (column.getter) {
                  value = column.getter({ item: data[i] });
                } else {
                  value = data[i][column.index];
                }

                if (value === null || value === undefined) {
                  value = Number.MIN_SAFE_INTEGER;
                } else {
                  value = Number(value);
                  if (value > 2_147_483_647) value = 2_147_483_647;
                  if (value < -2147483648) value = -2147483648;
                }

                sortValues[i] = value;
              }

              rowOrder = new Uint32Array(N);
              for (let i = 0; i < N; i++) rowOrder[i] = i;

              rowOrder.sort((i, j) => sortValues[i] - sortValues[j]);

              sortedData = new Array(N);
              for (let i = 0; i < N; i++) {
                sortedData[i] = data[rowOrder[i]];
              }
              break;
            case 'string':
              sortedData = data.sort((a, b) => {
                if (column.getter) {
                  a = column.getter({
                    item: a
                  }) || '';

                  b = column.getter({
                    item: b
                  }) || '';
                }
                else {
                  a = a[column.index] || '';
                  b = b[column.index] || '';
                }

                if (!a.localeCompare) console.error(`FG-Grid: ${a} is not a string`);

                return a.localeCompare(b);
              });
              break;
            case 'boolean':
              /*
              sortedData = data.sort((a, b) => {
                if (column.getter) {
                  a = column.getter({
                    item: a
                  }) || false;
                  b = column.getter({
                    item: b
                  }) || false;
                }
                else {
                  a = a[column.index] || false;
                  b = b[column.index] || false;
                }

                return (a === b) ? 0 : a ? 1 : -1;
              });
               */

              N = data.length;

              const values = new Uint8Array(N);

              for (let i = 0; i < N; i++) {
                const v = column.getter
                  ? column.getter({ item: data[i] })
                  : data[i][column.index];

                values[i] = v === true ? 1 : 0;
              }

              rowOrder = new Uint32Array(N);
              let writeFalse = 0;
              let writeTrue = 0;
              for(let i = 0; i < N; i++){
                if(values[i] === 0) writeTrue++;
              }

              for (let i = 0; i < N; i++) {
                if (values[i] === 0) {
                  rowOrder[writeFalse++] = i;
                } else {
                  rowOrder[writeTrue++] = i;
                }
              }

              sortedData = new Array(N);
              for (let i = 0; i < N; i++) {
                sortedData[i] = data[rowOrder[i]];
              }
              break;
          }
          break;
        case 'DESC':
          switch (column.type) {
            case 'number':
              /*
              sortedData = data.sort((a, b) => {
                if(column.getter){
                  a = column.getter({
                    item: a
                  });

                  b = column.getter({
                    item: b
                  });
                }
                else {
                  a = a[column.index];
                  b = b[column.index];
                }

                if (a === null) (a = Number.MIN_SAFE_INTEGER);
                if (b === null) (b = Number.MIN_SAFE_INTEGER);

                return b - a;
              });
               */

              N = data.length;
              const sortValues = new Int32Array(N);
              for (let i = 0; i < N; i++) {
                let value;

                if (column.getter) {
                  value = column.getter({ item: data[i] });
                } else {
                  value = data[i][column.index];
                }

                if (value === null || value === undefined) {
                  value = Number.MIN_SAFE_INTEGER;
                } else {
                  value = Number(value);
                  if (value > 2_147_483_647) value = 2_147_483_647;
                  if (value < -2147483648) value = -2147483648;
                }

                sortValues[i] = value;
              }

              rowOrder = new Uint32Array(N);
              for (let i = 0; i < N; i++) rowOrder[i] = i;

              rowOrder.sort((i, j) => sortValues[j] - sortValues[i]);

              sortedData = new Array(N);
              for (let i = 0; i < N; i++) {
                sortedData[i] = data[rowOrder[i]];
              }
              break;
            case 'string':
              sortedData = data.sort((a, b) => {
                if(column.getter){
                  a = column.getter({
                    item: a
                  }) || '';

                  b = column.getter({
                    item: b
                  }) || '';
                }
                else {
                  a = a[column.index] || '';
                  b = b[column.index] || '';
                }

                return b.localeCompare(a);
              });
              break;
            case 'boolean':
              /*
              sortedData = data.sort((a, b) => {
                if (column.getter) {
                  a = column.getter({
                    item: a
                  }) || false;
                  b = column.getter({
                    item: b
                  }) || false;
                }
                else {
                  a = a[column.index] || false;
                  b = b[column.index] || false;
                }

                return (a === b) ? 0 : a ? -1 : 1;
              });
               */

              N = data.length;

              const values = new Uint8Array(N);

              for (let i = 0; i < N; i++) {
                const v = column.getter
                  ? column.getter({ item: data[i] })
                  : data[i][column.index];

                values[i] = v === true ? 1 : 0;
              }

              rowOrder = new Uint32Array(N);
              let writeTrue = 0;
              let writeFalse = 0;
              for(let i = 0; i < N; i++){
                if(values[i] === 1) writeFalse++;
              }

              for (let i = 0; i < N; i++) {
                if (values[i] === 1) {
                  rowOrder[writeTrue++] = i;
                } else {
                  rowOrder[writeFalse++] = i;
                }
              }

              sortedData = new Array(N);
              for (let i = 0; i < N; i++) {
                sortedData[i] = data[rowOrder[i]];
              }
              break;
          }
          break;
      }

      return sortedData;
    },
    clearSort(column, multi) {
      const me = this;

      me.sortedData = [];

      if (column && multi) {
        me.sorters = me.sorters.filter(sorter => sorter.column.id !== column.id);
      } else {
        me.sorters = [];
      }

      if (!me.rowGroups.length) (me.idRowIndexesMap = new Map());

      if (me.sorters.length) {
        if (me.rowGroups.length) {
          me.sortedData = me.filters.length ? me.sortGroupDataForFiltering() : me.sortGroupData();

          me.idRowIndexesMap = new Map();

          me.sortedData.forEach((item, index) => {
            me.idRowIndexesMap.set(item.id, index);
            item.rowIndex = index;
          });

          me.displayedData = me.sortedData;
          me.prevAction = 'sort';
        } else {
          me.reSort();
        }
      } else if (me.filters.length) {
        if (me.rowGroups.length) {
          me.rowGroupDataForFiltering();
          me.sortGroupsForFiltering();
          // Problem
          // It requires some other reading sorted groups
          // Looks at how sorting goes
          me.generateDisplayedGroupedDataForFiltering(true);
          me.updateIndexes();

          me.prevAction = 'filter';
        } else {
          !me.filteredData && me.reFilter(false);

          me.filteredData.forEach((item, index) => {
            me.idRowIndexesMap.set(item.id, index);
            item.rowIndex = index;
          });

          me.displayedData = me.filteredData;
        }
      } else {
        if (me.rowGroups.length) {
          // Here is problem and bug
          // Wrong setting rowIndex
          /*
          for (const group in me.expandedGroupsWithDataChildren) {
            const groupData = me.groupsChildren[group];

            groupData.forEach(item => {
              me.idRowIndexesMap.set(item.id, item.originalRowIndex);
              item.rowIndex = item.originalRowIndex;
            });
          }*/

          me.sortGroups();
          me.simpleReGenerateDisplayedGroupedData();
          me.updateIndexes();
        } else {
          me.data.forEach((item, index) => {
            me.idRowIndexesMap.set(item.id, index);
            item.rowIndex = index;
          });
          //const data = me.data.slice();
          // Here is problem
          //delete me.displayedData;
          //me.displayedData = me.data;
          //me.displayedData = data;
        }
      }

      if (me.sorters.length === 0) {
        delete me.sortedData;
      }
    }
  };

  Object.assign(Fancy.Store.prototype, StoreMixinSort);
})();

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

/*
  levelsWithGroups sample structure
  [
    [{
      'root': ['Germany', 'UK', 'Japan', 'USA']
    }],
    [{
      'Germany': ['Germany/BMW', 'Germany/Audi', 'Germany/VW'],
      'UK': ['UK/Land Rover', 'UK/Jaguar'],
      'Japan': ['Japan/Toyota', 'Japan/Mazda', 'Japan/Lexus'],
      'USA': ['USA/Ford']
    }],
    [{
      'Germany/BMW': ['Germany/BMW/X1', 'Germany/BMW/X2', 'Germany/BMW/X7'],
      'Germany/Audi': ['Germany/Audi/A3', 'Germany/Audi/A4', 'Germany/Audi/Q5', 'Germany/Audi/Q7'],
      'Germany/VW': ['Germany/VW/Teramont', 'Germany/VW/Tiguan', 'Germany/VW/Polo', 'Germany/VW/Tuareg'],
      'UK/Land Rover': ['UK/Land Rover/Land Rover Sport'],
      'UK/Jaguar': ['UK/Jaguar/F-Pace', 'UK/Jaguar/E-Pace', 'UK/Jaguar/E-Type'],
      'Japan/Toyota': ['Japan/Toyota/Camry', 'Japan/Toyota/Land Cruiser', 'Japan/Toyota/Prado', 'Japan/Toyota/HighLander'],
      'Japan/Mazda': ['Japan/Mazda/CX-5', 'Japan/Mazda/CX-9', 'Japan/Mazda/6'],
      'Japan/Lexus': ['Japan/Lexus/RX 350', 'Japan/Lexus/NX', 'Japan/Lexus/NX 300', 'Japan/Lexus/RX'],
      'USA/Ford': ['USA/Ford/F-150', 'USA/Ford/Explorer']
    }]
  ]
*/
(() => {
  /**
   * @mixin StoreMixinRowGroup
   */
  const StoreMixinRowGroup = {
    rowGroupData() {
      const me = this;

      me.set$rowGroupValue();
      me.setExpandedGroups();
      me.generateGroupDetails();
      me.sortGroups();
      me.generateDisplayedGroupedData();
    },
    rowGroupDataForFiltering() {
      this.generateGroupDetailsForFiltering();
    },
    generateDisplayedGroupedData() {
      const me = this;
      // Possible bug
      // Every time resort groups by amount
      const displayedGroupsSorted = me.getSortedDisplayedGroups();
      let groupedData = [];

      displayedGroupsSorted.forEach(group => {
        const groupChildren = me.groupsChildren[group];
        const groupDetails = me.groupDetails[group];
        const expanded = me.expandedGroups[group] || false;

        groupedData.push(groupDetails);

        // Group that does not have groups
        // This group has children that are real data
        if (!groupDetails.$hasChildrenGroups && expanded) {
          groupedData = groupedData.concat(groupChildren);
        }
      });

      me.displayedData = groupedData;
    },
    // Regenerate display group data
    // It is only for case when there are no sorters
    simpleReGenerateDisplayedGroupedData() {
      const me = this;
      const groupedData = me.displayedData.slice();

      for (const group in me.expandedGroupsWithDataChildren) {
        if (me.isParentCollapsed(group)) continue;

        const groupData = me.groupsChildren[group].slice();
        const groupDetails = me.groupDetails[group];
        const rowIndex = me.idRowIndexesMap.get(groupDetails.id);

        me.spliceToData(rowIndex, groupData.length, groupedData, groupData);
      }

      me.displayedData = groupedData;
    },
    generateDisplayedGroupedDataForFiltering(doNotSort = false) {
      const me = this;
      let displayedGroupsSorted = [];
      let groupedData = [];

      if (!doNotSort) {
        displayedGroupsSorted = me.getSortedDisplayedGroupsForFiltering();

        displayedGroupsSorted.forEach(group => {
          const groupChildren = me.groupsChildrenForFiltering[group];
          const groupDetails = me.groupDetailsForFiltering[group];
          const expanded = me.expandedGroups[group] || false;

          groupedData.push(groupDetails);

          // Group that does not have groups
          // This group has children that are real data
          if (!groupDetails.$hasChildrenGroups && expanded) {
            groupedData = groupedData.concat(groupChildren);
          }
        });
      } else {
        groupedData = me.getGroupDataForFiltering();
      }

      me.displayedData = groupedData;
    },
    /*
     Generates groupsChildren, groupDetails, levelsWithGroups
     */
    generateGroupDetails(groupNames, groupLevel) {
      const me = this;
      const parentGroups = {};
      let hasChildrenGroups = true;

      if (groupNames === undefined) {
        me.groupsChildren = me.groupsChildren || Object.groupBy(me.data, row => row.$rowGroupValue);
        groupNames = Object.keys(me.groupsChildren);
        groupLevel = me.rowGroups.length - 1;
        hasChildrenGroups = false;
        me.groupDetails = {};
        me.levelsWithGroups = [
          [{
            root: []
          }]
        ];
        me.expandedGroupsWithDataChildren = {};
      }

      groupNames.forEach(groupName => {
        const splitted = groupName.split('/');
        const rowDisplayGroupValue = splitted.pop();
        let parentGroupName = 'root';

        if (groupLevel !== 0) {
          parentGroupName = splitted.join('/');
          parentGroups[parentGroupName] = true;
        }

        const parentGroup = splitted.join('/');
        const expanded = me.expandedGroups[groupName] || false;

        me.groupsChildren[parentGroup] = me.groupsChildren[parentGroup] || [];
        me.levelsWithGroups[groupLevel] = me.levelsWithGroups[groupLevel] || [{}];
        me.levelsWithGroups[groupLevel][0][parentGroupName] = me.levelsWithGroups[groupLevel][0][parentGroupName] || [];
        me.levelsWithGroups[groupLevel][0][parentGroupName].push(groupName);

        const groupDetails = {
          $rowGroupValue: groupName,
          $rowDisplayGroupValue: rowDisplayGroupValue,
          $groupLevel: groupLevel,
          $isGroupRow: true,
          $hasChildrenGroups: hasChildrenGroups,
          id: me.generateId() + '-group',
          childrenAmount: me.groupsChildren[groupName].length,
          expanded,
          $agValues: {}
        };

        if (!hasChildrenGroups) {
          me.aggregations.forEach(aggregation => {
            const values = me.groupsChildren[groupName].map(rowData => rowData[aggregation.index]);
            groupDetails.$agValues[aggregation.index] = me.getAggregationResult(aggregation, values);
          });

          groupDetails.amount = groupDetails.childrenAmount;

          if (groupDetails.expanded) {
            me.expandedGroupsWithDataChildren[groupName] = true;
          }
        } else {
          me.aggregations.forEach(aggregation => {
            const values = me.groupsChildren[groupName].map(groupData => groupData.$agValues[aggregation.index]);
            groupDetails.$agValues[aggregation.index] = me.getAggregationResult(aggregation, values);
          });

          groupDetails.amount = me.groupsChildren[groupName].reduce((sum, child) => sum + child.amount, 0);
        }

        me.groupDetails[groupName] = groupDetails;
        if (groupLevel !== 0) me.groupsChildren[parentGroup].push(groupDetails);
      });

      if (groupLevel !== 0) {
        const parentGroupNames = Object.keys(parentGroups);
        me.generateGroupDetails(parentGroupNames, groupLevel - 1);
      }

      for(let i = 0;i<groupNames.length;i++) {
        const groupName = groupNames[i];
        const groupDetails = me.groupDetails[groupName];
        if(!groupDetails.$hasChildrenGroups) break;

        const children = me.groupsChildren[groupName];
        const childrenSorted = children.sort((groupA, groupB) => {
          switch (me.defaultRowGroupSort) {
            case 'asc-string': return groupA.$rowDisplayGroupValue.localeCompare(groupB.$rowDisplayGroupValue);
            case 'desc-string': return groupB.$rowDisplayGroupValue.localeCompare(groupA.$rowDisplayGroupValue);
            case 'asc-amount': return groupA.amount - groupB.amount;
            case 'desc-amount': return groupB.amount - groupA.amount;
          }
        });
        me.groupsChildren[groupName] = childrenSorted;
      }
    },
    generateGroupDetailsForFiltering(groupNames, groupLevel) {
      const me = this;
      const parentGroups = {};
      let hasChildrenGroups = true;

      if (groupNames === undefined) {
        me.groupsChildrenForFiltering = Object.groupBy(me.filteredData, row => row.$rowGroupValue);
        groupNames = Object.keys(me.groupsChildrenForFiltering);
        groupLevel = me.rowGroups.length - 1;
        hasChildrenGroups = false;
        me.groupDetailsForFiltering = {};
        me.levelsWithGroupsForFiltering = [];
        me.expandedGroupsWithDataChildrenForFiltering = {};
      }

      groupNames.forEach(groupName => {
        const groupDetails = me.groupDetails[groupName];
        const splitted = groupName.split('/');
        const rowDisplayGroupValue = splitted.pop();
        let parentGroupName = 'root';

        if (groupLevel !== 0) {
          parentGroupName = splitted.join('/');
          parentGroups[parentGroupName] = true;
        }

        const parentGroup = splitted.join('/');
        const expanded = me.expandedGroups[groupName] || false;

        me.groupsChildrenForFiltering[parentGroup] = me.groupsChildrenForFiltering[parentGroup] || [];
        me.levelsWithGroupsForFiltering[groupLevel] = me.levelsWithGroupsForFiltering[groupLevel] || [{}];
        me.levelsWithGroupsForFiltering[groupLevel][0][parentGroupName] = me.levelsWithGroupsForFiltering[groupLevel][0][parentGroupName] || [];
        me.levelsWithGroupsForFiltering[groupLevel][0][parentGroupName].push(groupName);

        if (!groupDetails) console.error(`FG-Grid: groupDetails does not contain ${groupName}`);

        const groupDetailsForFiltering = {
          $rowGroupValue: groupName,
          $rowDisplayGroupValue: rowDisplayGroupValue,
          $groupLevel: groupLevel,
          $isGroupRow: true,
          $hasChildrenGroups: hasChildrenGroups,
          id: groupDetails.id,
          childrenAmount: me.groupsChildrenForFiltering[groupName].length,
          expanded,
          $agValues: {}
        };

        if (!hasChildrenGroups) {
          me.aggregations.forEach(aggregation => {
            const values = me.groupsChildrenForFiltering[groupName].map(rowData => rowData[aggregation.index]);
            groupDetailsForFiltering.$agValues[aggregation.index] = me.getAggregationResult(aggregation, values);
          });

          groupDetailsForFiltering.amount = groupDetailsForFiltering.childrenAmount;

          if (groupDetailsForFiltering.expanded) {
            me.expandedGroupsWithDataChildrenForFiltering[groupName] = true;
          }
        } else {
          me.aggregations.forEach(aggregation => {
            const values = me.groupsChildrenForFiltering[groupName].map(groupData => groupData.$agValues[aggregation.index]);
            groupDetailsForFiltering.$agValues[aggregation.index] = me.getAggregationResult(aggregation, values);
          });

          groupDetailsForFiltering.amount = me.groupsChildrenForFiltering[groupName].reduce((sum, child) => sum + child.amount, 0);
        }

        me.groupDetailsForFiltering[groupName] = groupDetailsForFiltering;
        if (groupLevel !== 0) me.groupsChildrenForFiltering[parentGroup].push(groupDetailsForFiltering);
      });

      if (groupLevel === 0) {
        me.generateDisplayedGroupsForFiltering(groupNames);
      } else {
        const parentGroupNames = Object.keys(parentGroups);
        me.generateGroupDetailsForFiltering(parentGroupNames, groupLevel - 1);
      }
    },
    clearGroups() {
      const me = this;

      delete me.groupsChildren;
      delete me.levelsWithGroups;
      delete me.expandedGroupsWithDataChildren;

      me.data.forEach(rowData => delete rowData.$rowGroupValue);
    },
    set$rowGroupValue(data) {
      if (data === undefined) (data = this.data);

      data.forEach(rowData => {
        let $rowGroupValues = [];

        this.rowGroups.forEach(group => $rowGroupValues.push(rowData[group]));
        rowData.$rowGroupValue = $rowGroupValues.join('/');
      });

      return data;
    },
    // Runs only on start and on setData
    // rowGroupExpanded will be deleted
    // On resetting data, rowGroupData won't be used.
    setExpandedGroups() {
      const me = this;

      me.expandedGroups = {};

      switch(typeof me.rowGroupExpanded){
        case 'function':
        case 'boolean':
          const groupNames = Object.keys(Object.groupBy(me.data, row => row.$rowGroupValue));
          const parentGroups = {};
          groupNames.forEach(group => {
            const splitted = group.split('/');
            const iL = splitted.length;

            for (let i = 0; i < iL; i++) {
              splitted.pop();
              parentGroups[splitted.join('/')] = true;
            }
          });

          const parentGroupNames = Object.keys(parentGroups);

          const expandedGroupsArr = [].concat(groupNames).concat(parentGroupNames).sort();

          expandedGroupsArr.forEach(group => {
            const expanded = me.rowGroupExpanded === true? true: me.rowGroupExpanded(group);

            me.expandedGroups[group] = expanded;
          });
          break;
        default:
          me.rowGroupExpanded?.forEach(group => {
            me.expandedGroups[group] = true;
          });
      }

      delete me.rowGroupExpanded;
    },
    generateDisplayedGroupsForFiltering(zeroLevelGroups) {
      const me = this;

      me.displayedGroupsForFiltering = {};

      zeroLevelGroups.forEach(group => {
        me.displayedGroupsForFiltering[group] = true;
      });

      for(let group in me.expandedGroups){
        const subGroups = me.groupsChildrenForFiltering[group];

        subGroups?.forEach(({ $rowGroupValue }) => {
          if ($rowGroupValue) {
            me.displayedGroupsForFiltering[$rowGroupValue] = true;
          }
        });
      }
    },
    sortGroups() {
      const me = this;

      me.levelsWithGroups.forEach(({ 0: groupsContainer }) => {
        for (const group in groupsContainer) {
          const subGroups = groupsContainer[group];
          const newSubGroupsOrder = subGroups.toSorted((a, b) => {
            const groupA = me.groupDetails[a];
            const groupB = me.groupDetails[b];

            switch (me.defaultRowGroupSort) {
              case 'asc-string': return groupA.$rowDisplayGroupValue.localeCompare(groupB.$rowDisplayGroupValue);
              case 'desc-string': return groupB.$rowDisplayGroupValue.localeCompare(groupA.$rowDisplayGroupValue);
              case 'asc-amount': return groupA.amount - groupB.amount;
              case 'desc-amount': return groupB.amount - groupA.amount;
            }
          });

          groupsContainer[group] = newSubGroupsOrder;
        }
      });
    },
    sortGroupsForFiltering() {
      const me = this;
      const levelsWithGroupsForFiltering = [];

      me.levelsWithGroups.forEach(({ 0: groupsContainer }, level) => {
        const filteredGroupsContainer = {};

        for (const group in groupsContainer) {
          const subGroups = groupsContainer[group].filter(value => me.displayedGroupsForFiltering[value]);

          if (me.displayedGroupsForFiltering[group] || level === 0) {
            filteredGroupsContainer[group] = subGroups;
          }
        }

        levelsWithGroupsForFiltering[level] = [filteredGroupsContainer];
      });

      me.levelsWithGroupsForFiltering = levelsWithGroupsForFiltering;
    },
    getSortedDisplayedGroups() {
      const me = this;
      let displayedGroupsSorted = [];

      const recursiveDataExtraction = (levelGroups, level = 0) => {
        levelGroups.forEach((group) => {
          displayedGroupsSorted.push(group);

          if (me.expandedGroups[group] && level !== me.levelsWithGroups.length - 1) {
            const nextLevel = level + 1;
            const levelGroups = me.levelsWithGroups[nextLevel][0][group];

            recursiveDataExtraction(levelGroups, nextLevel);
          }
        });
      };

      // All these with levelsWithGroups and groupDetails looks incorrect
      // It looks like it does sort on levelsWithGroups first and then for some types we do extra sort
      switch (me.defaultRowGroupSort) {
        case 'desc-string':
        case 'asc-string':
        case 'desc-amount':
        case 'asc-amount':
          const zeroLevelGroups = me.levelsWithGroups[0][0].root;
          recursiveDataExtraction(zeroLevelGroups);
          break;
        default: console.error(`FG-Grid: Not supported defaultRowGroupSort value ${me.defaultRowGroupSort}`);
      }

      return displayedGroupsSorted;
    },
    getSortedDisplayedGroupsForFiltering() {
      const me = this;
      let displayedGroupsSorted = [];

      const recursiveDataExtraction = (levelGroups, level = 0) => {
        levelGroups.forEach((group) => {
          displayedGroupsSorted.push(group);

          if (me.expandedGroups[group] && level !== me.levelsWithGroupsForFiltering.length - 1) {
            const nextLevel = level + 1;
            const levelGroups = me.levelsWithGroupsForFiltering[nextLevel][0][group];

            recursiveDataExtraction(levelGroups, nextLevel);
          }
        });
      };

      switch (me.defaultRowGroupSort) {
        case 'desc-string':
          displayedGroupsSorted = Array.from(Object.keys(me.displayedGroupsForFiltering)).sort();
          break;
        case 'desc-amount':
          const zeroLevelGroups = me.levelsWithGroupsForFiltering[0][0].root;
          recursiveDataExtraction(zeroLevelGroups);
          break;
        default: console.error(`FG-Grid: Not supported defaultRowGroupSort value ${me.defaultRowGroupSort}`);
      }

      return displayedGroupsSorted;
    },
    getAggregationResult(aggregation, values) {
      let result = '';

      if (typeof aggregation.fn === 'function') {
        result = aggregation.fn(values);
      } else {
        switch (aggregation.fn) {
          case 'sum':
            result = values.reduce((sum, value) => sum + value, 0);
            break;
          case 'avg':
            const sum = values.reduce((sum, value) => sum + value, 0);
            const avg = parseFloat((sum / values.length).toFixed(2));

            result = avg;
            break;
          case 'min':
            result = values.sort()[0];
            break;
          case 'max':
            result = values.sort()[values.length - 1];
            break;
        }
      }

      return result;
    },
    expand(group) {
      const me = this;
      const groupDetails = me.groupDetails[group];
      const rowIndex = me.idRowIndexesMap.get(groupDetails.id);

      groupDetails.expanded = true;
      me.expandedGroups[group] = true;
      if (!groupDetails.$hasChildrenGroups) {
        me.expandedGroupsWithDataChildren[group] = true;
      }

      const groupData = me.getGroupExpandedChildren(group);
      me.spliceToData(rowIndex, 0, me.displayedData, groupData);
      me.updateIndexes();
    },
    expandForFiltering(group) {
      const me = this;
      const groupDetails = me.groupDetailsForFiltering[group];
      const rowIndex = me.idRowIndexesMap.get(groupDetails.id);

      groupDetails.expanded = true;
      me.expandedGroups[group] = true;
      if (!groupDetails.$hasChildrenGroups) {
        me.expandedGroupsWithDataChildren[group] = true;
        me.expandedGroupsWithDataChildrenForFiltering[group] = true;
      }

      const groupData = me.getGroupExpandedChildrenForFiltering(group);
      me.spliceToData(rowIndex, 0, me.displayedData, groupData);
      me.updateIndexes();
    },
    expandAll(){
      const me = this;

      me.prevAction = '';
      for(const [group, details] of Object.entries(me.groupDetails)){
        me.expandedGroups[group] = true;
        details.expanded = true;
        if(!details.$hasChildrenGroups) me.expandedGroupsWithDataChildren[group] = true;
      }
      if(me.filters.length){
        for(const [group, details] of Object.entries(me.groupDetailsForFiltering || {})){
          details.expanded = true;
          if(!details.$hasChildrenGroups) me.expandedGroupsWithDataChildrenForFiltering[group] = true;
        }
        me.generateDisplayedGroupedDataForFiltering();
      } else me.generateDisplayedGroupedData();
      me.setIndexAndItemsMaps();
    },
    toggleExpand(group) {
      const me = this;
      const groupDetails = me.groupDetails[group];

      groupDetails.expanded? me.collapse(group): me.expand(group);
    },
    collapse(group) {
      const me = this;
      const groupData = me.getGroupExpandedChildren(group);
      const groupDetails = me.groupDetails[group];
      const rowIndex = me.idRowIndexesMap.get(groupDetails.id);

      groupDetails.expanded = false;
      delete me.expandedGroups[group];
      if (!groupDetails.$hasChildrenGroups) delete me.expandedGroupsWithDataChildren[group];

      me.displayedData.splice(rowIndex + 1, groupData.length);

      me.updateIndexes();
    },
    collapseForFiltering(group) {
      const me = this;
      const groupDetails = me.groupDetailsForFiltering[group];
      const groupData = me.getGroupExpandedChildrenForFiltering(group);
      const rowIndex = me.idRowIndexesMap.get(groupDetails.id);

      groupDetails.expanded = false;
      delete me.expandedGroups[group];
      if (!groupDetails.$hasChildrenGroups) {
        delete me.expandedGroupsWithDataChildren[group];
        delete me.expandedGroupsWithDataChildrenForFiltering[group];
      }

      me.displayedData.splice(rowIndex + 1, groupData.length);

      me.updateIndexes();
    },
    collapseAll(){
      const me = this;

      me.prevAction = '';
      for(const [group, details] of Object.entries(me.groupDetails)){
        me.expandedGroups[group] = false;
        details.expanded = false;
      }
      me.expandedGroupsWithDataChildren = {};
      if(me.filters.length){
        for(const details of Object.values(me.groupDetailsForFiltering || {})) details.expanded = false;
        me.expandedGroupsWithDataChildrenForFiltering = {};
        me.generateDisplayedGroupedDataForFiltering();
      } else me.generateDisplayedGroupedData();
      me.setIndexAndItemsMaps();
    },
    getGroupExpandedChildren(group, groupData = []) {
      const me = this;
      const groupDetails = me.groupDetails[group];
      let groupChildren = me.groupsChildren[group].slice();

      if (!groupDetails.$hasChildrenGroups && me.sorters.length) {
        groupChildren = me.sortPieceOfData(groupChildren);
      }

      groupChildren.forEach(item => {
        groupData.push(item);
        if (item.$isGroupRow && item.expanded) {
          const itemGroup = item.$rowGroupValue;

          me.getGroupExpandedChildren(itemGroup, groupData);
        }
      });

      return groupData;
    },
    getGroupExpandedChildrenForFiltering(group, groupData = []) {
      const me = this;
      const groupDetails = me.groupDetailsForFiltering[group];
      let groupChildren = me.groupsChildrenForFiltering[group].slice();

      if (!groupDetails.$hasChildrenGroups && me.sorters.length) {
        groupChildren = me.sortPieceOfData(groupChildren);
      }

      groupChildren.forEach(item => {
        groupData.push(item);
        if (item.$isGroupRow && item.expanded) {
          const itemGroup = item.$rowGroupValue;

          me.getGroupExpandedChildrenForFiltering(itemGroup, groupData);
        }
      });

      return groupData;
    },
    reConfigRowGroups(rowGroups) {
      const me = this;
      const {
        sorters,
        filters
      } = me;

      me.setRowGroups(rowGroups);

      me.prevAction = '';

      if(!me.$dontDropExpandedGroups){
        me.expandedGroups = {};
      }

      delete me.groupsChildren;
      if (rowGroups.length === 0) {
        me.clearGroups();
        if (!(sorters.length || filters.length)) {
          delete me.displayedData;
        } else {
          // Requires resort and re-filter because sorted and filtered data will be different for grouping.
          if (filters.length) me.reFilter(false);
          if (sorters.length) me.reSort();
        }
      } else {
        if (filters.length) {
          me.set$rowGroupValue();
          me.generateGroupDetails();
          me.sortGroups();

          me.rowGroupDataForFiltering();
          me.sortGroupsForFiltering();
          me.generateDisplayedGroupedDataForFiltering();
          me.updateIndexes();
        } else {
          me.set$rowGroupValue();
          me.generateGroupDetails();
          me.sortGroups();
          me.generateDisplayedGroupedData();
        }
      }

      //??? Maybe a bug, maybe it requires testing sorters.length
      if (!filters.length || !rowGroups.length) me.setIndexAndItemsMaps();
    },
    setRowGroups(rowGroups) {
      this.rowGroups = rowGroups;
    },
    getGroupDataForFiltering() {
      const me = this;
      const sortedData = me.displayedData.slice();

      for (const group in me.expandedGroupsWithDataChildrenForFiltering) {
        if (me.isParentCollapsed(group)) continue;

        const groupData = me.groupsChildrenForFiltering[group].slice();
        const groupDetails = me.groupDetailsForFiltering[group];
        const rowIndex = me.idRowIndexesMap.get(groupDetails.id);

        sortedData.splice(rowIndex + 1, groupData.length, ...groupData);
      }

      return sortedData;
    },
    addGroup(group){
      const me = this;
      const splitted = group.split('/');

      me.levelsWithGroups = me.levelsWithGroups || [
        [{
          root: []
        }]
      ];
      me.groupsChildren = me.groupsChildren || {};
      me.expandedGroupsWithDataChildren = me.expandedGroupsWithDataChildren || {};
      me.expandedGroups = me.expandedGroups || {};

      me.expandedGroupsWithDataChildren[group] = true;

      const addToGroupsChildren = [];

      for(let i = 0;i<splitted.length;i++){
        const name = splitted.slice(0, splitted.length - i).join('/');
        const groupLevel = name.split('/').length - 1;

        if(me.groupDetails[name]) break;

        const parentGroup = splitted.slice(0, splitted.length - i - 1).join('/');

        if(groupLevel === 0){
          const root = me.levelsWithGroups[0][0].root;
          if(!root.includes(name)) root.push(name);
        }
        else {
          if(me.levelsWithGroups === undefined){
            me.levelsWithGroups = [
              [{
                root: []
              }]
            ];
          }

          if(me.levelsWithGroups[groupLevel] === undefined){
            me.levelsWithGroups[groupLevel] = [{}];
          }

          if(!me.levelsWithGroups[groupLevel][0][parentGroup]){
            me.levelsWithGroups[groupLevel][0][parentGroup] = [];
          }

          me.levelsWithGroups[groupLevel][0][parentGroup].push(name);
        }

        me.expandedGroups[name] = true;
        me.groupsChildren[name] = [];

        me.groupDetails[name] = {
          $rowGroupValue: name,
          $rowDisplayGroupValue: splitted[splitted.length - i - 1],
          $groupLevel: groupLevel,
          $isGroupRow: true,
          $hasChildrenGroups: group !== name,
          id: me.generateId() + '-group',
          childrenAmount: 0,
          amount: 0,
          expanded: true,
          $agValues: {}
        };

        addToGroupsChildren.push(name);
      }

      addToGroupsChildren.forEach(group => {
        const splitted = group.split('/');

        if (splitted.length === 1) return;

        const parentGroup = splitted.slice(0, splitted.length - 1).join('/');

        me.groupsChildren[parentGroup] = me.groupsChildren[parentGroup] || [];
        me.groupsChildren[parentGroup].push(me.groupDetails[group]);
      });
    },
    agGroupUpdateData(groupName, items, sign = '-'){
      const me = this;
      const groupDetails = me.groupDetails[groupName];
      const groupDetailsForFiltering = me.groupDetailsForFiltering?.[groupName];

      // group was removed
      if(!groupDetails) return;

      const groupAgValues = groupDetails.$agValues || {};
      const groupAgFilterValues = groupDetailsForFiltering?.$agValues || {};
      const groupChildren = me.groupsChildren[groupName];
      const groupsChildrenForFiltering = me.groupsChildrenForFiltering?.[groupName] || [];

      me.aggregations?.forEach(aggregation => {
        const index = aggregation.index;
        items.forEach(item => {
          if (item.$rowGroupValue.includes(groupName) === false) return;

          // Fast update for parent aggregation value
          if (aggregation.fn === 'sum' && sign !== 'update'){
            if (groupAgValues[index] === undefined) {
              groupAgValues[index] = 0;
            }

            if(groupAgFilterValues[index] === undefined){
              groupAgFilterValues[index] = 0;
            }

            switch (sign) {
              case '-':
                groupAgValues[index] -= item[index];
                groupAgFilterValues[index] -= item[index];
                break;
              case '+':
                groupAgValues[index] += item[index];
                groupAgFilterValues[index] += item[index];
                break;
            }
          }
          else {
            const values = groupChildren.map(child => {
              let value = child.$agValues ? child.$agValues[index] : child[index];
              value = Number(value);
              if (isNaN(value)) (value = 0);

              return value;
            });
            groupAgValues[index] = me.getAggregationResult(aggregation, values);

            const valuesForFilter = groupsChildrenForFiltering.map(child => {
              let value = child.$agValues ? child.$agValues[index] : child[index];
              value = Number(value);
              if (isNaN(value)) (value = 0);

              return value;
            });
            groupAgFilterValues[index] = me.getAggregationResult(aggregation, valuesForFilter);
          }
        });
      });
    },
    isItemInCollapsedGroup(item){
      const splitted = item.$rowGroupValue.split('/');
      const iL = splitted.length;
      item.$isGroupRow && splitted.pop();

      for(let i = 0;i<iL;i++) {
        const name = splitted.join('/');
        const expanded = this.expandedGroups[name];

        if(!expanded) return true;

        splitted.pop();
      }

      return false;
    },
    isParentCollapsed(group) {
      const me = this;
      const splitted = group.split('/');
      const iL = splitted.length - 1;

      for (let i = 0; i < iL; i++) {
        splitted.pop();
        if (!me.expandedGroups[splitted.join('/')]) return true;
      }

      return false;
    }
  };

  Object.assign(Fancy.Store.prototype, StoreMixinRowGroup);
})();

(() => {
  /**
   * @mixin StoreMixinSelection
   */
  const StoreMixinSelection = {
    selectRowItem(item, value = true) {
      const me = this;
      const group = item.$rowGroupValue;

      item.$selected = value;
      me.updateSelectedItemsMap(value, item);

      if (group) {
        me.updateSelectedRowGroupsChildren(group, value, item);
        me.updateSelectedStatus(group);

        const splitted = group.split('/');
        const iL = splitted.length;

        for (let i = 0; i < iL - 1; i++) {
          const _group = splitted.join('/');
          const groupDetail = me.groupDetails[_group];
          const groupItem = me.idItemMap[groupDetail.id];
          splitted.pop();
          const parentGroup = splitted.join('/');

          if(value || !groupItem.selectedStatus) me.updateSelectedRowGroupsChildren(parentGroup, value, groupItem);
          me.updateSelectedStatus(parentGroup);
        }
      }
    },
    updateGroupsChildrenSelection(group, value) {
      const me = this;
      const children = me.filters.length ? me.groupsChildrenForFiltering[group] : me.groupsChildren[group] ;

      children.forEach(childItem => {
        childItem.$selected = value;

        !childItem.$isGroupRow && me.updateSelectedItemsMap(value, childItem);
        me.updateSelectedRowGroupsChildren(group, value, childItem);

        const childGroup = childItem.$rowGroupValue;

        if (childItem.$isGroupRow) {
          if (value) {
            childItem.selectedStatus = 'full';
          } else {
            childItem.selectedStatus = false;
          }
          me.updateGroupsChildrenSelection(childGroup, value);
        }
      });
    },
    selectGroupRowItems(item, value = true) {
      const me = this;
      const group = item.$rowGroupValue;

      item.$selected = value;
      item.selectedStatus = value? 'full' : false;

      !item.$isGroupRow && me.updateSelectedItemsMap(value, item);
      me.updateGroupsChildrenSelection(group, value);
      me.updateSelectedStatus(group);

      const splitted = group.split('/');
      const iL = splitted.length;

      for (let i = 0; i < iL - 1; i++) {
        const _group = splitted.join('/');
        const groupDetail = me.filters.length? me.groupDetailsForFiltering[_group] : me.groupDetails[_group];
        const groupItem = me.idItemMap[groupDetail.id];
        splitted.pop();
        const parentGroup = splitted.join('/');

        me.updateSelectedRowGroupsChildren(parentGroup, value, groupItem);
        me.updateSelectedStatus(parentGroup);
      }
    },
    updateSelectedItemsMap(value, item) {
      const me = this;

      item.$isGroupRow && console.warn('FG-Grid: It is wrong to use selectedItemsMap for group row. Only for items that do not have children.');

      if (value) {
        me.selectedItemsMap.set(item.id, item);
      } else {
        me.selectedItemsMap.delete(item.id);
      }
    },
    updateSelectedRowGroupsChildren(group, value, item) {
      const me = this;
      const children = me.selectedRowGroupsChildren;

      if (value) {
        if (children[group] === undefined) {
          children[group] = new Set();
        }
        children[group].add(item.id);
      } else if (children[group]) {
        children[group].delete(item.id);
        if (children[group].size === 0) delete children[group];
      }
    },
    updateSelectedStatus(group) {
      const me = this;
      const groupDetails = me.filters.length ? me.groupDetailsForFiltering : me.groupDetails;
      const groupsChildren = me.filters.length ? me.groupsChildrenForFiltering : me.groupsChildren;
      const groupDetail = groupDetails[group];
      const groupItem = me.idItemMap[groupDetail.id];

      let groupSelectedStatus;

      if (!me.selectedRowGroupsChildren[group]) {
        groupSelectedStatus = false;
        groupItem.$selected = false;
        me.selectedItemsMap.delete(groupDetail.id);
      } else if (groupsChildren[group].length === me.selectedRowGroupsChildren[group].size) {
        let childIsPartlySelected = false;
        if(groupItem.$hasChildrenGroups){
          const groupChildren = groupsChildren[group];
          for(let i = 0;i<groupChildren.length;i++){
            const subGroupItem = groupChildren[i];
            if(subGroupItem.selectedStatus === 'partly'){
              childIsPartlySelected = true;
              break;
            }
          }
        }

        if(childIsPartlySelected){
          groupSelectedStatus = 'partly';
          delete groupItem.$selected;
        }
        else {
          groupSelectedStatus = 'full';
          groupItem.$selected = true;
        }
        //me.updateSelectedRowGroupsChildren()
      } else {
        groupSelectedStatus = 'partly';
        delete groupItem.$selected;
      }

      groupDetails[group].selectedStatus = groupSelectedStatus;
    },
    selectAll(value = true) {
      const me = this;
      const groupsChildren = me.filters.length ? me.groupsChildrenForFiltering : me.groupsChildren;
      const groupDetails = me.filters.length ? me.groupDetailsForFiltering : me.groupDetails;

      if (value) {
        for (const group in groupsChildren) {
          const children = groupsChildren[group];
          const groupDetail = groupDetails[group];

          if (!groupDetail) {
            // TODO: fix case with '' group
            // Maybe it is root group
            continue;
          }

          groupDetail.selectedStatus = 'full';
          groupDetail.$selected = true;

          children.forEach(item => {
            me.updateSelectedRowGroupsChildren(group, true, item);
          });
        }

        me.data.forEach(item => {
          item.$selected = true;
          me.selectedItemsMap.set(item.id, item);
        });
      } else {
        for (const group in groupsChildren) {
          const children = groupsChildren[group];
          const groupDetail = groupDetails[group];

          if (!groupDetail) {
            // TODO: fix case with '' group
            // Maybe it is root group
            continue;
          }

          groupDetail.selectedStatus = false;
          delete groupDetail.$selected;

          children.forEach(item => {
            me.updateSelectedRowGroupsChildren(group, false, item);
          });
        }

        me.data.forEach(item => {
          delete item.$selected;
          me.selectedItemsMap.delete(item.id);
        });
      }
    }
  };

  Object.assign(Fancy.Store.prototype, StoreMixinSelection);
})();

(() => {
  const typeOf = Fancy.typeOf;

  /**
   * @mixin StoreMixinEdit
   */
  const StoreMixinEdit = {
    setById(id, key, value){
      const item = this.idItemMap[id];

      if (!item) return false;

      if(typeOf(key) === 'object'){
        for(let p in key){
          item[p] = key[p];
        }
      } else {
        const oldValue = item[key];
        item[key] = value;
        this.onChange({
          id,
          key,
          item,
          value,
          oldValue
        });
      }

      return item;
    },
    removeItemById(id){
      const me = this;
      const item = me.idItemMap[id];
      const rowIndex = item.originalRowIndex;

      delete me.idItemMap[id];
      me.idRowIndexesMap.delete(id);
      me.selectedItemsMap.delete(id);

      me.data[rowIndex] = undefined;

      return item;
    },
    add(items, position){
      const me = this;

      if(typeOf(items) === 'object'){
        items = [items];
      }

      items.forEach(item => {
        if (!item.id) (item.id = me.generateId());
      });

      if(me.rowGroups.length){
        items = me.set$rowGroupValue(items);
        items.forEach(item => {
          const group = item.$rowGroupValue;
          let groupDetail = me.groupDetails[group];

          !groupDetail && me.addGroup(group);

          me.groupsChildren[group].push(item);

          const splitted = group.split('/');

          for(let i = 0;i<splitted.length;i++) {
            const name = splitted.slice(0, splitted.length - i).join('/');
            const groupDetails = me.groupDetails[name];

            groupDetails.amount++;
            groupDetails.childrenAmount++;
          }

          me.data.push(item);
        });

        me.generateDisplayedGroupedData();
        me.setIndexAndItemsMaps();

        return;
      }

      if(position === undefined){
        me.data.push(...items);
        me.displayedData && me.displayedData.push(...items);
      } else if(position === 0){
        me.data.unshift(...items);
        me.displayedData && me.displayedData.unshift(...items);
      } else if(typeOf(position) === 'number'){
        me.data.splice(position, 0, ...items);
        me.displayedData && me.displayedData.splice(position, 0, ...items);
      } else if(typeOf(position) === 'object'){
        me.data.splice(position.originalRowIndex, 0, ...items);
        me.displayedData && me.displayedData.splice(position.rowIndex, 0, ...items);
      }

      me.updateIndexes();
    },
    clearGroup(groupName){
      const me = this;

      const splitted = groupName.split('/');
      const level = splitted.length - 1;
      if(level === 0){
        me.levelsWithGroups[0][0].root = me.levelsWithGroups[0][0].root.filter(value => value !== groupName);
      } else {
        splitted.pop();
        const parentGroupName = splitted.join('/');
        me.levelsWithGroups[level][0][parentGroupName] = me.levelsWithGroups[level][0][parentGroupName].filter(value => value !== groupName);

        // Go to group level to remove a group that has subgroups
        const groupDetail = me.groupDetails[groupName];
        if(groupDetail?.$hasChildrenGroups && me.levelsWithGroups[level + 1]){
          delete me.levelsWithGroups[level + 1][0][groupName];
        }
      }

    }
  };

  Object.assign(Fancy.Store.prototype, StoreMixinEdit);
})();

(() => {
  const unsigned = max => max <= 255 ? Uint8Array : max <= 65535 ? Uint16Array : Uint32Array;
  const isNumericView = value => ArrayBuffer.isView(value) && !(value instanceof DataView) &&
    !(value instanceof BigInt64Array) && !(value instanceof BigUint64Array);
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const reserved = new Set(['id', 'rowIndex', 'originalRowIndex', '$selected', '$rowGroupValue', '$isGroupRow']);

  // The storage owns its buffers. Row objects are generated only on demand.
  class ColumnStorage {
    constructor(data = []) {
      this.columns = new Map();
      this.idLookup = null;
      this.ids = null;
      if (Array.isArray(data)) {
        if (data.length >= 0xffffffff) throw new RangeError('BigDataStore supports fewer than 2^32-1 rows');
        this.length = data.length;
        this.readRows(i => data[i], data.length);
      } else if (data && own(data, 'columns')) {
        this.readColumns(data);
      } else {
        throw new TypeError('BigDataStore data must be an array or a columnar source');
      }
    }

    static encode(length, read) {
      let numeric = true, min = Infinity, max = -Infinity, integer = true, nullable = false;
      for (let i = 0; i < length; i++) {
        const v = read(i);
        if (v == null) { nullable = true; continue; }
        if (typeof v !== 'number') { numeric = false; break; }
        if (!Number.isInteger(v) || Object.is(v, -0)) integer = false;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      if (numeric) {
        const Type = integer && min >= 0 && max <= 0xffffffff ? unsigned(max) :
          integer && min >= -2147483648 && max <= 2147483647 ? Int32Array : Float64Array;
        const values = new Type(length);
        const nulls = nullable ? new Uint8Array(length) : null;
        for (let i = 0; i < length; i++) {
          const v = read(i);
          if (v == null) nulls[i] = v === null ? 1 : 2;
          else values[i] = v;
        }
        return { values, nulls };
      }
      const dictionary = [], lookup = new Map();
      for (let i = 0; i < length; i++) {
        const v = read(i);
        if ((v !== null && typeof v === 'object') || typeof v === 'function' || typeof v === 'symbol') {
          throw new TypeError('BigDataStore supports scalar values (use the default Store for nested objects)');
        }
        if (!lookup.has(v)) { lookup.set(v, dictionary.length); dictionary.push(v); }
      }
      const values = new (unsigned(dictionary.length - 1))(length);
      for (let i = 0; i < length; i++) values[i] = lookup.get(read(i));
      return { values, dictionary, lookup };
    }

    readRows(read, length, fields) {
      const keys = new Set(fields || []);
      if (!fields) for (let i = 0; i < length; i++) {
        const item = read(i);
        if (!item || typeof item !== 'object') throw new TypeError('Expected row object');
        for (const key of Object.keys(item)) if (!reserved.has(key)) keys.add(key);
      }
      this.readIds(length, i => read(i).id);
      for (const key of keys) this.columns.set(key, ColumnStorage.encode(length, i => read(i)[key]));
    }

    readIds(length, read) {
      // Common auto-generated or contiguous numeric IDs require no per-row allocations.
      let base = 0, dense = true;
      if (length && read(0) !== undefined) base = Number(read(0));
      if (!Number.isSafeInteger(base) || base < 0 || !Number.isSafeInteger(base + length)) dense = false;
      let seed = 0;
      for (let i = 0; i < length && dense; i++) {
        const raw = read(i), id = raw === undefined ? String(seed++) : String(raw);
        if (id !== String(base + i)) dense = false;
      }
      if (dense) { this.idBase = base; return; }
      this.ids = new Array(length);
      this.idLookup = new Map();
      seed = 0;
      for (let i = 0; i < length; i++) {
        const raw = read(i), id = raw === undefined ? String(seed++) : String(raw);
        if (id.startsWith('@fg-group:') || this.idLookup.has(id)) throw new Error('Duplicate or reserved row id: ' + id);
        this.ids[i] = id;
        this.idLookup.set(id, i);
      }
    }

    readColumns(source) {
      const { columns, length, takeOwnership = false } = source;
      if (!Number.isSafeInteger(length) || length < 0 || length >= 0xffffffff) throw new RangeError('Invalid columnar row count');
      this.length = length;
      for (const [key, input] of Object.entries(columns)) {
        if (key === 'id') continue;
        if (reserved.has(key)) throw new Error('Reserved field: ' + key);
        const values = isNumericView(input) ? input : input?.values;
        if (!isNumericView(values) || values.length !== length) throw new TypeError('Invalid column: ' + key);
        let dictionary, lookup;
        if (input.dictionary !== undefined) {
          if (!Array.isArray(input.dictionary)) throw new TypeError('Invalid dictionary: ' + key);
          dictionary = input.dictionary.slice();
          if (dictionary.some(v => (v !== null && typeof v === 'object') || typeof v === 'function' || typeof v === 'symbol')) throw new TypeError('Expected scalar dictionary values');
          lookup = new Map(dictionary.map((v, i) => [v, i]));
          if (lookup.size !== dictionary.length) throw new Error('Duplicate dictionary value');
          for (let i = 0; i < length; i++) {
            if (!Number.isInteger(values[i]) || values[i] < 0 || values[i] >= dictionary.length) throw new RangeError('Invalid dictionary code: ' + key);
          }
        }
        const nulls = input.nulls;
        if (nulls !== undefined && (!(nulls instanceof Uint8Array) || nulls.length !== length || dictionary)) throw new TypeError('Invalid null mask');
        this.columns.set(key, { values: takeOwnership ? values : values.slice(), dictionary, lookup,
          nulls: nulls ? (takeOwnership ? nulls : nulls.slice()) : null });
      }
      const ids = columns.id;
      if (ids !== undefined && ((!Array.isArray(ids) && !isNumericView(ids)) || ids.length !== length)) throw new TypeError('Invalid id column');
      if (ids === undefined) this.idBase = 0;
      else this.readIds(length, i => ids[i]);
    }

    idAt(slot) { return this.ids ? this.ids[slot] : String(this.idBase + slot); }
    slotById(id) {
      if (id === undefined || id === null) return undefined;
      if (this.idLookup) return this.idLookup.get(String(id));
      const slot = Number(id) - this.idBase;
      return Number.isInteger(slot) && slot >= 0 && slot < this.length && String(id) === this.idAt(slot) ? slot : undefined;
    }
    get(key, slot) {
      if (key === 'id') return this.idAt(slot);
      const col = this.columns.get(key);
      if (!col) return undefined;
      if (col.nulls?.[slot]) return col.nulls[slot] === 1 ? null : undefined;
      return col.dictionary ? col.dictionary[col.values[slot]] : col.values[slot];
    }
    row(slot) {
      const item = { id: this.idAt(slot) };
      for (const key of this.columns.keys()) {
        if (key === '__proto__') Object.defineProperty(item,key,{value:this.get(key,slot),enumerable:true,writable:true,configurable:true});
        else item[key] = this.get(key, slot);
      }
      return item;
    }
    set(key, slot, value) {
      if (reserved.has(key)) throw new Error('Cannot modify reserved field: ' + key);
      const col = this.columns.get(key);
      if (col?.dictionary && col.lookup.has(value)) { col.values[slot] = col.lookup.get(value); return; }
      if (col && !col.dictionary && typeof value === 'number' &&
          (col.values instanceof Float64Array || Number.isInteger(value) && !Object.is(value, -0) &&
            (col.values instanceof Int32Array ? value >= -2147483648 && value <= 2147483647 :
              value >= 0 && value <= (col.values instanceof Uint8Array ? 255 : col.values instanceof Uint16Array ? 65535 : col.values instanceof Uint32Array ? 0xffffffff : -1)))) {
        col.values[slot] = value;
        if (col.nulls) col.nulls[slot] = 0;
        return;
      }
      if (col && !col.dictionary && value == null) {
        col.nulls ||= new Uint8Array(this.length);
        col.nulls[slot] = value === null ? 1 : 2;
        return;
      }
      // Widen or rebuild only the affected column, not the table.
      this.columns.set(key, ColumnStorage.encode(this.length, i => i === slot ? value : this.get(key, i)));
    }
    get byteLength() {
      let size = 0;
      for (const col of this.columns.values()) size += col.values.byteLength + (col.nulls?.byteLength || 0);
      return size;
    }
  }

  Fancy.ColumnStorage = ColumnStorage;
})();

(() => {
  const lower = v => String(v).toLocaleLowerCase();

  function predicate(value, sign) {
    const text = lower(value), list = Array.isArray(value) ? new Set(value.map(lower)) : null;
    const regex = sign === 'regex' ? new RegExp(text) : null;
    switch (sign) {
      case 'in': return list ? v => !list.size || list.has(lower(v)) : v => lower(v) === text;
      case '=': return list ? v => !list.size || list.has(lower(v)) : v => lower(v).includes(text);
      case '!=': return v => !lower(v).includes(text);
      case '==': return v => lower(v) === text;
      case '!==': return v => lower(v) !== text;
      case '>': return v => v > text;
      case '<': return v => v < text;
      case 'a_': return v => lower(v).startsWith(text);
      case '_a': return v => lower(v).endsWith(text);
      case 'regex': return v => regex.test(lower(v));
      case 'empty': return v => v == null || v === '';
      case '!empty': return v => v != null && v !== '';
      case '+': return v => v >= 0;
      case '-': return v => v < 0;
      default: throw new Error('Unsupported filter: ' + sign);
    }
  }

  const compare = (a, b, type) => {
    if (type === 'string') return String(a ?? '').localeCompare(String(b ?? ''));
    if (type === 'boolean') return Number(a === true) - Number(b === true);
    if (a == null || b == null) return a == null ? (b == null ? 0 : -1) : 1;
    const x = Number(a), y = Number(b);
    if (Number.isNaN(x) || Number.isNaN(y)) return Number.isNaN(x) ? (Number.isNaN(y) ? 0 : -1) : 1;
    return x === y ? 0 : x < y ? -1 : 1;
  };

  function typedOrder(length) {
    const order = new Uint32Array(length);
    for (let i = 0; i < length; i++) order[i] = i;
    return order;
  }

  // Posting index for dictionary-encoded fields: one uint32 slot per row.
  function buildIndex(col) {
    const offsets = new Uint32Array(col.dictionary.length + 1);
    for (let i = 0; i < col.values.length; i++) offsets[col.values[i] + 1]++;
    for (let i = 1; i < offsets.length; i++) offsets[i] += offsets[i - 1];
    const cursor = offsets.slice(), postings = new Uint32Array(col.values.length);
    for (let i = 0; i < col.values.length; i++) postings[cursor[col.values[i]]++] = i;
    return { offsets, postings };
  }

  function sortSlots(order, column, dir, storage, getValue, scratch, postings) {
    const col = storage.columns.get(column.index), desc = dir === 'DESC', mul = desc ? -1 : 1;
    if (!column.getter && col?.dictionary) {
      const values = col.values, dictionary = col.dictionary;
      const codes = typedOrder(dictionary.length);
      codes.sort((a,b) => mul * compare(dictionary[a], dictionary[b], column.type));
      // Equal comparison keys must retain stable input order.
      const rank = new Uint32Array(codes.length);
      let unique = 0;
      for (let i = 0; i < codes.length; i++) {
        if (i && compare(dictionary[codes[i-1]], dictionary[codes[i]], column.type) !== 0) unique++;
        rank[codes[i]] = unique;
      }
      if (postings && unique + 1 === codes.length) {
        let write = 0;
        for (const code of codes) {
          const part = postings.postings.subarray(postings.offsets[code], postings.offsets[code+1]);
          order.set(part, write); write += part.length;
        }
        return;
      }
      const counts = new Uint32Array(unique+1);
      for (let i = 0; i < order.length; i++) counts[rank[values[order[i]]]]++;
      let total = 0;
      for (let i = 0; i < counts.length; i++) { const count = counts[i]; counts[i] = total; total += count; }
      for (let i = 0; i < order.length; i++) { const slot = order[i]; scratch[counts[rank[values[slot]]]++] = slot; }
      order.set(scratch.subarray(0, order.length));
      return;
    }
    if (!column.getter && col && !col.nulls && ['number','currency'].includes(column.type) &&
      (col.values instanceof Uint8Array || col.values instanceof Uint16Array || col.values instanceof Uint32Array || col.values instanceof Int32Array)) {
      let src = order, dst = scratch;
      const keys = col.values, signed = keys instanceof Int32Array ? 0x80000000 : 0, invert = desc ? 0xffffffff : 0;
      const counts = new Uint32Array(256);
      for (let shift = 0; shift < 32; shift += 8) {
        counts.fill(0);
        for (let i = 0; i < order.length; i++) counts[((keys[src[i]] ^ signed ^ invert) >>> shift) & 255]++;
        let total = 0;
        for (let i = 0; i < 256; i++) { const count = counts[i]; counts[i] = total; total += count; }
        for (let i = 0; i < order.length; i++) { const slot = src[i]; dst[counts[((keys[slot] ^ signed ^ invert) >>> shift) & 255]++] = slot; }
        [src,dst] = [dst,src];
      }
      return;
    }
    order.sort((a,b) => mul * compare(getValue(column,a), getValue(column,b), column.type));
  }

  function filterSlots(order, filters, storage, getValue) {
    let count = order.length;
    for (const { column, value, sign } of filters) {
      const test = predicate(value, sign), col = storage.columns.get(column.index);
      let write = 0;
      if (!column.getter && col?.dictionary) {
        const mask = Uint8Array.from(col.dictionary, v => Number(test(v))), values = col.values;
        for (let i = 0; i < count; i++) { const slot = order[i]; if (mask[values[slot]]) order[write++] = slot; }
      } else if (!column.getter && col && !col.nulls && ['>','<','+','-'].includes(sign)) {
        const n = Number(value), values = col.values;
        for (let i = 0; i < count; i++) { const slot = order[i], v = values[slot];
          if (sign === '>' ? v > n : sign === '<' ? v < n : sign === '+' ? v >= 0 : v < 0) order[write++] = slot;
        }
      } else for (let i = 0; i < count; i++) { const slot = order[i]; if (test(getValue(column,slot))) order[write++] = slot; }
      count = write;
    }
    return order.subarray(0,count);
  }

  Fancy.ColumnarQuery = { predicate, compare, typedOrder, buildIndex, sortSlots, filterSlots };
})();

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

(() => {
  const {
    BODY_VERTICAL_SCROLL,
    BODY_VERTICAL_SCROLL_CONTAINER,
    BODY_VERTICAL_SCROLL_SIZE,
    BODY_HORIZONTAL_SCROLL,
    BODY_HORIZONTAL_SCROLL_CONTAINER,
    BODY_HORIZONTAL_SCROLL_SIZE,
    SCROLLBAR_INVISIBLE
  } = Fancy.cls;

  const div = Fancy.div;

  class Scroller {
    startRow = 0;
    endRow = 0;

    scrollTop = 0;
    scrollLeft = 0;
    maxScrollTop = 0;
    maxDomHeight = 16000000;
    scrollScale = 1;
    rowOrigin = 0;
    nativeScrollTop = 0;

    topBufferRows = 10;
    bufferRows = 30;
    extraBufferRows = 20;

    columnViewStart = 0;
    columnViewEnd = 0;
    columnsViewRange = [];

    scrollBarWidth = 17;

    isDomInvisibleScrollbar = false;

    constructor(config) {
      const me = this;

      me.grid = config.grid;

      me.calcScrollBarWidth();
      me.calcViewRange();

      me.initResizeObserver();
    }
    deltaChange(delta) {
      const me = this;

      if(!me.isVerticalVisible()){
        me.scrollTop = 0;
        me.updateScrollTop();
        return false;
      }

      let changed = false;
      let scrollTop = me.scrollTop - delta;

      if (scrollTop < 0) (scrollTop = 0);
      if (scrollTop > me.maxScrollTop) (scrollTop = me.maxScrollTop);
      if (me.scrollTop !== scrollTop) (changed = true);

      me.scrollTop = scrollTop;
      me.updateScrollTop();
      if(me.scrollScale !== 1 && !me.grid.wheelScrolling){
        me.onVerticalScroll();
      }

      return changed;
    }
    horizontalDeltaChange(delta){
      const me = this;

      if(!me.isHorizontalVisible()){
        me.scrollLeft = 0;
        me.horizontalScrollContainerEl.scrollLeft = 0;
        return false;
      }

      let changed = false;
      let scrollLeft = me.scrollLeft - delta;

      if (scrollLeft < 0) (scrollLeft = 0);

      if (me.horizontalScrollContainerEl.scrollLeft !== scrollLeft) (changed = true);

      me.horizontalScrollContainerEl.scrollLeft = scrollLeft;
      me.syncHorizontalScroll();

      return changed;
    }
    calcVisibleRows() {
      const me = this;
      let requiresRenderMoreRows = false;
      const newBufferRows = Math.ceil(me.grid.height / me.grid.rowHeight) + me.extraBufferRows;

      if (me.bufferRows < newBufferRows) (requiresRenderMoreRows = true);

      me.bufferRows = newBufferRows;

      return requiresRenderMoreRows;
    }
    calcMaxScrollTop() {
      const me = this;

      me.maxScrollTop = me.grid.store.getDisplayedDataTotal() * me.grid.rowHeight - me.grid.bodyInnerEl.clientHeight;

      if (me.maxScrollTop < 0) (me.maxScrollTop = 0);
    }
    updateScrollTop() {
      const me = this;

      if(me.scrollTop > me.maxScrollTop){
        me.scrollTop = me.maxScrollTop;
      }

      const el = me.verticalScrollContainerEl;
      el.scrollTop = me.scrollScale === 1 ? me.scrollTop : Math.round(me.scrollTop / me.scrollScale);
      me.nativeScrollTop = el.scrollTop;
    }
    rowPosition(position){
      const me = this;

      return me.scrollScale === 1 ? position : Math.max(-me.grid.rowHeight, Math.min(me.maxDomHeight - me.grid.rowHeight, position - me.rowOrigin));
    }
    syncBodyScroll(){
      const me = this;
      const grid = me.grid;
      const page = me.maxDomHeight / 2;
      const height = grid.store.getDisplayedDataTotal() * grid.rowHeight;
      const origin = Math.min(Math.floor(me.scrollTop / page) * page, Math.max(0, height - me.maxDomHeight));

      if(origin !== me.rowOrigin){
        grid.activeEditor && grid.hideActiveEditor();
        grid.terminateVisibleRows();
        me.rowOrigin = origin;
      }

      grid.bodyInnerEl.scrollTop = me.scrollTop - me.rowOrigin;
    }
    getStartRow() {
      this.calcStartRow();

      return this.startRow;
    }
    calcStartRow() {
      const me = this;
      let startRow = Math.round(me.scrollTop / me.grid.rowHeight) - me.topBufferRows;
      const endRow = me.getEndRow();
      const deltaRows = endRow - startRow;

      if (deltaRows < me.bufferRows) {
        startRow = endRow - me.bufferRows;
      }

      if (startRow < 0) (startRow = 0);

      me.startRow = startRow;
    }
    getEndRow() {
      const me = this;
      const store = me.grid.store;
      const {
        rowGroups
      } = store;

      const displayedDataTotal = store.getDisplayedDataTotal();

      let startRow = Math.round(me.scrollTop / me.grid.rowHeight) - me.topBufferRows;
      let endRow = startRow + me.bufferRows;

      if (!rowGroups.length && endRow > me.grid.store.getDataTotal()) {
        endRow = me.grid.store.getDataTotal();
      }

      if (endRow > displayedDataTotal) (endRow = displayedDataTotal);

      me.endRow = endRow;

      return endRow;
    }
    render() {
      this.renderVerticalScroll();
      this.renderHorizontalScroll();
      this.setVerticalSize();

      this.ons();
    }
    renderVerticalScroll() {
      const me = this;

      const verticalScrollEl = div(BODY_VERTICAL_SCROLL);

      me.isDomInvisibleScrollbar && verticalScrollEl.classList.add(SCROLLBAR_INVISIBLE);

      const verticalScrollContainerEl = div(BODY_VERTICAL_SCROLL_CONTAINER,{
        width: me.scrollBarWidth + 'px'
      });

      const verticalScrollSizeEl = div(BODY_VERTICAL_SCROLL_SIZE, {
        width: me.scrollBarWidth + 'px'
      });

      verticalScrollContainerEl.appendChild(verticalScrollSizeEl);
      verticalScrollEl.appendChild(verticalScrollContainerEl);
      me.grid.bodyEl.appendChild(verticalScrollEl);

      me.verticalScrollEl = verticalScrollEl;
      me.verticalScrollContainerEl = verticalScrollContainerEl;
      me.verticalScrollSizeEl = verticalScrollSizeEl;

      me.setVerticalSize();
    }
    renderHorizontalScroll() {
      const me = this;
      const scrollBarWidth = `${me.scrollBarWidth}px`;

      const horizontalScrollEl = div(BODY_HORIZONTAL_SCROLL,{
        height: scrollBarWidth,
        minHeight: scrollBarWidth,
        maxHeight: scrollBarWidth,
        width: (me.isDomInvisibleScrollbar || !me.isVerticalVisible())? '100%':
          `calc(100% - ${scrollBarWidth})`
      });

      me.isDomInvisibleScrollbar && horizontalScrollEl.classList.add(SCROLLBAR_INVISIBLE);

      const horizontalScrollContainerEl = div(BODY_HORIZONTAL_SCROLL_CONTAINER, {
        height: scrollBarWidth,
        minHeight: scrollBarWidth,
        maxHeight: scrollBarWidth
      });

      const horizontalScrollSizeEl = div(BODY_HORIZONTAL_SCROLL_SIZE, {
        height: scrollBarWidth,
        minHeight: scrollBarWidth,
        maxHeight: scrollBarWidth
      });

      horizontalScrollContainerEl.appendChild(horizontalScrollSizeEl);
      horizontalScrollEl.appendChild(horizontalScrollContainerEl);
      me.grid.gridEl.appendChild(horizontalScrollEl);

      me.horizontalScrollEl = horizontalScrollEl;
      me.horizontalScrollContainerEl = horizontalScrollContainerEl;
      me.horizontalScrollSizeEl = horizontalScrollSizeEl;

      me.setHorizontalSize();
    }
    updateHorizontalScrollSize() {
      const me = this, grid = me.grid;
      const el = me.horizontalScrollEl;
      if(!el) return;
      const g = grid.getPinnedGeometry();
      const v = me.verticalScrollEl;
      if(v) {
        v.style.position = g.enabled ? 'absolute' : '';
        v.style.right = g.enabled ? g.rightWidth + 'px' : '';
        v.style.top = g.enabled ? '0px' : '';
        v.style.bottom = g.enabled ? '0px' : '';
        v.style.width = g.enabled ? g.gutter + 'px' : '';
        v.style.zIndex = g.enabled ? '400' : '';
        v.style.backgroundColor = g.enabled ? 'var(--grid-body-bg)' : '';
      }

      // All three scrolling viewports need the same content width and max scroll.
      // In pinned mode the right columns occupy the space AFTER the scrollbar.
      const contentWidth = g.total + g.gutter;
      grid.bodyInnerContainerEl.style.width = contentWidth + 'px';
      const headerWidth = g.enabled ? contentWidth : g.total + me.scrollBarWidth;
      grid.headerInnerEl.style.width = headerWidth + 'px';
      if(grid.filterBar) grid.filterBarInnerEl.style.width = headerWidth + 'px';

      const viewport = g.enabled ? g.viewport : grid.bodyInnerEl.clientWidth;
      el.style.width = Math.max(0, g.enabled ? g.centerWidth : viewport) + 'px';
      el.style.marginLeft = g.leftWidth ? g.leftWidth + 'px' : '';
      el.style.position = g.enabled ? 'relative' : '';
      el.style.right = g.enabled ? 'auto' : '';
      me.horizontalScrollContainerEl.style.width = '100%';
      me.horizontalScrollContainerEl.style.minWidth = '0';
      me.horizontalScrollSizeEl.style.width = Math.max(0, g.total - g.leftWidth - g.rightWidth) + 'px';
      grid.updatePinnedLayout(g);
      me.syncHorizontalScroll();
    }
    syncHorizontalScroll() {
      const me = this, grid = me.grid;
      const scrollLeft = me.horizontalScrollContainerEl.scrollLeft;
      const changed = me.scrollLeft !== scrollLeft;
      me.scrollLeft = scrollLeft;
      // Wheel, trackpad and native scrollbar share the exact same synchronous path.
      grid.headerEl.scrollLeft = scrollLeft;
      grid.bodyInnerEl.scrollLeft = scrollLeft;
      if(grid.filterBar) grid.filterBarEl.scrollLeft = scrollLeft;
      grid.updatePinnedScroll();
      if(changed) grid.destroyHeaderCellMenuList();
    }
    ons() {
      const me = this;

      me.verticalScrollContainerEl.addEventListener('scroll', me.onVerticalScroll);
      me.horizontalScrollContainerEl.addEventListener('scroll', me.onHorizontalScroll);
    }
    onVerticalScroll = () => {
      const me = this;

      const nativeScrollTop = me.verticalScrollContainerEl.scrollTop;

      if(!me.grid.wheelScrolling || (me.scrollScale !== 1 && nativeScrollTop !== me.nativeScrollTop)){
        if(me.scrollScale === 1 || nativeScrollTop !== me.nativeScrollTop){
          me.scrollTop = me.scrollScale === 1 ? nativeScrollTop : Math.min(me.maxScrollTop, Math.round(nativeScrollTop * me.scrollScale));
        }

        me.nativeScrollTop = nativeScrollTop;
        me.syncBodyScroll();

        cancelAnimationFrame(me.grid.animationRenderId);

        me.grid.animationRenderId = requestAnimationFrame(() => {
          me.grid.renderVisibleRows();
        });

        cancelAnimationFrame(me.grid.animationRemoveId);

        me.grid.animationRemoveId = requestAnimationFrame(() => {
          me.grid.removeNotNeededRows();
        });
      }
    }
    onHorizontalScroll = () => {
      const me = this;
      const grid = me.grid;

      me.syncHorizontalScroll();

      cancelAnimationFrame(grid.horizontalScrollId);

      me.grid.horizontalScrollId = requestAnimationFrame(() => {
        me.generateNewRange();
      });
    }
    generateNewRange(doRender = true) {
      const me = this;
      const grid = me.grid;
      const geometry = grid.getPinnedGeometry();
      const {
        columnStart: newColumnStart,
        columnEnd: newColumnEnd,
        range: newRange
      } = me.getColumnsViewRange(geometry);

      const newRangeSet = new Set(newRange);
      const rangeSet = new Set(me.columnsViewRange);

      const columnsToAdd = [];
      const columnsToRemove = [];

      if(doRender){
        newRange.forEach(newColumnIndex => {
          const column = grid.columns[newColumnIndex];
          if (!column.hidden && !rangeSet.has(newColumnIndex) && !grid.isPinnedColumnIndex(newColumnIndex)){
            columnsToAdd.push(newColumnIndex);
          }
        });

        rangeSet.forEach(columnIndex => {
          if(!newRangeSet.has(columnIndex) && !geometry.left.includes(columnIndex) &&
            !geometry.right.includes(columnIndex)){
            columnsToRemove.push(columnIndex);
          }
        });
      }

      // Pinned cells have a separate lifecycle from the virtual center.
      const pinnedChanges = doRender ? grid.getPinnedColumnChanges(geometry, rangeSet, newRangeSet) : null;

      me.columnsViewRange = newRange;
      me.columnViewStart = newColumnStart;
      me.columnViewEnd = newColumnEnd;
      grid.setPinnedColumnRanges(geometry);

      grid.addColumnCells(columnsToAdd);
      grid.removeColumnCells(columnsToRemove);
      if(pinnedChanges){
        grid.addColumnCells(pinnedChanges.columnsToAdd);
        grid.removeColumnCells(pinnedChanges.columnsToRemove);
      }
      if(doRender) {
        grid.syncNestedColumnHeaders();
        grid.updatePinnedHeaderControls();
      }

      return {
        columnsViewRange: me.columnsViewRange,
        columnViewStart: me.columnViewStart,
        columnViewEnd: me.columnViewEnd,
        columnsToAdd: pinnedChanges ? columnsToAdd.concat(pinnedChanges.columnsToAdd) : columnsToAdd,
        columnsToRemove: pinnedChanges ? columnsToRemove.concat(pinnedChanges.columnsToRemove) : columnsToRemove
      };
    }
    setVerticalSize() {
      const me = this;
      const grid = me.grid;
      const store = grid.store;
      const {
        filters,
        rowGroups
      } = store;

      let height;

      if (filters.length || rowGroups.length) {
        height = store.getDisplayedDataTotal() * grid.rowHeight;
      } else {
        height = store.getDataTotal() * grid.rowHeight;
      }

      me.verticalScrollSizeEl.style.height = Math.min(height, me.maxDomHeight) + 'px';

      if (me.isVerticalVisible()) {
        me.verticalScrollEl.style.display = '';
      } else {
        me.verticalScrollEl.style.display = 'none';
      }
      if(me.horizontalScrollEl) {
        const previousGutter = grid.pinnedScrollGutter;
        const wasPinned = grid.pinningActive;
        me.setHorizontalSize();

        if(grid.pinningActive && grid.flexAmount && grid.resizeDownColumnIndex === undefined &&
          grid.$flexScrollBarWidth !== undefined && grid.$flexScrollBarWidth !== grid.pinnedScrollGutter){
          grid.calcFlexColumns();
          grid.reCalcColumnsPositions();
          grid.updateWidth();
          grid.updateCellPositions();
          me.generateNewRange();
        } else if(previousGutter !== grid.pinnedScrollGutter || wasPinned !== grid.pinningActive){
          me.generateNewRange();
        }
      }
      me.calcMaxScrollTop();
      const el = me.verticalScrollContainerEl;
      me.scrollScale = height > me.maxDomHeight ?
        me.maxScrollTop / Math.max(1, el.scrollHeight - el.clientHeight) : 1;
      me.updateScrollTop();
      grid.updateVisibleHeight();
    }
    isHorizontalVisible() {
      const me = this;
      const geometry = me.grid.getPinnedGeometry();
      if(geometry.enabled) return geometry.total + geometry.gutter > geometry.viewport;
      const bodyWidth = me.grid.bodyInnerEl?.clientWidth ?? me.grid.width;
      const visibleColumnsWidth = me.grid.columns.reduce((sum, column) => {
        if (column.hidden) return sum;

        return sum + column.width;
      }, 0);

      return visibleColumnsWidth > bodyWidth;
    }
    isVerticalVisible() {
      const me = this;
      const grid = me.grid;
      const store = grid.store;
      const {
        filters,
        rowGroups
      } = store;
      const bodyHeight = grid.bodyEl.getBoundingClientRect().height;
      const rowHeight = grid.rowHeight;

      let visibleRowsHeight;

      if (filters.length || rowGroups.length) {
        visibleRowsHeight = store.getDisplayedDataTotal() * rowHeight;
      } else {
        visibleRowsHeight = store.getDataTotal() * rowHeight;
      }

      return bodyHeight < visibleRowsHeight;
    }
    setHorizontalSize() {
      const me = this;
      me.updateHorizontalScrollSize();

      if (!me.isHorizontalVisible()) {
        me.horizontalScrollEl.style.display = 'none';
      } else {
        me.horizontalScrollEl.style.display = '';
      }
      me.grid.updatePinnedDividers();
    }
    calcViewRange() {
      const me = this;
      const geometry = me.grid.getPinnedGeometry();
      const {
        columnStart,
        columnEnd,
        range
      } = me.getColumnsViewRange(geometry);

      me.grid.setPinnedColumnRanges(geometry);
      me.columnViewStart = columnStart;
      me.columnViewEnd = columnEnd;
      me.columnsViewRange = range;
    }
    getColumnsViewRange(geometry = this.grid.getPinnedGeometry()) {
      const me = this;
      const gridWidth = me.grid.bodyInnerEl?.clientWidth || me.grid.width;
      if(geometry.enabled){
        const start = me.scrollLeft + geometry.leftWidth;
        const end = start + geometry.centerWidth + geometry.gutter;
        const center = [];
        let columnPastWidth = geometry.leftWidth;
        let previousIndex;

        const firstIndex = geometry.left.length ? geometry.left[geometry.left.length - 1] + 1 : 0;

        for(let i = firstIndex, iL = me.grid.columns.length; i < iL; i++){
          const column = me.grid.columns[i];

          if(column.hidden || column.pinned) continue;

          // Use one overscan column on each side, without scanning the full center.
          if(columnPastWidth + column.width > start && columnPastWidth < end){
            if(!center.length && previousIndex !== undefined) center.push(previousIndex);
            center.push(i);
          } else if(center.length && columnPastWidth >= end){
            center.push(i);
            break;
          }

          previousIndex = i;
          columnPastWidth += column.width;
        }

        return {
          columnStart: center[0],
          columnEnd: center[center.length - 1],
          range: center
        };
      }

      let columnStart;
      let columnEnd;
      let range = [];

      let columnPastWidth = 0;

      for (let i = 0; i < me.grid.columns.length; i++) {
        const column = me.grid.columns[i];

        if (column.hidden) continue;

        if (columnStart === undefined && columnPastWidth <= me.scrollLeft && (columnPastWidth + column.width) > me.scrollLeft) {
          columnStart = i;
        }

        if (columnStart !== undefined) range.push(i);

        if (columnEnd === undefined && columnPastWidth <= me.scrollLeft + gridWidth && columnPastWidth + column.width >= me.scrollLeft + gridWidth) {
          const nextColumn = me.grid.columns[i + 1];
          if (nextColumn) {
            columnEnd = i + 1;
            range.push(i + 1);
          } else {
            columnEnd = i;
          }

          break;
        }

        columnPastWidth += column.width;
      }

      if (columnEnd === undefined) {
        columnEnd = me.grid.columns.length - 1;
      }

      return {
        columnStart,
        columnEnd,
        range
      };
    }
    calcScrollBarWidth() {
      this.scrollBarWidth = this.getScrollbarWidth();
    }
    getScrollbarWidth() {
      const body = document.body;
      const el = div([],{
        width: '100px',
        height: '100px',
        opacity: '0',
        overflow: 'scroll',
        msOverflowStyle: 'scrollbar', // needed for WinJS apps
        position: 'absolute'
      });
      body.appendChild(el);

      let width = el.offsetWidth - el.clientWidth;

      el.parentNode && el.parentNode.removeChild(el);

      if (width === 0) {
        this.isDomInvisibleScrollbar = width === 0;
        width = 16;
      }

      return width;
    }
    initResizeObserver(){
      const me = this;
      const grid = me.grid;

      me.resizeObserver = new ResizeObserver((entries) => {
        if (!Array.isArray(entries) || !entries.length) return;

        if(grid.resizeDownColumnIndex === undefined && grid.checkSize()){
          grid.calcFlexColumns();
          me.updateSize();
          const scrollTop = me.scrollTop;
          me.setVerticalSize();
          if(scrollTop !== me.scrollTop){
            grid.renderVisibleRows();
            grid.removeNotNeededRows();
          }
        }
      });

      me.resizeObserver.observe(me.grid.sideBarHostEl || me.grid.containerEl);
    }
    updateSize(){
      const me = this;
      const grid = me.grid;

      const changedBufferedRows = me.calcVisibleRows();
      me.generateNewRange();
      grid.reCalcColumnsPositions();
      grid.updateWidth();
      grid.updateCellPositions();
      me.generateNewRange();

      changedBufferedRows && grid.renderVisibleRows();
    }
    isColumnVisible(checkColumn){
      const me = this;

      if (!checkColumn) return false;

      const columnIndex = me.grid.columnsIdIndexMap.get(checkColumn.id);
      if(me.grid.isPinnedColumnIndex(columnIndex)) return true;

      for(let i = 0, iL = me.columnsViewRange.length;i<iL;i++){
        const columnIndex = me.columnsViewRange[i];
        const column = me.grid.columns[columnIndex];

        if (column.id === checkColumn.id) return true;
      }

      return false;
    }
  }

  Fancy.Scroller = Scroller;
})();

(() => {
  const { EL } = Fancy;

  class TouchScroller {
    constructor(element, config) {
      const me = this;

      Object.assign(me, config);

      me.element = element;
      me.startY = 0;
      me.startX = 0;

      me.velocityX = 0;
      me.velocityY = 0;
      me.lastMoveTime = 0;

      me.touchStartHandler = me.touchStart.bind(me);
      me.touchMoveHandler = me.touchMove.bind(me);
      me.touchEndHandler = me.touchEnd.bind(me);

      me.init();
    }
    init() {
      const me = this;
      const el = EL(me.element);

      el.on('touchstart', me.touchStartHandler);
      el.on('touchmove', me.touchMoveHandler);
      el.on('touchend', me.touchEndHandler);
    }
    touchStart(e) {
      const me = this;

      delete me.direction;

      me.startY = e.touches[0].pageY;
      me.startX = e.touches[0].pageX;

      me.velocityX = 0;
      me.velocityY = 0;
      me.lastMoveTime = Date.now();

      me.intervalId && clearInterval(me.intervalId);
    }
    touchMove(e) {
      const me = this;
      const currentY = e.touches[0].pageY;
      const currentX = e.touches[0].pageX;
      const now = Date.now();

      const deltaY = currentY - me.startY;
      const deltaX = currentX - me.startX;
      const timeDelta = now - me.lastMoveTime;

      // Calculating the velocity
      me.velocityX = deltaX / timeDelta;
      me.velocityY = deltaY / timeDelta;

      // Updating coordinates for the next event
      me.startY = currentY;
      me.startX = currentX;
      me.lastMoveTime = now;

      if(!me.direction){
        me.direction = Math.abs(deltaY) > Math.abs(deltaX)? 'vertical': 'horizontal';
      }

      if(me.direction === 'vertical'){
        Object.assign(e, {
          deltaX: 0,
          deltaY
        });
      } else {
        Object.assign(e, {
          deltaX,
          deltaY: 0
        });
      }

      me.onTouchScroll(e);
    }
    smoothScroll() {
      const me = this;
      const deceleration = 0.98; // Deceleration factor
      const threshold = 0.2;     // Minimum speed to stop

      //let intervalDuration = 16;

      //me.intervalId = setInterval(() => {
      const step = () => {
        me.velocityX *= deceleration;
        me.velocityY *= deceleration;

        if (me.direction === 'vertical') {
          me.onTouchScroll({
            deltaX: 0,
            deltaY: me.velocityY * 10
          });
        } else {
          me.onTouchScroll({
            deltaX: me.velocityX * 10,
            deltaY: 0
          });
        }

        // Continue scrolling until the speed exceeds the threshold
        if(Math.abs(me.velocityX) <= threshold && Math.abs(me.velocityY) <= threshold); else {
          requestAnimationFrame(() => {
            requestAnimationFrame(step);
          });
        }
        //}, intervalDuration);
      };

      requestAnimationFrame(step);
    }
    touchEnd() {
      // Smooth continuation of the scroll
      this.smoothScroll();
    }
    destroy() {
      const me = this;
      const el = EL(me.element);

      el.un('touchstart', me.touchStartHandler);
      el.un('touchmove', me.touchMoveHandler);
      el.un('touchend', me.touchEndHandler);

      me.intervalId && clearInterval(me.intervalId);
    }
  }

  Fancy.TouchScroller = TouchScroller;
})();

(() => {
  const {
    LOADING,
    LOADING_INSIDE,
    HIDDEN
  } = Fancy.cls;

  const div = Fancy.div;
  const typeOf = Fancy.typeOf;

  class Loading {

    constructor(config) {
      const me = this;

      me.grid = config.grid;

      me.render();
    }
    render() {
      const me = this;
      const grid = me.grid;
      const el = div(LOADING,{});
      const insideEl = div(LOADING_INSIDE);
      let loadingText = '';

      if(typeOf(me.text) === 'string') {
        loadingText = me.text;
      } else if(typeOf(grid.loading) === 'string'){
        loadingText = grid.loading;
      } else if(typeOf(grid.loadingText) === 'string') {
        loadingText = grid.loadingText;
      } else {
        loadingText = grid.lang.loading;
      }

      const spinnerEl = div();
      spinnerEl.innerHTML = [
        '<div>',
          '<svg viewBox="0 0 54 54" style="shape-rendering: geometricprecision;"><g><path d="M10.9,48.6c-1.6-1.3-2-3.6-0.7-5.3c1.3-1.6,3.6-2.1,5.3-0.8c0.8,0.5,1.5,1.1,2.4,1.5c7.5,4.1,16.8,2.7,22.8-3.4c1.5-1.5,3.8-1.5,5.3,0c1.4,1.5,1.4,3.9,0,5.3c-8.4,8.5-21.4,10.6-31.8,4.8C13,50.1,11.9,49.3,10.9,48.6z" fill="#888"></path><path d="M53.6,31.4c-0.3,2.1-2.3,3.5-4.4,3.2c-2.1-0.3-3.4-2.3-3.1-4.4c0.2-1.1,0.2-2.2,0.2-3.3c0-8.7-5.7-16.2-13.7-18.5c-2-0.5-3.2-2.7-2.6-4.7s2.6-3.2,4.7-2.6C46,4.4,53.9,14.9,53.9,27C53.9,28.5,53.8,30,53.6,31.4z" fill="#888"></path><path d="M16.7,1.9c1.9-0.8,4.1,0.2,4.8,2.2s-0.2,4.2-2.1,5c-7.2,2.9-12,10-12,18.1c0,1.6,0.2,3.2,0.6,4.7c0.5,2-0.7,4.1-2.7,4.6c-2,0.5-4-0.7-4.5-2.8C0.3,31.5,0,29.3,0,27.1C0,15.8,6.7,5.9,16.7,1.9z"></path></g></svg>',
        '</div>'
      ].join('');
      insideEl.appendChild(spinnerEl);

      me.spinnerEl = spinnerEl;

      const textEl = div();
      textEl.innerHTML = loadingText;

      me.textEl = textEl;

      insideEl.appendChild(textEl);
      el.appendChild(insideEl);

      me.el = el;
      me.grid.gridEl.appendChild(el);
    }
    hide(){
      const me = this;

      me.el.classList.add(HIDDEN);
    }
    show(text){
      const me = this;

      if(!me.el){
        me.render();
        if(text){
          me.textEl.innerHTML = text;
        }
      } else {
        if(text){
          me.textEl.innerHTML = text;
        }
        me.el.classList.remove(HIDDEN);
      }
    }
  }

  Fancy.Loading = Loading;
})();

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

(() => {
  const  {
    ANIMATE_CELLS_POSITION,
    CELL,
    HEADER_CELL,
    FILTER_BAR_CELL,
    ROW
  } = Fancy.cls;

  /**
   * @mixin GridMixinColumn
   */
  const GridMixinColumn = {
    showColumn(column, animate){
      const me = this;

      if(animate){
        me.animatingColumnsPosition = true;
        me.gridEl.classList.add(ANIMATE_CELLS_POSITION);
      }

      delete column.hidden;

      me.scroller.generateNewRange();
      me.reCalcColumnsPositions();
      me.updateWidth();
      me.updateCellPositions();

      if(animate){
        setTimeout(() => {
          me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
          delete me.animatingColumnsPosition;
        }, 300);
      }
    },
    hideColumn(column, animate){
      const me = this;

      if(!me.isPossibleToHideColumn()){
        console.warn('FG-Grid: Hiding column was prevented because it requires at least 1 visible column');
        return false;
      }

      if(animate && !me.animatingColumnsPosition){
        me.animatingColumnsPosition = true;
        me.gridEl.classList.add(ANIMATE_CELLS_POSITION);
      }

      column.hidden = true;

      const {
        columnsToRemove
      } = me.scroller.generateNewRange();
      me.reCalcColumnsPositions();
      me.updateWidth();
      me.updateCellPositions();

      if(animate && me.animatingColumnsPosition){
        setTimeout(() => {
          me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
          delete me.animatingColumnsPosition;
        }, 300);
      }

      me.activeCell && me.clearActiveCell();

      return {
        columnIndex: columnsToRemove[0]
      };
    },
    isPossibleToHideColumn(){
      const me = this;
      const numOfHiddenColumns = me.columns.reduce((sum, column) => sum + (column.hidden? 1: 0), 0);

      return me.columns.length - numOfHiddenColumns !== 1;
    },
    removeColumn(column){
      const me = this;

      const columnIndex = me.columnsIdIndexMap.get(column.id);

      if(columnIndex === undefined || me.columns[columnIndex] !== column) return;
      if(!column.hidden && me.hideColumn(column, false) === false) return;

      me.columns.splice(columnIndex, 1);
      me.clearColumFromLinks(column);

      if(column === me.$rowGroupColumn){
        delete column.left;
      } else {
        me.columnIdsMap.delete(column.id);
      }

      me.reSetColumnsIdIndexMap();
      me.scroller.generateNewRange(false);
      me.reSetVisibleHeaderColumnsIndex();
      me.reSetVisibleBodyColumnsIndex();
      me.reCalcColumnsPositions();
      me.syncNestedColumnHeaders();
    },
    clearColumFromLinks(column){
      delete column.elFilter;
      delete column.elMenu;
      delete column.elSortAsc;
      delete column.elSortDesc;
      delete column.elSortOrder;
      delete column.filterCellEl;
      delete column.filterField;
      delete column.headerCellEl;
    },
    getColumn(index){
      return this.columns.find(column => column.index === index);
    },
    getColumnById(id){
      let column = this.columnIdsMap.get(id);

      if(!column){
        column = this.columnIdsMap.get(Number(id));
      }

      return column;
    },
    getNextVisibleColumnIndex(index){
      const columns = this.columns;

      for(let i = index + 1;i<columns.length;i++){
        if (columns[i].hidden !== true) return i;
      }
    },
    getPrevVisibleColumnIndex(index){
      const me = this;

      for(let i = index - 1;i>-1;i--){
        const column = me.columns[i];
        if(column.hidden !== true){
          return i;
        }
      }
    },
    getAutoColumnIdSeed(){
      const me = this;

      if(me.columnIdSeed === undefined){
        me.columnIdSeed = 0;
      } else {
        me.columnIdSeed++;
      }

      return me.columnIdSeed;
    },
    generateColumnIds(columns, updateMaps = true){
      const me = this;
      const columnIdsMap = updateMaps === false? new Map() : me.columnIdsMap || new Map();
      const columnIdsSeedMap = updateMaps === false? new Map() : me.columnIdsSeedMap || new Map();

      columns.forEach(column => {
        const index = (column.index || column.title || '').toLocaleLowerCase();

        if(!column.id){
          let seed = columnIdsSeedMap.get(index);

          if(seed === undefined){
            column.id = index || me.getAutoColumnIdSeed();
            seed = 0;
          } else if(index) {
            column.id = `${index}-${seed}`;
          } else {
            column.id = `id-${seed}`;
          }

          seed++;
          columnIdsSeedMap.set(index, seed);
        } else {
          let seed = columnIdsSeedMap.get(index);
          if (seed === undefined) (seed = 0);

          seed++;
          columnIdsSeedMap.set(index, seed);
        }

        columnIdsMap.set(column.id, column);
      });

      if(updateMaps){
        me.columnIdsMap = columnIdsMap;
        me.columnIdsSeedMap = columnIdsSeedMap;
      }

      return {
        columnIdsMap,
        columnIdsSeedMap
      };
    },
    generateColumnId(column){
      const me = this;
      const columnIdsMap = me.columnIdsMap || new Map();
      const columnIdsSeedMap = me.columnIdsSeedMap || new Map();
      const index = (column.index || column.title || '').toLocaleLowerCase();

      if(!column.id){
        let seed = columnIdsSeedMap.get(index);

        if(seed === undefined){
          column.id = index || me.getAutoColumnIdSeed();
          seed = 0;
        } else if(index) {
          column.id = `${index}-${seed}`;
        } else {
          column.id = `id-${seed}`;
        }

        seed++;
        columnIdsSeedMap.set(index, seed);
      } else {
        let seed = columnIdsSeedMap.get(index);

        if (seed === undefined) (seed = 0);

        seed++;
        columnIdsSeedMap.set(index, seed);
      }

      columnIdsMap.set(column.id, column);

      me.columnIdsMap = columnIdsMap;
      me.columnIdsSeedMap = columnIdsSeedMap;
    },
    setColumns(columns){
      const me = this;

      if(me.nestedColumnHeaders || me.getColumnHeaderDepth(columns) > 1){
        throw new Error('FG-Grid: Recreate the grid to change nested column header definitions.');
      }

      columns = Fancy.deepClone(columns);
      columns = me.orderPinnedColumns(columns);

      me.animatingColumnsPosition = true;
      me.gridEl.classList.add(ANIMATE_CELLS_POSITION);

      delete me.columnIdSeed;
      me.columnIdsSeedMap.clear();

      me.$setColumns(columns);
      me.reSetColumnsIdIndexMap();

      me.scroller.generateNewRange(false);
      me.reCalcColumnsPositions();
      me.updateWidth();

      me.terminateNotExistedCells();
      me.reSetVisibleHeaderColumnsIndex();
      me.reSetVisibleBodyColumnsIndex();

      me.renderMissedCells();
      me.updateCellPositions();
      me.filterBar && me.renderVisibleFilterBarCells();

      setTimeout(() => {
        me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
        delete me.animatingColumnsPosition;
      }, 300);
    },
    renderMissedCells(){
      const me = this;
      const columnIndexes = [];

      for(const i of me.getRenderedColumnIndexes()){
        const column = me.columns[i];

        if (column.hidden) continue;

        !column.headerCellEl && columnIndexes.push(i);
      }

      me.addColumnCells(columnIndexes);
    },
    terminateNotExistedCells(){
      const me = this;
      const cells = (me.nestedColumnHeaders ? me.headerInnerContainerEl : me.headerEl).querySelectorAll(`.${HEADER_CELL}`);

      cells.forEach(cell => {
        const columnId = cell.getAttribute('col-id');
        const column = me.getColumnById(columnId);
        const isColumnVisible = me.scroller.isColumnVisible(column);

        if(!column || !isColumnVisible){
          cell.remove();
          column && column.filterCellEl?.remove();

          const filterCellEl = me.filterBarEl?.querySelector?.(`.${FILTER_BAR_CELL}[col-id="${columnId}"]`);
          filterCellEl?.remove();

          const bodyCells = me.bodyEl.querySelectorAll(`.${CELL}[col-id="${columnId}"]`);
          bodyCells.forEach(bodyCell => bodyCell.remove());
        }

        column && !isColumnVisible && me.clearColumFromLinks(column);
      });
    },
    $setColumns(newColumns){
      const me = this;
      const columnsToAdd = new Map();
      const columnsToRemoveIds = new Set();

      const {
        columnIdsMap: newColumnsIdMap,
        columnIdsSeedMap: newColumnsIdsSeedMap
      } = me.generateColumnIds(newColumns, false);

      me.columns.forEach(column => {
        if(newColumnsIdMap.has(column.id)){
          const newColumn = newColumnsIdMap.get(column.id);
          column.pinned = newColumn.pinned ?? null;

          if(typeof newColumn.width === 'number' && newColumn.width !== column.width){
            column.width = newColumn.width;
          }

          if(newColumn.hidden && !column.hidden){
            me.hideColumn(column);
          } else if(column.hidden && !newColumn.hidden){
            me.showColumn(column);
          }

          if(column.filter && !newColumn.filter && column.filter){
            delete column.filter;
            column.filterField?.destroy();
            delete column.filterField;
          } else if(!column.filter && newColumn.filter) {
            column.filter = true;
          }

          for(let p in newColumn){
            switch (p){
              case 'id':
              case 'filter':
              case 'hidden':
              case 'width':
                continue;
            }
            column[p] = newColumn[p];
          }
        } else {
          columnsToRemoveIds.add(column.id);
        }
      });

      const newColumnsOrderMap = new Map();
      newColumns.forEach((newColumn, index) => {
        if(!me.columnIdsMap.has(newColumn.id)){
          me.prepareColumn(newColumn, me.defaults);

          columnsToAdd.set(newColumn.id, newColumn);
        }

        newColumnsOrderMap.set(index, newColumn.id);
      });

      columnsToRemoveIds.forEach(id => {
        const column = me.getColumnById(id);
        const index = (column.index || column.title || '').toLocaleLowerCase();
        me.columnIdsMap.delete(id);
        let seed = me.columnIdsSeedMap.get(index);

        if(typeof seed === 'number'){
          seed--;
          if(seed === 0){
            me.columnIdsSeedMap.delete(index);
          } else {
            me.columnIdsSeedMap.set(index, seed);
          }
        }
      });

      columnsToAdd.forEach((column, key) => {
        me.columnIdsMap.set(key, column);
        me.columnIdsSeedMap.set(key, newColumnsIdsSeedMap.get(key));
      });

      const orderedColumns = [];
      newColumnsOrderMap.forEach((columnId, index) => {
        orderedColumns[index] = me.getColumnById(columnId);
      });

      me.columns = orderedColumns;
    },
    prepareColumn(column, defaults = {}){
      const me = this;
      const store = me.store;

      switch (column.type){
        case 'boolean':
          column.render = Fancy.render.boolean;
          column.onCheckBoxChange = (event, value) => {
            const inputEl= event.target;
            const cell = inputEl.closest(`.${CELL}`);
            const row = cell.closest(`.${ROW}`);
            const itemId = row.getAttribute('row-id');

            me.store.setById(itemId, column.index, value);
          };
          break;
        case 'currency':
          Object.assign(column, {
            format: Fancy.format.currency,
            type: 'number',
            $type: 'currency'
          });
          break;
        case 'order':
          Object.assign(column, {
            sortable: false,
            render: Fancy.render.order,
            width: column.width || 45,
            menu: false,
            draggable: false,
            filter: false,
            editable: false
          });
          me.columnOrder = column;

          if(store?.rowGroups.length || me?.rowGroupBar) console.error('FG-Grid: Order column is not supported for row grouping');
          break;
      }

      if(column.width === undefined) (column.width = me.defaultColumnWidth);
      if(column.minWidth && column.width < column.minWidth) (column.width = column.minWidth);

      if(!column.title) {
        column.title = Fancy.capitalizeFirstLetter(column.index || '');
      }

      Object.keys(defaults).forEach(key => {
        if(column[key] === undefined) (column[key] = defaults[key]);
      });
    },
    reSetColumnsIdIndexMap() {
      const me = this;

      me.columnsIdIndexMap = new Map();
      me.columns.forEach((column, index) => {
        me.columnsIdIndexMap.set(column.id, index);
      });
    }
  };

  Object.assign(Grid.prototype, GridMixinColumn);
})();

(() => {
  const { ANIMATE_CELLS_POSITION } = Fancy.cls;

  /**
   * @mixin GridMixinColumnPinning
   */
  const GridMixinColumnPinning = {
    orderPinnedColumns(columns){
      const left = [];
      const center = [];
      const right = [];

      columns.forEach(column => {
        switch(column.pinned){
          case 'left':
            left.push(column);
            break;
          case 'right':
            right.push(column);
            break;
          default:
            center.push(column);
        }
      });

      return left.concat(center, right);
    },
    isSamePinnedColumnRange(oldRange, newRange){
      if(!oldRange || oldRange.length !== newRange.length) return false;

      for(let i = 0, iL = oldRange.length; i < iL; i++){
        if(oldRange[i] !== newRange[i]) return false;
      }

      return true;
    },
    setPinnedColumnRanges(geometry){
      const me = this;

      if(!me.isSamePinnedColumnRange(me.pinnedLeftColumns, geometry.left)){
        me.pinnedLeftColumns = geometry.left;
      }

      if(!me.isSamePinnedColumnRange(me.pinnedRightColumns, geometry.right)){
        me.pinnedRightColumns = geometry.right;
      }
    },
    getPinnedColumnRange(side){
      return side === 'left' ? this.pinnedLeftColumns : this.pinnedRightColumns;
    },
    isPinnedColumnIndex(columnIndex){
      const me = this;

      return me.pinnedLeftColumns.includes(columnIndex) || me.pinnedRightColumns.includes(columnIndex);
    },
    getRenderedColumnIndexes(){
      const me = this;
      const range = me.scroller.columnsViewRange;

      if(!me.pinnedLeftColumns.length && !me.pinnedRightColumns.length) return range;

      // For operations that explicitly affect ALL rendered columns, not row rendering.
      return me.pinnedLeftColumns.concat(range, me.pinnedRightColumns);
    },
    getPinnedColumnChanges(geometry, oldCenter, newCenter){
      const me = this;
      const oldLeft = me.pinnedLeftColumns;
      const oldRight = me.pinnedRightColumns;
      const newLeft = geometry.left;
      const newRight = geometry.right;
      if(me.isSamePinnedColumnRange(oldLeft, newLeft) &&
        me.isSamePinnedColumnRange(oldRight, newRight)) return;

      const columnsToAdd = [];
      const columnsToRemove = [];

      // A column that moves between regions keeps its existing elements.
      const collect = (oldRange, newRange) => {
        newRange.forEach(columnIndex => {
          if(!oldCenter.has(columnIndex) && !oldLeft.includes(columnIndex) &&
            !oldRight.includes(columnIndex)){
            columnsToAdd.push(columnIndex);
          }
        });

        oldRange.forEach(columnIndex => {
          if(!newCenter.has(columnIndex) && !newLeft.includes(columnIndex) &&
            !newRight.includes(columnIndex)){
            columnsToRemove.push(columnIndex);
          }
        });
      };

      collect(oldLeft, newLeft);
      collect(oldRight, newRight);

      return {
        columnsToAdd,
        columnsToRemove
      };
    },
    insertPinnedRowGroupColumn(){
      const me = this;
      const column = me.$rowGroupColumn;
      const columns = me.columns.slice();
      const columnIndex = columns[0]?.type === 'order' ? 1 : 0;

      delete column.hidden;
      columns.splice(columnIndex, 0, column);
      me.columnIdsMap.set(column.id, column);

      // Inserting a row-group column must not split the contiguous center.
      me.applyPinnedColumnOrder(me.orderPinnedColumns(columns));
    },
    renderPinnedRowCells(rowEl, rowIndex, side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        const cell = me.createCell(rowIndex, columns[i]);
        rowEl.appendChild(cell);
      }
    },
    renderPinnedGroupRowCells(rowEl, rowIndex, item, side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        const cell = me.createCellGroupTypeColumn(rowIndex, item, columns[i]);
        rowEl.appendChild(cell);
      }
    },
    renderPinnedHeaderCells(side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        me.appendHeaderCell(columns[i]);
      }
    },
    renderPinnedFilterBarCells(side){
      const me = this;
      const columns = me.getPinnedColumnRange(side);

      for(let i = 0, iL = columns.length; i < iL; i++){
        me.renderFilterBarCellIfNeeded(columns[i]);
      }
    },
    updatePinnedHeaderPositions(){
      const me = this;

      const update = columns => {
        for(let i = 0, iL = columns.length; i < iL; i++){
          const columnIndex = columns[i];
          const column = me.columns[columnIndex];

          if(!column.headerCellEl) me.appendHeaderCell(columnIndex);

          column.headerCellEl.style.left = column.left + 'px';
          column.headerCellEl.style.width = column.width + 'px';

          if(column.filterCellEl){
            column.filterCellEl.style.left = column.left + 'px';
            column.filterCellEl.style.width = column.width + 'px';
          }
        }
      };

      update(me.pinnedLeftColumns);
      update(me.pinnedRightColumns);
    },
    getPinnedGeometry(viewport = this.bodyEl?.clientWidth || this.width || 0){
      const me = this;
      const left = [];
      const right = [];
      let leftWidth = 0;
      let rightWidth = 0;
      let total = 0;
      let centerCount = 0;
      let region = 0;
      let ordered = true;

      me.columns.forEach((column, index) => {
        if(column.hidden) return;

        total += column.width;

        switch(column.pinned){
          case 'left':
            if(region !== 0) ordered = false;
            left.push(index);
            leftWidth += column.width;
            break;
          case 'right':
            region = 2;
            right.push(index);
            rightWidth += column.width;
            break;
          default:
            if(region === 2) ordered = false;
            region = 1;
            centerCount++;
        }
      });

      const gutter = me.bodyEl && me.scroller?.isVerticalVisible() ? me.scroller.scrollBarWidth : 0;
      const enabled = ordered && centerCount > 0 &&
        leftWidth + rightWidth + gutter + 48 <= viewport && !!(leftWidth || rightWidth);

      return {
        enabled,
        viewport,
        left: enabled ? left : [],
        right: enabled ? right : [],
        leftWidth: enabled ? leftWidth : 0,
        rightWidth: enabled ? rightWidth : 0,
        gutter: enabled ? gutter : 0,
        centerWidth: enabled ? viewport - leftWidth - rightWidth - gutter : viewport,
        total
      };
    },
    updatePinnedLayout(geometry = this.getPinnedGeometry()){
      const me = this;

      if(!me.gridEl) return;
      me.pinnedLeftWidth = geometry.leftWidth;
      me.pinnedRightWidth = geometry.rightWidth;
      me.pinningActive = geometry.enabled;
      me.pinnedScrollGutter = geometry.gutter;
      // As in the original grid, the header spans the body scrollbar track.
      me.pinnedHeaderRight = geometry.viewport - geometry.rightWidth;
      me.updatePinnedDividers(geometry);

      if(!me.$pinStyle && !geometry.enabled) return;
      if(!me.$pinStyle){
        me.$pinStyle = document.createElement('style');
        me.gridEl.appendChild(me.$pinStyle);
      }

      const root = '#' + CSS.escape(me.id);
      let rules = '';
      let offset = 0;
      const hasFreeSpace = geometry.enabled && geometry.total + geometry.gutter < geometry.viewport;

      if(hasFreeSpace){
        rules += root + ' :is(.fg-row,.fg-row-group){width:' + (geometry.total - geometry.rightWidth) + 'px;}';
      }

      if(geometry.enabled){
        rules += root + ' .fg-pin-control-clipped {visibility:hidden !important;}';
      }
      const addRule = (column, x) => {
        const id = CSS.escape(String(column.id));
        const select = root + ' :is(.fg-header-cell,.fg-filter-bar-cell,.fg-cell,.fg-row-group-cell)[col-id="' + id + '"]';
        rules += select + ' {translate: calc(var(--fg-pin-scroll, 0px) + ' + (x - column.left) + 'px) 0; z-index: 200 !important;}';
        rules += select + '.fg-cell-active{z-index: 250 !important;}';
        rules += select + ':is(.fg-header-cell,.fg-filter-bar-cell){background-color: var(--grid-header-bg);}';
        rules += select + ':is(.fg-cell,.fg-row-group-cell):not(.fg-cell-selected):not(.fg-cell-active){background-color: inherit;}';

        if(column.pinned === 'right'){
          rules += select + '.fg-header-cell > .fg-header-cell-resize {left:0;right:auto;}';

          if(hasFreeSpace){
            rules += select + ':is(.fg-cell,.fg-row-group-cell){height:calc(100% + var(--grid-row-border-bottom-width));box-sizing:border-box;border-bottom:var(--grid-row-border-bottom-width) solid var(--grid-row-border-bottom-color);}';
          }
        }
      };

      geometry.left.forEach(index => {
        const column = me.columns[index];
        addRule(column, offset);
        offset += column.width;
      });

      offset = geometry.viewport - geometry.rightWidth;
      geometry.right.forEach(index => {
        const column = me.columns[index];
        addRule(column, offset);
        offset += column.width;
      });

      if(me.$pinStyle.textContent !== rules) me.$pinStyle.textContent = rules;
      me.updatePinnedScroll();
    },
    updatePinnedHeaderControls(){
      const me = this;

      // Hide only partial control icons at the actual pinned region boundaries.
      // The scrollbar track does not clip the header or filter bar.
      const previous = me.$clippedHeaderControls || new Set();
      const clipped = new Set();
      if(me.pinningActive && me.headerEl && me.scroller){
        const origin = me.headerEl.getBoundingClientRect().left;
        const left = me.pinnedLeftWidth;
        const right = me.pinnedHeaderRight;
        const scroll = me.headerEl.scrollLeft;
        for(const index of me.scroller.columnsViewRange){
          const column = me.columns[index];
          if(!column || column.hidden || column.pinned) continue;
          const x = column.left - scroll;
          const end = x + column.width;
          if(x >= left && end <= right) continue;
          if(end <= left || x >= right) continue; // fully covered by pinned columns or outside the header
          const headerControls = [column.elMenu, column.elFilter, column.elSortOrder, column.elSortAsc, column.elSortDesc];
          const filter = column.filterField;
          const filterControls = [filter?.elSign, filter?.elButton];
          for(const el of headerControls.concat(filterControls)){
            if(!el?.isConnected) continue;
            const rect = el.getBoundingClientRect();
            if(rect.width && (rect.left < origin + left - 0.5 || rect.right > origin + right + 0.5)){
              clipped.add(el);
            }
          }
        }
      }

      previous.forEach(el => {
        if(!clipped.has(el)) el.classList.remove('fg-pin-control-clipped');
      });

      clipped.forEach(el => {
        if(!previous.has(el)) el.classList.add('fg-pin-control-clipped');
      });

      me.$clippedHeaderControls = clipped;
    },
    updatePinnedDividers(geometry = this.getPinnedGeometry()){
      const me = this;

      if(!me.gridEl || !me.headerEl || !me.bodyEl) return;
      if(!me.$pinDividers) me.$pinDividers = {};

      const dividers = me.$pinDividers;
      const top = me.headerEl.offsetTop;
      const bottom = me.gridEl.clientHeight;
      for(const side of ['left', 'right']){
        const width = side === 'left' ? geometry.leftWidth : geometry.rightWidth;
        if(!geometry.enabled || !width){
          dividers[side]?.remove();
          delete dividers[side];
          continue;
        }
        let line = dividers[side];
        if(!line){
          line = Fancy.div(['fg-pinned-divider', 'fg-pinned-divider-' + side], {
            position: 'absolute',
            width: '1px',
            pointerEvents: 'none',
            backgroundColor: 'var(--grid-border-color)',
            zIndex: '500'
          });
          line.setAttribute('aria-hidden', 'true');
          me.gridEl.appendChild(line);
          dividers[side] = line;
        }
        const boundary = side === 'left' ? geometry.leftWidth : geometry.viewport - geometry.rightWidth;
        line.style.left = me.headerEl.offsetLeft + boundary - (side === 'left' ? 1 : 0) + 'px';
        line.style.top = top + 'px';
        line.style.height = Math.max(0, bottom - top) + 'px';
      }
    },
    updatePinnedScroll(){
      const me = this;

      if(!me.$pinStyle) return;
      me.gridEl.style.setProperty('--fg-pin-scroll', me.scroller.scrollLeft + 'px');
      // Compensation uses each viewport's REAL offset, including rounding/clamping.
      // Never use a requested scrollbar position while a viewport is still catching up.
      for(const area of [me.headerEl, me.bodyInnerEl, me.filterBarEl]){
        if(area) area.style.setProperty('--fg-pin-scroll', area.scrollLeft + 'px');
      }
      me.updatePinnedHeaderControls();
    },
    pinColumn(id, side = 'left'){
      const me = this;

      if(![null, 'left', 'right'].includes(side)) throw new TypeError('Invalid pin side');
      const column = me.getColumnById(id) || me.getColumn(id);
      if(!column) throw new Error('Unknown column: ' + id);
      if((column.pinned || null) === side) return;
      column.pinned = side;
      me.applyPinnedColumnOrder(me.orderPinnedColumns(me.columns), true);
    },
    unpinColumn(id){
      const me = this;

      me.pinColumn(id, null);
    },
    moveColumnToPinRegion(column, side, target, after = false){
      const me = this;

      if(!column || column.type === 'order') return false;
      const previousSide = column.pinned || null;
      if(previousSide === side) return false;
      const ordered = me.columns.filter(item => item !== column);
      column.pinned = side;
      let index = -1;
      if(target && (target.pinned || null) === side){
        index = ordered.indexOf(target);
        if(index !== -1 && (after || target.type === 'order')) index++;
      }
      if(index === -1){
        if(side === 'left' || (side === null && previousSide === 'left')){
          index = ordered.findIndex(column => column.pinned !== 'left');
        } else {
          index = ordered.findIndex(column => column.pinned === 'right');
        }
        if(index === -1) index = ordered.length;
      }
      ordered.splice(index, 0, column);
      me.applyPinnedColumnOrder(me.orderPinnedColumns(ordered), true);
      return true;
    },
    applyPinnedColumnOrder(columns, crossRegion = false){
      const me = this;

      // Preserve the DOM nodes shared by both virtual windows; their left transition
      // is the same animation FG-Grid uses for regular column dragging.
      const scroller = me.scroller;
      const oldColumns = me.columns;
      const oldRange = me.getRenderedColumnIndexes().slice();
      const oldVisible = oldRange.map(i => oldColumns[i]).filter(Boolean);
      me.destroyHeaderCellMenuList();
      me.clearActiveCell?.();
      me.clearSelectionRange?.();
      me.animatingColumnsPosition = true;
      const oldX = new Map();
      if(crossRegion){
        me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
        oldVisible.forEach(column => {
          if(column.headerCellEl?.isConnected) oldX.set(column, column.headerCellEl.getBoundingClientRect().left);
        });
      } else {
        me.gridEl.classList.add(ANIMATE_CELLS_POSITION);
      }
      // Commit the starting layout once before changing left coordinates.
      void me.gridEl.offsetWidth;

      me.columns = columns;
      me.reSetColumnsIdIndexMap();
      me.reCalcColumnsPositions();
      me.updateWidth();
      const geometry = me.getPinnedGeometry();
      const next = scroller.getColumnsViewRange(geometry);
      const nextRendered = geometry.left.concat(next.range, geometry.right);
      const nextVisible = new Set(nextRendered.map(index => columns[index]));

      // Remove only outgoing virtual columns using their OLD indices, before
      // updating col-index on the shared header, filter and body elements.
      me.columns = oldColumns;
      me.removeColumnCells(oldRange.filter(i => !nextVisible.has(oldColumns[i])));
      me.columns = columns;
      me.setPinnedColumnRanges(geometry);
      scroller.columnsViewRange = next.range;
      scroller.columnViewStart = next.columnStart;
      scroller.columnViewEnd = next.columnEnd;
      me.reSetVisibleHeaderColumnsIndex();

      // Row-group cells carry col-id as well; update by identity, not old range
      // positions (pinned ranges are intentionally discontiguous).
      const indices = new Map();
      columns.forEach((column, index) => {
        indices.set(String(column.id), index);
      });

      me.renderedRowsIdMap.forEach(row => {
        row.querySelectorAll(':is(.fg-cell,.fg-row-group-cell)[col-id]').forEach(cell => {
          const index = indices.get(cell.getAttribute('col-id'));
          if(index !== undefined) cell.setAttribute('col-index', index);
        });
      });
      const oldVisibleSet = new Set(oldVisible);
      me.addColumnCells(nextRendered.filter(index => !columns[index].hidden && !oldVisibleSet.has(columns[index])));
      me.updateCellPositions();
      // Crossing regions changes translate compensation as well as natural left.
      // Animate the visual difference independently of --fg-pin-scroll.
      if(crossRegion){
        const shifts = new Map();
        nextRendered.forEach(i => {
          const column = columns[i];
          if(!oldX.has(column) || !column.headerCellEl?.isConnected) return;
          const dx = oldX.get(column) - column.headerCellEl.getBoundingClientRect().left;
          if(Math.abs(dx) > 0.5) shifts.set(String(column.id), dx);
        });
        if(shifts.size){
          const elements = me.gridEl.querySelectorAll(':is(.fg-header-cell,.fg-filter-bar-cell,.fg-cell,.fg-row-group-cell)[col-id]');
          elements.forEach(el => {
            const dx = shifts.get(el.getAttribute('col-id'));
            if(dx !== undefined && el.animate) el.animate(
              [{transform: 'translateX(' + dx + 'px)', composite: 'add'},
                {transform: 'translateX(0px)', composite: 'add'}],
              {duration: 200, easing: 'ease'}
            );
          });
        }
      }

      clearTimeout(me.$pinAnimationTimer);
      me.$pinAnimationTimer = setTimeout(() => {
        me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
        delete me.animatingColumnsPosition;
        delete me.$pinAnimationTimer;
        me.updatePinnedHeaderControls();
      }, 300);
    }
  };
  Object.assign(Grid.prototype, GridMixinColumnPinning);
})();

(() => {
  const {
    ANIMATE_CELLS_POSITION,
    HIDDEN,
    HEADER_CELL,
    HEADER_CELL_LABEL,
    HEADER_CELL_MENU,
    HEADER_CELL_SELECTION,
    HEADER_CELL_SORTABLE,
    HEADER_CELL_NOT_RESIZABLE,
    HEADER_CELL_TEXT,
    HEADER_FILTER_EL,
    HEADER_CELL_RESIZE,
    HEADER_CELL_COLUMN_GROUP_CHILD,
    HEADER_CELL_SPAN_HEIGHT,
    HEADER_CELL_STICKY,
    HEADER_CELL_ALIGN_CENTER,
    HEADER_CELL_ALIGN_RIGHT,
    BODY,
    COLUMN_RESIZING,
    COLUMN_DRAGGING,
    COLUMNS_MENU,
    COLUMNS_MENU_ITEM,
    COLUMNS_MENU_ITEM_TEXT,
    COLUMNS_MENU_ITEM_GROUP_TEXT,
    FILTER_INDICATOR_CONTAINER,
    SORT_ASC,
    SORT_DESC,
    SORT_ORDER,
    SORT_INDICATOR_CONTAINER,
    INPUT_CHECKBOX,
    ROW_GROUP_BAR_ITEM_ACTIVE
  } = Fancy.cls;

  const { div, span, input } = Fancy;

  /**
   * @mixin GridMixinHeader
   */
  const GridMixinHeader = {
    deltaStartColumnDrag: 10,
    onHeaderMouseDown(event) {
      event.preventDefault();
    },
    onHeaderCellClick(event) {
      const me = this;
      const cellLabel = event.target.closest(`.${HEADER_CELL_LABEL}`);
      const cellMenu = event.target.closest(`.${HEADER_CELL_MENU}`);
      const multi = event.shiftKey;

      if(me.columnDragging){
        return;
      }

      if(cellLabel){
        const cell = cellLabel.closest(`.${HEADER_CELL}`);
        const columnIndex = cell.getAttribute('col-index');
        const column = me.columns[columnIndex];

        if (!column.sortable || !column.type) {
          return;
        }

        switch (column.sort) {
          case 'ASC':
            if (multi) {
              me.multiSort(column, 'DESC');
            } else {
              me.sort(column, 'DESC');
            }
            break;
          case 'DESC':
            me.clearSort(column, multi);
            break;
          case undefined:
            if (multi) {
              me.multiSort(column, 'ASC');
            } else {
              me.sort(column, 'ASC');
            }
            break;
        }
      }

      if (cellMenu) {
        const cell = cellMenu.closest(`.${HEADER_CELL}`);
        const columnIndex = cell.getAttribute('col-index');
        const column = me.columns[columnIndex];

        if (!column.elMenuList) {
          me.destroyHeaderCellMenuList();
          requestAnimationFrame(() => {
            me.showHeaderCellMenuList(event, column, columnIndex);
          });
        } else {
          me.destroyHeaderCellMenuList(column);
        }
      }
    },
    renderVisibleHeaderCells() {
      const me = this;

      me.renderPinnedHeaderCells('left');

      let columnStart = me.scroller.columnViewStart,
        columnEnd = me.scroller.columnViewEnd;

      for (let i = columnStart; i <= columnEnd; i++) {
        const column = me.columns[i];

        if (column.hidden) {
          continue;
        }

        const cell = me.createHeaderCell(i);

        me.headerInnerContainerEl.appendChild(cell);

      }
      me.renderPinnedHeaderCells('right');
      me.syncNestedColumnHeaders();
    },
    appendHeaderCell(columnIndex) {
      const me = this;
      const rowEl = me.headerInnerContainerEl;
      const cell = me.createHeaderCell(columnIndex);

      rowEl.appendChild(cell);

    },
    createHeaderCell(columnIndex) {
      const me = this;
      const column = me.columns[columnIndex];
      const headerRowHeight = me.headerRowHeight;
      const depth = column.$headerPath?.length || 0;
      const cellHeight = (me.columnsLevel - depth) * headerRowHeight;
      const cell = div(HEADER_CELL, {
        width: column.width + 'px',
        left: column.left + 'px',
        height: cellHeight + 'px'
      });
      if(me.nestedColumnHeaders){
        cell.style.top = depth * headerRowHeight + 'px';
      }

      const value = column.title;

      if(column.headerCellEl){
        column.headerCellEl.remove();
        delete column.headerCellEl;
      }

      if(column.sortable){
        if(column.type){
          cell.classList.add(HEADER_CELL_SORTABLE);
        } else {
          console.warn('FG-Grid: Column has property sortable=true, but does not have type');
          console.warn('FG-Grid: Add type for column to enable sorting', column);
        }
      }

      if(column.headerAlign){
        switch (column.headerAlign){
          case 'right':
            cell.classList.add(HEADER_CELL_ALIGN_RIGHT);
            break;
          case 'center':
            cell.classList.add(HEADER_CELL_ALIGN_CENTER);
            break;
        }
      }

      if(column.resizable === false){
        cell.classList.add(HEADER_CELL_NOT_RESIZABLE);
      }

      column.sticky && cell.classList.add(HEADER_CELL_STICKY);
      column.extraCls && cell.classList.add(column.extraCls);

      depth && cell.classList.add(HEADER_CELL_COLUMN_GROUP_CHILD);
      if(!depth && me.columnsLevel > 1) cell.classList.add(HEADER_CELL_SPAN_HEIGHT);

      cell.setAttribute('col-index', columnIndex);
      cell.setAttribute('col-id', column.id);

      const label = div(HEADER_CELL_LABEL);
      const cellText = div(HEADER_CELL_TEXT);
      cellText.innerHTML = value;

      const filterContainer = span(FILTER_INDICATOR_CONTAINER);

      const elFilter = span(HEADER_FILTER_EL);
      if (Object.entries(column.filters || {}).length && column.filters.value !== '') {
        elFilter.classList.remove(HIDDEN);
      } else {
        elFilter.classList.add(HIDDEN);
      }

      elFilter.innerHTML = Fancy.svg.filter;
      filterContainer.appendChild(elFilter);
      column.elFilter = elFilter;

      const sortContainer = span(SORT_INDICATOR_CONTAINER);

      const elSortOrder = span(SORT_ORDER);
      if(!column.sortOrder){
        elSortOrder.classList.add(HIDDEN);
      } else {
        elSortOrder.innerHTML = column.sortOrder;
      }
      sortContainer.appendChild(elSortOrder);
      column.elSortOrder = elSortOrder;

      const elSortAsc = span(SORT_ASC);
      if(column.sort !== 'ASC'){
        elSortAsc.classList.add(HIDDEN);
      }
      elSortAsc.innerHTML = Fancy.svg.sortAsc;
      sortContainer.appendChild(elSortAsc);
      column.elSortAsc = elSortAsc;

      const elSortDesc = span();
      elSortDesc.classList.add(SORT_DESC);
      if(column.sort !== 'DESC'){
        elSortDesc.classList.add(HIDDEN);
      }
      elSortDesc.innerHTML = Fancy.svg.sortDesc;
      sortContainer.appendChild(elSortDesc);
      column.elSortDesc = elSortDesc;

      const cellResize = div(HEADER_CELL_RESIZE);
      cellResize.addEventListener('mousedown', me.onResizeMouseDown.bind(this));

      label.append(cellText, filterContainer, sortContainer);

      const elMenu = div(HEADER_CELL_MENU, Fancy.isTouchDevice || column.menuVisibility !== 'hover' ? {
        opacity: '1'
      } : {
        display: 'none'
      });
      elMenu.innerHTML = Fancy.svg.menu;

      column.elMenu = elMenu;

      if((!Fancy.isTouchDevice && column.menu !== false) && (column.menu !== false && column.menuVisibility === 'hover')) {
        cell.addEventListener('mouseenter', () => {
					if(me.columnResizing) return;

          elMenu.style.opacity = '0';
          elMenu.style.display = '';
          setTimeout(() => {
            elMenu.style.opacity = '1';
          });
        });

        cell.addEventListener('mouseleave', () => {
          elMenu.style.opacity = '0';
          setTimeout(() => {
            elMenu.style.display = 'none';
          }, 200);
        });
      }

      if(column.headerCheckboxSelection && column.checkboxSelection){
        const elSelection = div(HEADER_CELL_SELECTION);

        const checkboxEl = input(INPUT_CHECKBOX);
        checkboxEl.setAttribute('type', 'checkbox');
        checkboxEl.addEventListener('click', me.onHeaderCheckboxSelectionClick.bind(this));

        elSelection.appendChild(checkboxEl);

        column.headerCheckboxSelectionEl = checkboxEl;

        cell.appendChild(elSelection);

        me.updateHeaderCheckboxSelection(column);
      }

      cell.appendChild(label);

      column.menu !== false && cell.appendChild(elMenu);
      column.resizable !== false && cell.appendChild(cellResize);

      cell.addEventListener('mousedown', me.onCellMouseDown.bind(this));

      column.headerCellEl = cell;

      return cell;
    },
    onCellMouseDown(event){
      const me = this;
      const isTargetHeaderCellMenu = event.target.closest(`.${HEADER_CELL_MENU}`);

      if(isTargetHeaderCellMenu){
        return;
      }

      const cell = event.target.classList.contains(HEADER_CELL)? event.target : event.target.closest(`.${HEADER_CELL}`);
      const columnIndex = Number(cell.getAttribute('col-index'));
      const column = me.columns[columnIndex];

      if(column.draggable === false){
        return;
      }

      me.columnDragDownX = event.pageX;
      me.columnDragDownY = event.pageY;
      me.columnDragMouseDownColumn = column;
      me.columnDragMouseDownColumnIndex = columnIndex;

      me.onColumnDragMouseMoveFn = me.onColumnDragMouseMove.bind(this);
      document.addEventListener('mousemove', me.onColumnDragMouseMoveFn);

      document.addEventListener('mouseup', (upEvent) => {
        me.finishColumnDrag(upEvent);
        delete me.columnDragDownX;
        delete me.columnDragDownY;
        delete me.columnDragMouseDownColumn;

        setTimeout(() => {
          me.activeRowGroupBarItemEl?.classList.remove(ROW_GROUP_BAR_ITEM_ACTIVE);

          me.gridEl.classList.remove(COLUMN_DRAGGING);
          me.columnDragging?.dragColumnCellEl.remove();
          delete me.columnDragging;

          if(me.$requiresReSetGroupColumn && me.rowGroupType === 'column'){
            delete me.$requiresReSetGroupColumn;
            if(me.rowGroupBarItemColumns.length === 1){
              if(me.columns.some(column => column.pinned)){
                me.insertPinnedRowGroupColumn();
              } else {
                let indexToAddColumn = 0;
                me.$rowGroupColumn.hidden = true;
                if(me.columns[0].type === 'order'){
                  me.columns.splice(1, 0, me.$rowGroupColumn);
                  indexToAddColumn = 1;
                } else {
                  me.columns.unshift(me.$rowGroupColumn);
                }

                setTimeout(() => {
                  me.scroller.generateNewRange(false);
                  me.reSetColumnsIdIndexMap();
                  me.reSetVisibleHeaderColumnsIndex();

                  //me.scroller.generateNewRange();
                  //me.reCalcColumnsPositions();
                  //me.updateWidth();
                  //me.updateCellPositions();

                  me.showColumn(me.columns[indexToAddColumn]);
                },1);
              }
            }
          }

          if(me.rowGroupBarItemColumns && me.rowGroupBarItemColumns.length !== me.store.rowGroups.length) me.reConfigRowGroups();
        }, 1);

        document.removeEventListener('mousemove', me.onColumnDragMouseMoveFn);
      }, {
        once: true
      });
    },
    onResizeMouseDown(event) {
      const me = this;
      const gridEl = me.gridEl;
      const cell = event.target.closest(`.${HEADER_CELL}`);
      const columnIndex = Number(cell.getAttribute('col-index'));
      const column = me.columns[columnIndex];

      event.preventDefault();
      event.stopPropagation();

      me.isEditing && me.hideActiveEditor();

      const nestedChildren = cell.$nestedGroupChildren;
      if(column.resizable === false && !nestedChildren){
        return;
      }

      if(nestedChildren){
        me.resizeNestedGroup = nestedChildren.map(column => ({ column, width: column.width }));
        nestedChildren.forEach(column => {
          if(column.flex){
            me.flexAmount -= column.flex;
            delete column.flex;
          }
        });
      }

      if(column.flex){
        me.flexAmount -= column.flex;
        delete column.flex;
      }

      me.columnResizing = true;

      me.resizeDownX = event.pageX;
      me.resizeFromLeft = me.pinningActive && column.pinned === 'right';

      if(me.resizeFromLeft){
        const geometry = me.getPinnedGeometry();
        me.resizeMaxDelta = geometry.centerWidth - 48;
      }

      me.resizeDownColumnWidth = column.width;
      me.resizeDownColumnIndex = columnIndex;

      me.onResizeMouseMoveFn = me.onResizeMouseMove.bind(this);

      document.addEventListener('mouseup', me.onResizeMouseUp.bind(this), {
        once: true
      });
      document.body.addEventListener('mousemove', me.onResizeMouseMoveFn);

      gridEl.classList.add(COLUMN_RESIZING);
      gridEl.style.cursor = 'ew-resize';
      gridEl.style.userSelect = 'none';
      gridEl.querySelectorAll(`.${HEADER_CELL}`).forEach(cell => {
        cell.style.cursor = 'ew-resize';
      });
      gridEl.querySelectorAll(`.${BODY}`).forEach(bodyEl => {
        bodyEl.style.cursor = 'ew-resize';
      });
    },
    onResizeMouseUp() {
      const me = this;

      me.columnResizing = false;
      delete me.resizeNestedGroup;
      delete me.resizeDownX;
      delete me.resizeFromLeft;
      delete me.resizeMaxDelta;
      delete me.resizeDownColumnWidth;
      delete me.resizeDownColumnIndex;

      me.gridEl.classList.remove(COLUMN_RESIZING);
      me.gridEl.style.cursor = '';
      me.gridEl.style.userSelect = '';
      document.body.querySelectorAll(`.${HEADER_CELL}`).forEach(cell => {
        cell.style.cursor = '';
      });
      me.gridEl.querySelectorAll(`.${BODY}`).forEach(bodyEl => {
        bodyEl.style.cursor = '';
      });
      document.body.removeEventListener('mousemove', me.onResizeMouseMoveFn);
    },
    onResizeMouseMove(event) {
      const me = this;
      let deltaX = event.pageX - me.resizeDownX;

      if(me.resizeFromLeft){
        deltaX = Math.min(-deltaX, me.resizeMaxDelta);
      }
      const column = me.columns[me.resizeDownColumnIndex];
      const minColumnWidth = column.minWidth || me.minColumnWidth;

      let newWidth = me.resizeDownColumnWidth + deltaX;

      if (newWidth < minColumnWidth) {
        newWidth = minColumnWidth;
      }

      let resizeDownColumnIndex = me.resizeDownColumnIndex;
      if(me.flexAmount){
        let flex = false;

        for(let i = resizeDownColumnIndex; i < me.columns.length; i++){
          const column = me.columns[i];
          if(column.flex && column.hidden !== true){
            flex = true;
            break;
          }
        }

        if(flex){
          me.calcFlexColumns();
        } else {
          resizeDownColumnIndex = undefined;
        }
      }

      if(me.resizeNestedGroup){
        const share = deltaX / me.resizeNestedGroup.length;
        me.resizeNestedGroup.forEach(({column, width}) => {
          column.width = Math.max(column.minWidth || me.minColumnWidth,
            Math.min(column.maxWidth ?? Infinity, width + share));
        });
        if(me.flexAmount) me.calcFlexColumns();
        resizeDownColumnIndex = undefined;
      } else {
        column.width = newWidth;
      }

      requestAnimationFrame(() => {
        me.reCalcColumnsPositions();
        me.updateCellPositions(resizeDownColumnIndex);
        me.updateWidth();
      });
    },
    updateHeaderCells() {
      const me = this;

      for (const i of me.getRenderedColumnIndexes()) {
        const column = me.columns[i];

        if(column.hidden){
          continue;
        }

        if (Object.entries(column.filters || {}).length && column.filters.value !== '') {
          if(Array.isArray(column.filters.value) && column.filters.value.length === 0){
            column.elFilter.classList.add(HIDDEN);
          } else {
            column.elFilter.classList.remove(HIDDEN);
          }
        } else {
          column.elFilter.classList.add(HIDDEN);
        }

        if (column.sortOrder) {
          column.elSortOrder.innerHTML = column.sortOrder;
          column.elSortOrder.classList.remove(HIDDEN);
        } else if (!column.elSortOrder.classList.contains(HIDDEN)) {
          column.elSortOrder.classList.add(HIDDEN);
        }

        if (column.sort === 'ASC') {
          column.elSortAsc.classList.remove(HIDDEN);
        } else if (!column.elSortAsc.classList.contains(HIDDEN)) {
          column.elSortAsc.classList.add(HIDDEN);
        }

        if (column.sort === 'DESC') {
          column.elSortDesc.classList.remove(HIDDEN);
        } else if (!column.elSortDesc.classList.contains(HIDDEN)) {
          column.elSortDesc.classList.add(HIDDEN);
        }
      }
    },
    showHeaderCellMenuList(event, column) {
      const me = this;
      const anchor = column.elMenu;
      if(!anchor?.isConnected) return;
      const el = div([COLUMNS_MENU, 'fg-theme-' + me.theme], {
        position: 'fixed', top: '0px', left: '0px',
        maxWidth: 'calc(100vw - 8px)'
      });

      el.innerHTML = me.columns.map((column, index) => {
        if(column.$isRowGroupColumn){
          return '';
        }

        const path = column.$headerPath || [];
        const groupTitle = path.map(group => group.title).filter(Boolean).join(' / ');

        return [
          `<div col-index="${index}" class="${COLUMNS_MENU_ITEM}">`,
            `<input type="checkbox" ${column.hidden ? '' : 'checked'}>`,
            groupTitle ? `<div class="${COLUMNS_MENU_ITEM_GROUP_TEXT}">${groupTitle}</div>`: '',
            `<div class="${COLUMNS_MENU_ITEM_TEXT}">${column.title}</div>`,
          '</div>'
        ].join('');
      }).join('');

      column.elMenuList = el;
      document.body.appendChild(el);
      me.activeElMenuList = el;
      me.activeMenuColumn = column;
      const rect = anchor.getBoundingClientRect();
      const w = el.offsetWidth, h = el.offsetHeight;
      const left = Math.max(4, Math.min(rect.left, window.innerWidth - w - 4));
      const top = rect.bottom + h <= window.innerHeight - 4 ? rect.bottom : Math.max(4, rect.top - h);
      el.style.left = left + 'px';
      el.style.top = top + 'px';
      requestAnimationFrame(() => { if(el.isConnected) el.style.opacity = '1'; });

      el.addEventListener('click', me.onClickHeaderMenuItem.bind(this));

      me.onDocClickForHeaderCellMenuFn = me.onDocClickForHeaderCellMenu.bind(this, column);
      document.addEventListener('mousedown', me.onDocClickForHeaderCellMenuFn);
    },
    onClickHeaderMenuItem(e) {
      const me = this;
      const menuItem = e.target.closest(`.${COLUMNS_MENU_ITEM}`);

      if (menuItem && !me.animatingColumnsPosition) {
        const inputCheckBox = menuItem.querySelector('input');
        const columnIndex = Number(menuItem.getAttribute('col-index'));
        const column = me.columns[columnIndex];
        const isInputTarget = e.target.tagName.toLowerCase() === 'input';

        if (!me.isPossibleToHideColumn() &&
          ((!isInputTarget && inputCheckBox.checked) || (isInputTarget && !inputCheckBox.checked))
        ) {
          if (isInputTarget) {
            e.preventDefault();
          }

          console.warn('FG-Grid: Hiding column was prevented because it requires at least 1 visible column');

          return;
        }

        me.animatingColumnsPosition = true;
        me.gridEl.classList.add(ANIMATE_CELLS_POSITION);

        if (!isInputTarget) {
          inputCheckBox.checked = !inputCheckBox.checked;
        }

        if (inputCheckBox.checked) {
          me.showColumn(column);
        } else {
          me.hideColumn(column);
        }

        setTimeout(() => {
          me.gridEl.classList.remove(ANIMATE_CELLS_POSITION);
          delete me.animatingColumnsPosition;
        }, 300);
      }
    },
    onDocClickForHeaderCellMenu(column, e) {
      if (!e.target.closest(`.${COLUMNS_MENU}`) && !e.target.closest(`.${HEADER_CELL_MENU}`)) {
        this.destroyHeaderCellMenuList(column);
      }
    },
    destroyHeaderCellMenuList(column) {
      const me = this;
      if(me.onDocClickForHeaderCellMenuFn) document.removeEventListener('mousedown', me.onDocClickForHeaderCellMenuFn);
      const owner = column || me.activeMenuColumn;
      owner?.elMenuList?.remove();
      if(owner) delete owner.elMenuList;
      me.activeElMenuList?.remove();
      delete me.activeElMenuList;
      delete me.activeMenuColumn;
      delete me.onDocClickForHeaderCellMenuFn;
    },
    isColumnIndexInViewRange(columnIndex){
      return this.isPinnedColumnIndex(columnIndex) || this.scroller.columnsViewRange.includes(columnIndex);
    },
    reSetVisibleHeaderColumnsIndex(){
      const me = this;
      const columnsViewRange = me.getRenderedColumnIndexes();

      for(let i = 0, iL = columnsViewRange.length;i<iL;i++){
        const columnIndex = columnsViewRange[i];
        const column = me.columns[columnIndex];
        const headerCellEl = column.headerCellEl;
        const filterCellEl = column.filterCellEl;

        if(column.hidden) continue;

        if(headerCellEl && Number(headerCellEl.getAttribute('col-index')) !== columnIndex){
          headerCellEl.setAttribute('col-index', columnIndex);
        }

        if(filterCellEl && Number(filterCellEl.getAttribute('col-index')) !== columnIndex){
          filterCellEl.setAttribute('col-index', columnIndex);
        }
      }
    },
    prepareGroupHeaderColumns(config){
      const me = this;
      const depth = me.getColumnHeaderDepth(config.columns);

      if(depth > 1){
        me.prepareNestedColumnHeaders(config);
      } else {
        config.columnsLevel = 1;
        config.nestedColumnHeaders = false;
      }
    }
  };

  Object.assign(Grid.prototype, GridMixinHeader);
})();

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

(() => {
  const {
    CELL,
    CELL_VALUE,
    CELL_ORDER,
    CELL_WRAPPER,
    CELL_SELECTION,
    CELL_SELECTED,
    ACTIVE_CELL,
    ACTIVE_CELL_ROW,
    CELL_ALIGN_CENTER,
    CELL_ALIGN_RIGHT,
    ROW,
    ROW_ODD,
    ROW_EVEN,
    ROW_SELECTED,
    ROW_GROUP,
    ROW_GROUP_VALUE_CELL,
    ROW_GROUP_CELL,
    ROW_GROUP_CELL_SELECTION,
    ROW_GROUP_CELL_VALUE,
    ROW_GROUP_CELL_AMOUNT,
    ROW_GROUP_CELL_EXPANDER,
    ROW_GROUP_EXPANDED_CELL,
    ROW_HOVER,
    INPUT_CHECKBOX,
    SVG_ITEM,
    SVG_CHEVRON_RIGHT
  } = Fancy.cls;

  const { div, span, input } = Fancy;

  /**
   * @mixin GridMixinBody
   */
  const GridMixinBody = {
    addColumnCells(columnIndexes = []) {
      const me = this;
      const startRow = me.scroller.getStartRow();
      const endRow = me.scroller.getEndRow();

      columnIndexes.forEach(columnIndex => {
        let i = startRow;

        me.appendHeaderCell(columnIndex);
        me.filterBar && me.appendFilterBarCell(columnIndex);

        for (; i < endRow; i++) me.appendCell(i, columnIndex);
      });
    },
    appendCell(rowIndex, columnIndex) {
      const me = this;
      const item = me.store.getItemByRowIndex(rowIndex);
      const rowEl = me.renderedRowsIdMap.get(item.id);

      if(rowEl?.classList.contains(ROW_GROUP)){
        if(me.rowGroupType === 'column'){
          const cell = me.createCellGroupTypeColumn(rowIndex, item, columnIndex);
          rowEl.appendChild(cell);
        }
        return;
      }

      const cell = me.createCell(rowIndex, columnIndex);

      rowEl?.appendChild(cell);
    },
    createCell(rowIndex, columnIndex, allowActiveCellSet = true) {
      const me = this;
      const store = me.store;
      const item = store.getItemByRowIndex(rowIndex);
      const column = me.columns[columnIndex];
      let value = item[column.index];
      let cellInner;
      const cell = div(CELL,{
        width: column.width + 'px',
        left: column.left + 'px'
      });
      const params = {
        item,
        column,
        rowIndex,
        columnIndex,
        value,
        cell
      };

      if(column.$type === 'currency'){
        column.currency && (params.currency = column.currency);
        column.minDecimal !== undefined && (params.minDecimal = column.minDecimal);
        column.maxDecimal !== undefined && (params.maxDecimal = column.maxDecimal);
      }

      cell.setAttribute('col-index', columnIndex);
      cell.setAttribute('col-id', column.id);

      if(allowActiveCellSet && me.activeCell && me.$preventActiveCellRender !== true && item.id === me.activeCellRowId && columnIndex === me.activeCellColumnIndex){
        cell.classList.add(ACTIVE_CELL);
        me.activeCellEl = cell;
      }

      if(column.align){
        switch (column.align){
          case 'right':
            cell.classList.add(CELL_ALIGN_RIGHT);
            break;
          case 'center':
            cell.classList.add(CELL_ALIGN_CENTER);
            break;
        }
      }

      if(column.cellStyle) {
        let cellExtraStyles;
        switch(typeof column.cellStyle){
          case 'function':
            cellExtraStyles = column.cellStyle(params) || {};
            break;
          case 'object':
            cellExtraStyles = column.cellStyle;
            break;
        }

        for (const p in cellExtraStyles) {
          cell.style[p] = cellExtraStyles[p];
        }
      }

      if(column.cellCls){
        if(typeof column.cellCls === 'string'){
          cell.classList.add(column.cellCls);
        } else if(Array.isArray(column.cellCls)){
          cell.classList.add(...column.cellCls);
        } else if(typeof column.cellCls === 'function'){
          let cls = column.cellCls(params);
          if(typeof cls === 'string') (cls = [cls]);

          cls && cell.classList.add(...cls);
        }
      }

      if(column.cellClsRules){
        for(const cls in column.cellClsRules){
          const fn = column.cellClsRules[cls];

          fn(params) && cell.classList.add(cls);
        }
      }

      if(column.format) (value = column.format(params));
      cellInner = column.render? cellInner = column.render(params, me): value;

      if(column.$isRowGroupColumn || column.rowGroupIndent) cell.classList.add(ROW_GROUP_VALUE_CELL);

      if(column.checkboxSelection){
        const wrapperEl = div(CELL_WRAPPER);

        if(column.rowGroupIndent){
          wrapperEl.style.setProperty('--grid-group-level', `${store.rowGroups.length + 1}`);
        }

        const checkBoxEl = me.generateRowGroupCheckBoxEl(item);
        checkBoxEl.addEventListener('click', this.onRowCellSelectionClick.bind(this));
        wrapperEl.appendChild(checkBoxEl);

        const valueEl = me.generateSimpleValueEl(cellInner);
        wrapperEl.appendChild(valueEl);

        cell.appendChild(wrapperEl);
        cell.classList.add(CELL_SELECTION);
      } else if(column.$isRowGroupColumn){
        const wrapperEl = div(CELL_WRAPPER);

        if(column.rowGroupIndent){
          wrapperEl.style.setProperty('--grid-group-level', `${store.rowGroups.length}`);
        }

        const valueEl = span(CELL_VALUE);

        if(cellInner === '') (cellInner = '&nbsp;');
        valueEl.innerHTML = cellInner ?? '&nbsp;';

        wrapperEl.appendChild(valueEl);

        cell.appendChild(wrapperEl);
      } else if (cellInner !== undefined) {
        if(cellInner === '') (cellInner = '&nbsp;');

        cell.innerHTML = cellInner ?? '&nbsp;';
      }

      if(me.activeCell){
        cell.addEventListener('mousedown', me.onBodyCellMouseDown.bind(this));
        if(me.selectingCells){
          cell.addEventListener('mouseenter', me.onBodyCellMouseEnter.bind(this));

          if(me.selectionCellsRange && cell){
            requestAnimationFrame(() => {
              me.isCellInSelectedRange(cell) && cell.classList.add(CELL_SELECTED);
            });
          }
        }
      }

      column.editable && cell.addEventListener('dblclick', me.onBodyCellDBLClickToEdit.bind(this));
      cell.addEventListener('click', me.onBodyCellClick.bind(this));
      cell.addEventListener('dblclick', me.onBodyCellDBLClick.bind(this));

      return cell;
    },
    createCellGroupTypeColumn(rowIndex, item, columnIndex) {
      const me = this;
      const column = me.columns[columnIndex];

      if(column.$isRowGroupColumn){
        const cell = me.generateGroupCell(rowIndex, item, column);

        cell.setAttribute('col-index', columnIndex);
        cell.setAttribute('col-id', column.id);
        cell.style.left = column.left + 'px';
        cell.style.width = column.width + 'px';

        return cell;
      } else {
        const column = me.columns[columnIndex];
        let value = item.$agValues[column.index] || '';
        const cell = div(CELL,{
          width: column.width + 'px',
          left: column.left + 'px'
        });
        let cellInner;

        if(column.align){
          switch (column.align){
            case 'right':
              cell.classList.add(CELL_ALIGN_RIGHT);
              break;
            case 'center':
              cell.classList.add(CELL_ALIGN_CENTER);
              break;
          }
        }

        if(column.format){
          value = column.format({
            item,
            column,
            rowIndex: rowIndex,
            columnIndex: columnIndex,
            value,
            cell
          });
        }

        if(column.render){
          cellInner = column.render({
            item,
            column,
            rowIndex: rowIndex,
            columnIndex: columnIndex,
            value,
            cell
          }, me);
        } else {
          cellInner = value;
        }

        cell.setAttribute('col-index', columnIndex);
        cell.setAttribute('col-id', column.id);

        if(cellInner !== undefined) (cell.innerHTML = cellInner);

        return cell;
      }
    },
    createCellGroupTypeRow(rowIndex, item) {
      const cell = this.generateGroupCell(rowIndex, item);

      cell.style.left = '0px';

      return cell;
    },
    generateSimpleValueEl(cellInner){
      const valueEl = span(CELL_VALUE);

      if(cellInner === '') (cellInner = '&nbsp;');
      valueEl.innerHTML = cellInner ?? '&nbsp;';

      return valueEl;
    },
    generateGroupCell(rowIndex, item, column = {}){
      const me = this;
      const cell = div(ROW_GROUP_CELL);

      item.expanded && cell.classList.add(ROW_GROUP_EXPANDED_CELL);

      const expanderEl = me.generateRowGroupExpanderEl(item);
      cell.appendChild(expanderEl);

      if(me.checkboxSelection || column.checkboxSelection){
        const selectionEl = me.generateRowGroupSelectionEl(item);
        cell.appendChild(selectionEl);
        cell.classList.add(CELL_SELECTION);
      }

      const valueEl = me.generateValueEl(item, rowIndex);
      cell.appendChild(valueEl);

      const amountEl = me.generateAmountEl(item);
      cell.appendChild(amountEl);

      return cell;
    },
    generateAmountEl(item){
      const amountEl = span(ROW_GROUP_CELL_AMOUNT);
      amountEl.innerHTML = ` (${item.amount})`;

      return amountEl;
    },
    generateValueEl(item, rowIndex){
      const displayGroupValue = item.$rowDisplayGroupValue;
      const valueEl = span(ROW_GROUP_CELL_VALUE);

      if(this.groupValueRender){
        const displayValue = this.groupValueRender({
          el: valueEl,
          value: displayGroupValue,
          item,
          rowIndex
        });

        if(displayValue) (valueEl.innerHTML = displayValue);
      } else {
        valueEl.innerHTML = displayGroupValue;
      }

      return valueEl;
    },
    generateRowGroupExpanderEl(item){
      const svgChevronRight = Fancy.svg.chevronRight;
      const expanderEl = span([ROW_GROUP_CELL_EXPANDER, SVG_ITEM, SVG_CHEVRON_RIGHT]);

      expanderEl.style.setProperty('--grid-group-level', item.$groupLevel);
      expanderEl.innerHTML = svgChevronRight;
      expanderEl.addEventListener('click', this.onRowGroupExpanderClick.bind(this));

      return expanderEl;
    },
    generateRowGroupCheckBoxEl(item){
      const selected = item.$selected || false;
      const checkboxEl = input(INPUT_CHECKBOX);
      checkboxEl.setAttribute('type', 'checkbox');
      checkboxEl.checked = selected;

      if(item.selectedStatus === 'partly') (checkboxEl.indeterminate = true);

      return checkboxEl;
    },
    generateRowGroupSelectionEl(item){
      const selectionEl = span(ROW_GROUP_CELL_SELECTION);
      const checkBoxEl = this.generateRowGroupCheckBoxEl(item);
      checkBoxEl.addEventListener('click', this.onRowGroupCellSelectionClick.bind(this));

      selectionEl.appendChild(checkBoxEl);

      return selectionEl;
    },
    removeColumnCells(columnIndexes = []) {
      const me = this;

      columnIndexes.forEach((columnIndex) => {
        const column = me.columns[columnIndex];
        const headerCell = me.headerInnerContainerEl.querySelector(`[col-index="${columnIndex}"]`);

        if(!headerCell) return;

        headerCell.remove?.();
        delete column.headerCellEl;

        if (me.filterBar) {
          const filterCell = me.filterBarEl.querySelector(`[col-index="${columnIndex}"]`);

          if(column.filterField){
            column.filterField.destroy();
            delete column.filterField;
          }

          filterCell?.remove();
          delete column.filterCellEl;
        }

        me.renderedRowsIdMap.forEach(rowEl => {
          if (rowEl.classList.contains(ROW_GROUP) && me.rowGroupType !== 'column') return;

          const cell = rowEl.querySelector(`[col-index="${columnIndex}"]`);

          cell?.remove();
        });
      });
    },
    renderRow(index, item, style = {}) {
      const me = this;

      if (!item) {
        console.warn(`FG-Grid: row ${index} does not exist`);
        return;
      }

      const rowEl = div(ROW,{
        transform: `translateY(${me.scroller.rowPosition(index * me.rowHeight)}px)`,
        ...style
      });
      const params = {
        rowIndex: index,
        item
      };

      if(me.rowHeight !== 28){
        rowEl.style.height = `${me.rowHeight}px`;
      }

      if(me.activeCellRowId && me.activeCellRowId === item.id){
        rowEl.classList.add(ACTIVE_CELL_ROW);
      }

      rowEl.classList.add(index % 2 === 1 ? ROW_ODD : ROW_EVEN);

      if(me.activeCell && me.$preventActiveCellRender !== true && item.id === me.activeCellRowId){
        rowEl.classList.add(ACTIVE_CELL_ROW);
        me.activeCellRowEl = rowEl;
      }

      me.applyExtraRowStyles(rowEl, params);

      item.$selected && rowEl.classList.add(ROW_SELECTED);

      rowEl.setAttribute('row-id', item.id);
      rowEl.setAttribute('row-index', index);

      rowEl.addEventListener('mouseenter', this.onRowMouseEnter.bind(this));

      me.renderPinnedRowCells(rowEl, index, 'left');

      let columnStart = me.scroller.columnViewStart,
        columnEnd = me.scroller.columnViewEnd;

      for (let i = columnStart; i <= columnEnd; i++) {
        const column = me.columns[i];

        if(column.hidden) continue;

        const cell = me.createCell(index, i);
        rowEl.appendChild(cell);
      }

      me.renderPinnedRowCells(rowEl, index, 'right');

      me.bodyInnerContainerEl.appendChild(rowEl);
      me.renderedRowsIdMap.set(item.id, rowEl);

      return rowEl;
    },
    applyExtraRowStyles(rowEl, params){
      const me = this;

      if(me.rowStyle){
        if(typeof me.rowStyle === 'function'){
          const rowStyles = me.rowStyle(params) || {};

          for(const p in rowStyles){
            rowEl.style[p] = rowStyles[p];
          }
        }
      }

      if(me.rowCls){
        if(typeof me.rowCls === 'function'){
          let cls = me.rowCls(params) || [];

          if(typeof cls === 'string') (cls = [cls]);

          rowEl.classList.add(...cls);
        }
      }

      if(me.rowClsRules){
        if(typeof me.rowClsRules === 'object'){
          for(const cls in me.rowClsRules){
            const fn = me.rowClsRules[cls];

            fn(params) && rowEl.classList.add(cls);
          }
        }
      }
    },
    renderRowGroup(index, item, style = {}) {
      const me = this;
      const rowGroupType = me.rowGroupType;

      if (!item) {
        console.warn(`FG-Grid: row ${index} does not exist`);
        return;
      }

      const rowEl = div(ROW_GROUP, style);

      if(me.rowHeight !== 28){
        rowEl.style.height = `${me.rowHeight}px`;
      }

      rowEl.classList.add(index % 2 === 1 ? ROW_ODD : ROW_EVEN);
      item.$selected && rowEl.classList.add(ROW_SELECTED);

      rowEl.style.transform = `translateY(${me.scroller.rowPosition(index * me.rowHeight)}px)`;
      rowEl.setAttribute('row-id', item.id);
      rowEl.setAttribute('row-index', index);
      rowEl.setAttribute('row-group', item.$rowGroupValue.replaceAll('-', '$').split('/').join('-'));

      rowEl.addEventListener('mouseenter', this.onRowMouseEnter.bind(this));

      if (rowGroupType === 'column') {
        me.renderPinnedGroupRowCells(rowEl, index, item, 'left');

        let columnStart = me.scroller.columnViewStart,
          columnEnd = me.scroller.columnViewEnd;

        for (let i = columnStart; i <= columnEnd; i++) {
          const column = me.columns[i];

          if (!column.hidden) {
            const cell = me.createCellGroupTypeColumn(index, item, i);
            rowEl.appendChild(cell);
          }
        }

        me.renderPinnedGroupRowCells(rowEl, index, item, 'right');
      } else if (rowGroupType === 'row') {
        const cell = me.createCellGroupTypeRow(index, item);
        rowEl.appendChild(cell);
      }

      me.bodyInnerContainerEl.appendChild(rowEl);
      me.renderedRowsIdMap.set(item.id, rowEl);

      return rowEl;
    },
    renderRowOnPrevPosition(item, smoothPositionAnimate) {
      const me = this;

      if (!item) {
        console.warn(`FG-Grid: row ${item.index} does not exist`);
        return;
      }

      const rowEl = div(ROW);
      if (item.$isGroupRow) return me.renderRowGroup(item.rowIndex,item);
      const prevIndex = (me.store.getPrevRowIndexById(item.id) ?? item.rowIndex);
      const index = item.rowIndex;

      let positionY;

      if (smoothPositionAnimate) {
        positionY = me.getSmoothPositionY(item, true);
      } else {
        positionY = me.scroller.rowPosition(prevIndex * me.rowHeight);
      }

      item.$selected && rowEl.classList.add(ROW_SELECTED);

      const params = {
        rowIndex: index,
        item
      };

      rowEl.classList.add(index % 2 === 1 ? ROW_ODD : ROW_EVEN);
      me.applyExtraRowStyles(rowEl, params);

      rowEl.style.transform = `translateY(${positionY}px)`;
      rowEl.setAttribute('row-id', item.id);
      rowEl.setAttribute('row-index', index);
      rowEl.addEventListener('mouseenter', this.onRowMouseEnter.bind(this));

      me.renderPinnedRowCells(rowEl, index, 'left');

      let columnStart = me.scroller.columnViewStart,
        columnEnd = me.scroller.columnViewEnd;

      for (let i = columnStart; i <= columnEnd; i++) {
        const column = me.columns[i];

        if (column.hidden) continue;

        const cell = me.createCell(index, i);

        rowEl.appendChild(cell);
      }

      me.renderPinnedRowCells(rowEl, index, 'right');

      me.bodyInnerContainerEl.appendChild(rowEl);
      me.renderedRowsIdMap.set(item.id, rowEl);
    },
    updateCellPositions(columnIndex) {
      const me = this;

      // Update Header Cells
      let columnStart = me.scroller.columnViewStart,
        columnEnd = me.scroller.columnViewEnd;

      for (let i = columnStart; i <= columnEnd; i++) {
        const column = me.columns[i];

        if (column.hidden) continue;

        !column.headerCellEl && me.appendHeaderCell(i);

        column.headerCellEl.style.left = column.left + 'px';
        column.headerCellEl.style.width = column.width + 'px';

        if (column.filterCellEl) {
          column.filterCellEl.style.left = column.left + 'px';
          column.filterCellEl.style.width = column.width + 'px';
        }
      }

      me.updatePinnedHeaderPositions();
      me.syncNestedColumnHeaders();

      // Update Body Cells
      me.renderedRowsIdMap.forEach(rowEl => {
        const cells = rowEl.querySelectorAll(`.${CELL}`);
        cells.forEach(cell => {

          const columnIndex = cell.getAttribute('col-index');
          const column = me.columns[columnIndex];
          cell.style.left = column.left + 'px';

          cell.style.width = column.width + 'px';
        });

        if(me.rowGroupType === 'column'){
          const groupCells = rowEl.querySelectorAll(`.${ROW_GROUP_CELL}`);

          groupCells.forEach(cell => {
            const columnIndex = cell.getAttribute('col-index');
            const column = me.columns[columnIndex];

            cell.style.left = column.left + 'px';
            cell.style.width = column.width + 'px';
          });
        }
      });
      me.updatePinnedHeaderControls();
    },
    renderVisibleRows() {
      const me = this;
      const startRow = me.scroller.getStartRow();
      const endRow = me.scroller.getEndRow();

      me.actualRowsIdSet = new Set();

      let i = startRow;

      for (; i < endRow; i++) {
        const item = me.store.getItemByRowIndex(i);

        if (!item) {
          console.warn(`FG-Grid: Item with index equals to ${i} does not exist`);
          continue;
        }

        if (!me.renderedRowsIdMap.has(item.id)) {
          if (item.$isGroupRow) {
            me.renderRowGroup(i, item);
          } else {
            me.renderRow(i, item);
          }
        }

        me.actualRowsIdSet.add(item.id);
      }
    },
    terminateVisibleRows(){
      this.renderedRowsIdMap.forEach((row, key) => this.removeDomRowById(key));
    },
    // For smooth filtering
    fakeHideRow(item) {
      const me = this;
      const rowEl = me.renderedRowsIdMap.get(item.id);

      if (!rowEl) {
        console.warn(`FG-Grid: Row el for row index ${item.rowIndex} does not exist`);
        return;
      }

      rowEl.style.opacity = '0';
    },
    // For smooth animating
    fakeRowPosition(item) {
      const me = this;
      const rowEl = me.renderedRowsIdMap.get(item.id);

      if (!rowEl) {
        console.warn(`FG-Grid: Row el for row index ${item.rowIndex} does not exist`);
        return;
      }

      const positionY = me.getSmoothPositionY(item);

      rowEl.style.transform = `translateY(${positionY}px)`;
      rowEl.setAttribute('row-index', item.rowIndex);

      if(me.columnOrder){
        const orderCell = rowEl.querySelector(`.${CELL_ORDER}`);

        if(orderCell){
          orderCell.innerHTML = item.rowIndex + 1;
        }
      }
    },
    getSmoothPositionY(item, prevPosition) {
      const me = this;
      const bufferPosition = me.rowHeight * me.scroller.bufferRows;

      let rowIndex = item.rowIndex;

      if (prevPosition) {
        rowIndex = (me.store.getPrevRowIndexById(item.id) ?? item.rowIndex);
      }

      let positionY = rowIndex * me.rowHeight;

      if (positionY < me.scroller.scrollTop - bufferPosition) {
        positionY = me.scroller.scrollTop - bufferPosition;
      } else if (positionY > me.scroller.scrollTop + me.height + bufferPosition) {
        positionY = me.scroller.scrollTop + me.height + bufferPosition;
      }

      return me.scroller.rowPosition(positionY);
    },
    updateRowPosition(item) {
      const me = this;
      const rowEl = me.renderedRowsIdMap.get(item.id);

      if (!rowEl) {
        console.warn(`FG-Grid: Row el for row index ${item.rowIndex} does not exist`);
        return;
      }

      rowEl.style.transform = `translateY(${me.scroller.rowPosition(item.rowIndex * me.rowHeight)}px)`;
      rowEl.setAttribute('row-index', item.rowIndex);
    },
    removeNotNeededRows() {
      const me = this;

      me.renderedRowsIdMap.forEach((rowEl, id) => {
        !me.actualRowsIdSet.has(id) && me.removeDomRowById(id);
      });
    },
    onRowMouseEnter(event) {
      const me = this;

      if (me.columnResizing) return;

      me.bodyEl.querySelectorAll(`.${ROW_HOVER}`).forEach(el => {
        el.classList.remove(ROW_HOVER);
      });

      event.target.classList.add(ROW_HOVER);

      event.target.addEventListener('mouseleave', me.onRowMouseLeave.bind(this), {
        once: true
      });
    },
    onRowMouseLeave(event) {
      event.target.classList.remove(ROW_HOVER);
    },
    onRowGroupExpanderClick(event) {
      const me = this;

      if (me.grouping) return;

      const cell = event.target.closest(`.${ROW_GROUP_CELL}`);
      const row = cell.closest(`.${ROW_GROUP}`);
      const $rowGroupValue = row.getAttribute('row-group').replaceAll('-', '/').replaceAll('$', '-');

      if (cell.classList.contains(ROW_GROUP_EXPANDED_CELL)) {
        me.collapse($rowGroupValue);
      } else {
        me.expand($rowGroupValue);
      }
    },
    updateRowGroupCellExpandedCls(group){
      const cell = this.bodyEl.querySelector(`div[row-group="${group.replaceAll('-', '$').replaceAll('/', '-')}"] .${ROW_GROUP_CELL}`);
      cell?.classList.toggle(ROW_GROUP_EXPANDED_CELL);
    },
    updateAllRowGroupCellsExtendedCls(){
      const me = this;
      const rows = me.bodyEl.querySelectorAll(`.${ROW_GROUP}`);

      rows.forEach(row => {
        const $rowGroupValue = row.getAttribute('row-group').replaceAll('-', '/').replaceAll('$', '-');
        const cell = row.querySelector(`.${ROW_GROUP_CELL}`);
        const expanded = me.store.expandedGroups[$rowGroupValue];
        if (!cell) return;
        const hasExpandedCls = cell.classList.contains(ROW_GROUP_EXPANDED_CELL);

        if(expanded && !hasExpandedCls){
          cell.classList.add(ROW_GROUP_EXPANDED_CELL);
        }
        else if(!expanded && hasExpandedCls){
          cell.classList.remove(ROW_GROUP_EXPANDED_CELL);
        }
      });
    },
    reSetVisibleBodyColumnsIndex(from, to, oldOrders){
      const me = this;
      const cellsMap = {};
      const cellsGroupMap = {};

      if(from === undefined){
        const columnsViewRange = me.getRenderedColumnIndexes();

        for(let i = 0, iL = columnsViewRange.length;i<iL;i++) {
          const columnIndex = columnsViewRange[i];
          const column = me.columns[columnIndex];

          const cells = me.bodyEl.querySelectorAll(`.${CELL}[col-id="${column.id}"]`);
          cells.forEach(cell => {
            if(Number(cell.getAttribute('col-index')) !== columnIndex){
              cell.setAttribute('col-index', columnIndex);
            }
          });

          if(me.rowGroupType === 'column'){
            const cells = me.bodyEl.querySelectorAll(`.${ROW_GROUP_CELL}[col-id="${column.id}"]`);

            cells.forEach(cell => {
              if(Number(cell.getAttribute('col-index')) !== columnIndex){
                cell.setAttribute('col-index', columnIndex);
              }
            });
          }
        }

        return;
      }

      for(let i = from;i <= to;i++){
        const cells = me.bodyEl.querySelectorAll(`.${CELL}[col-index="${i}"]`);
        cellsMap[i] = cells;

        if(me.rowGroupType === 'column'){
          const cells = me.bodyEl.querySelectorAll(`.${ROW_GROUP_CELL}[col-index="${i}"]`);

          if (cells.length) (cellsGroupMap[i] = cells);
        }
      }

      for(let i = from, j = 0;i <= to;i++, j++){
        const oldIndex = oldOrders[j];
        const newIndex = from + j;

        cellsMap[oldIndex].forEach(cell => cell.setAttribute('col-index', newIndex));
        cellsGroupMap[oldIndex]?.forEach(cell => cell.setAttribute('col-index', newIndex));
      }
    },
    getCell(rowIndex, columnIndex) {
      return this.bodyEl.querySelector(`div.${ROW}[row-index="${rowIndex}"] div.${CELL}[col-index="${columnIndex}"]`);
    },
    updateOrderColumn(){
      const me = this;

      if(me.columnOrder){
        const cells = me.bodyEl.querySelectorAll(`div.${CELL_ORDER}`);

        cells.forEach(cell => {
          const row = cell.closest(`.${ROW}`);
          if (!row) return;
          const itemId = row.getAttribute('row-id');
          const item = me.store.getItemById(itemId);

          if (!item) return;

          cell.innerHTML = item.rowIndex + 1;
        });
      }
    }
  };

  Object.assign(Grid.prototype, GridMixinBody);
})();

(() => {
  /**
   * @mixin GridMixinScroll
   */
  const GridMixinScroll = {
    initScroller() {
      this.scroller = new Fancy.Scroller({
        grid: this
      });
    },
    onMouseWheel(event) {
      const me = this;
      const delta = 'wheelDelta' in event ? event.wheelDelta : event.deltaY;
      let changed = false;

      me.wheelScrolling = true;

      if(Math.abs(event.deltaY) > Math.abs(event.deltaX)){
        // Vertical scroll
        changed = me.scroller.deltaChange(delta);
        me.scroller.syncBodyScroll();
      } else {
        // Horizontal scroll
        changed = me.scroller.horizontalDeltaChange(delta);
      }

      changed && event.preventDefault();

      cancelAnimationFrame(me.animationRenderId);

      me.animationRenderId = requestAnimationFrame(() => {
        me.renderVisibleRows();
      });

      cancelAnimationFrame(me.animationRemoveId);

      me.animationRemoveId = requestAnimationFrame(() => {
        me.removeNotNeededRows();
      });

      me.debouceClearWheelScrollingFn();
    },
    onTouchScroll(event){
      const me = this;
      let changed = false;

      me.wheelScrolling = true;

      if(Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        // Vertical scroll
        changed = me.scroller.deltaChange(event.deltaY);
        me.scroller.syncBodyScroll();
      } else if(event.deltaX) {
        // Horizontal scroll
        changed = me.scroller.horizontalDeltaChange(event.deltaX);
      }

      changed && event.preventDefault?.();

      cancelAnimationFrame(me.animationRenderId);

      me.animationRenderId = requestAnimationFrame(() => {
        me.renderVisibleRows();
      });

      cancelAnimationFrame(me.animationRemoveId);

      me.animationRemoveId = requestAnimationFrame(() => {
        me.removeNotNeededRows();
      });

      me.debouceClearWheelScrollingFn();
    },
    clearWheelScrolling() {
      delete this.wheelScrolling;
    }
  };

  Object.assign(Grid.prototype, GridMixinScroll);
})();

(() => {
  /**
   * @mixin GridMixinLoading
   */
  const GridMixinLoading = {
    initLoading(text) {
      this.loading = new Fancy.Loading({
        grid: this,
        text: text
      });
    },
    showLoading(text){
      const me = this;

      if(!me.loading){
        me.initLoading(text);
      } else {
        me.loading.show(text);
      }
    },
    hideLoading(){
      const me = this;
      if(!me.loading){
        return;
      }

      me.loading.hide();
    }
  };

  Object.assign(Grid.prototype, GridMixinLoading);
})();

(() => {
  /**
   * @mixin GridMixinSort
   */
  const GridMixinSort = {
    getSorters(){
      return this.store.sorters.map(({
        column,
        dir
      }) => ({
        column,
        dir
      }));
    },
    setSorters(sorters){
      const me = this;

      if(me.sorting || !Array.isArray(sorters)) return false;
      const seen = new Set();
      const next = [];
      for(const sorter of sorters){
        if(!sorter) return false;
        const column = typeof sorter.column === 'string' ? me.getColumn(sorter.column) : sorter.column;
        if(!column || !me.columns.includes(column) || seen.has(column.id) || !['ASC', 'DESC'].includes(sorter.dir)) return false;
        seen.add(column.id);
        next.push({
          column,
          dir: sorter.dir
        });
      }
      me.isEditing && me.hideActiveEditor();
      me.sorting = true;
      me.store.setSorters(next);
      const ranks = new Map(next.map((sorter, index) => [sorter.column.id, {
        dir: sorter.dir,
        rank: index + 1
      }]));
      me.columns.forEach(column => {
        const sorter = ranks.get(column.id);
        if(sorter){
          column.sort = sorter.dir;
          if(next.length > 1) column.sortOrder = sorter.rank;
          else delete column.sortOrder;
        } else {
          delete column.sort;
          delete column.sortOrder;
        }
      });
      me.renderVisibleRowsAfterSort();
      me.store.memorizePrevRowIndexesMap();
      me.updateHeaderCells();
      me.activeCell && me.clearActiveCell();
      me.refreshGridTools?.(false);
      return true;
    },
    sort(sortingColumn, dir = 'ASC', multi){
      const me = this;

      if(me.sorting) return;

      if(Fancy.typeOf(sortingColumn) === 'string'){
        sortingColumn = me.getColumn(sortingColumn);
      }

      me.isEditing && me.hideActiveEditor();

      me.sorting = true;

      let sorterOrdersMap = {};

      me.store.sort(sortingColumn, dir, multi);

      if(multi){
        me.store.sorters.forEach((sorter, index) => {
          sorterOrdersMap[sorter.column.id] = index + 1;
        });
      }

      me.columns.forEach(column => {
        if(column.id === sortingColumn.id){
          column.sort = dir;

          if(multi && me.store.sorters.length !== 1){
            column.sortOrder = sorterOrdersMap[column.id];
          } else {
            delete column.sortOrder;
          }
        } else {
          if(!multi) delete column.sort;

          if(sorterOrdersMap[column.id]){
            column.sortOrder = sorterOrdersMap[column.id];
          } else {
            delete column.sortOrder;
          }
        }
      });

      me.renderVisibleRowsAfterSort();
      me.store.memorizePrevRowIndexesMap();
      me.updateHeaderCells();

      me.activeCell && me.clearActiveCell();
    },

    multiSort(column, dir) {
      this.sort(column, dir, true);
    },

    clearSort($column, multi){
      const me = this;

      let i = 0;

      for(; i < me.columns.length; i++){
        const column = me.columns[i];

        if(!$column || !multi){
          delete column.sort;
          delete column.sortOrder;
        } else if(column.id === $column.id){
          delete column.sort;
          delete column.sortOrder;
        }
      }

      me.store.clearSort($column, multi);

      if(multi){
        let sorterOrdersMap = {};

        me.store.sorters.forEach((sorter, index) => {
          sorterOrdersMap[sorter.column.id] = index + 1;
        });

        me.columns.forEach(column => {
          if(sorterOrdersMap[column.id] && me.store.sorters.length > 1){
            column.sortOrder = sorterOrdersMap[column.id];
          } else delete column.sortOrder;
        });
      }

      me.renderVisibleRowsAfterSort();
      me.store.memorizePrevRowIndexesMap();
      me.updateHeaderCells();

      me.activeCell && me.clearActiveCell();
    },

    renderVisibleRowsAfterSort() {
      const me = this;
      const startRow = me.scroller.getStartRow();
      const endRow = me.scroller.getEndRow();

      me.actualRowsIdSet = new Set();

      let i = startRow;

      for (; i < endRow; i++) {
        const item = me.store.getItemByRowIndex(i);

        if (!item) {
          console.warn(`FG-Grid: Item with index equals to ${i} does not exist`);
        } else {
          if (!me.renderedRowsIdMap.has(item.id)) me.renderRowOnPrevPosition(item, true);

          me.actualRowsIdSet.add(item.id);
        }
      }

      const itemsToRemove = [];

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          me.renderedRowsIdMap.forEach((rowEl, id) => {
            const item = me.store.getItemById(id);
            if (!item) { me.removeDomRowById(id); return; }

            !me.actualRowsIdSet.has(item.id) && itemsToRemove.push(item);

            //me.updateRowPosition(item);
            me.fakeRowPosition(item);
          });

          clearTimeout(me.timeOutRemoveRows);

          me.timeOutRemoveRows = setTimeout(() => {
            itemsToRemove.forEach(item => { if (!me.actualRowsIdSet.has(item.id)) me.removeDomRowById(item.id); });
            me.store.releaseRetiredView?.();

            me.sorting = false;
          }, 500);
        });
      });
    }
  };

  Object.assign(Grid.prototype, GridMixinSort);
})();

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

(() => {
  const {
    COLUMN_DRAGGING,
    ROW_GROUPING,
    ROW_GROUP_BAR,
    ROW_GROUP_BAR_EMPTY_TEXT,
    ROW_GROUP_BAR_ITEM_CONTAINER,
    ROW_GROUP_BAR_ITEM,
    ROW_GROUP_BAR_ITEM_TEXT,
    ROW_GROUP_BAR_ITEM_ACTIVE,
    SVG_ITEM,
    SVG_GROUP,
    SVG_DRAG,
    SVG_CHEVRON_RIGHT,
    SVG_REMOVE
  } = Fancy.cls;

  const { div, span } = Fancy;

  /**
   * @mixin GridMixinRowGroupBar
   */
  const GridMixinRowGroupBar = {
    renderRowGroupBar() {
      const me = this;

      const rowGroupBarEl = div(ROW_GROUP_BAR, {
        height: (this.headerRowHeight + 1) + 'px'
      });

      const svgGroup = Fancy.svg.group;
      const groupLogoEl = span([SVG_ITEM, SVG_GROUP]);
      groupLogoEl.innerHTML = svgGroup;

      rowGroupBarEl.appendChild(groupLogoEl);

      const emptyTextEl = span([ROW_GROUP_BAR_EMPTY_TEXT]);
      emptyTextEl.innerHTML = me.lang.groupBarDragEmpty;

      rowGroupBarEl.appendChild(emptyTextEl);

      me.gridEl.appendChild(rowGroupBarEl);

      me.rowGroupBarEmptyTextEl = emptyTextEl;
      me.rowGroupBarEl = rowGroupBarEl;

      me.renderRowGroupBarItems();
    },
    renderRowGroupBarItems(){
      const me = this;

      me.store.rowGroups.forEach(group => {
        me.addGroupInBar(me.getColumn(group), false);
      });
      delete me.activeRowGroupBarItemEl;
    },
    // Syntactic mouseenter because the cursor is over dragging cell
    onRowGroupBarMouseEnter(){
      this.addGroupInBar(this.columnDragging.column);
    },
    addGroupInBar(column, isItemActive = true){
      const me = this;
      const rowGroupBarItemEl = me.generateRowGroupBarItemEl(column);
      isItemActive && rowGroupBarItemEl.classList.add(ROW_GROUP_BAR_ITEM_ACTIVE);

      if(me.columnOrder && me.rowGroupType !== 'column'){
        me.columnOrder.hidden = true;
      }

      me.activeRowGroupBarItemEl = rowGroupBarItemEl;
      me.rowGroupBarItems = me.rowGroupBarItems || [];
      me.rowGroupBarItemColumns = me.rowGroupBarItemColumns || [];

      me.rowGroupBarEl.appendChild(rowGroupBarItemEl);
      me.rowGroupBarItems.push(rowGroupBarItemEl);
      me.rowGroupBarItemColumns.push(column);

      if(me.columnDragging && me.rowGroupType === 'column'){
        if(me.rowGroupBarItemColumns.length <= 1){
          me.$requiresReSetGroupColumn = true;
        }
      }

      me.gridEl.classList.add(ROW_GROUPING);

      me.rowGroupBarEmptyTextEl.style.setProperty('display', 'none');
    },
    generateRowGroupBarItemEl(column){
      const me = this;

      const containerEl = div(ROW_GROUP_BAR_ITEM_CONTAINER);
      containerEl.setAttribute('row-group-order-index', String(me.rowGroupBarItems?.length || 0));

      const groupItemEl = span(ROW_GROUP_BAR_ITEM);

      const dragSvgEl = span([SVG_ITEM, SVG_DRAG]);
      dragSvgEl.innerHTML = Fancy.svg.groupCellDrag;
      groupItemEl.appendChild(dragSvgEl);

      dragSvgEl.addEventListener('mousedown', me.onRowGroupBarItemDragElMouseDown.bind(me));

      const groupItemText = span(ROW_GROUP_BAR_ITEM_TEXT);
      groupItemText.innerHTML = column.title;
      groupItemEl.appendChild(groupItemText);

      const removeSvgEl = span([SVG_ITEM, SVG_REMOVE]);
      removeSvgEl.innerHTML = Fancy.svg.remove;
      removeSvgEl.addEventListener('click', me.onRowGroupBarItemRemoveClick.bind(me));
      groupItemEl.appendChild(removeSvgEl);

      if(me.rowGroupBarItems?.length){
        const svgChevronRight = Fancy.svg.chevronRight;
        const chevronEl = span([SVG_ITEM, SVG_CHEVRON_RIGHT]);

        chevronEl.innerHTML = svgChevronRight;

        me.rowGroupBarSeparator && containerEl.appendChild(chevronEl);
      }

      containerEl.appendChild(groupItemEl);

      return containerEl;
    },
    onRowGroupBarItemDragElMouseDown(event){
      const me = this;

      const groupItemEl = event.target.closest(`.${ROW_GROUP_BAR_ITEM_CONTAINER}`);
      const rowGroupOrderIndex = Number(groupItemEl.getAttribute('row-group-order-index'));
      const column = me.rowGroupBarItemColumns[rowGroupOrderIndex];

      groupItemEl.classList.add(ROW_GROUP_BAR_ITEM_ACTIVE);
      me.activeRowGroupBarItemEl = groupItemEl;
      me.isEditing && me.hideActiveEditor();

      me.columnDragging = {
        column,
        inBar: true,
        dragColumnCellEl: me.createDragColumnCellEl(column),
        rowGroupBarElRect: me.getRowGroupBarElRect(),
        dragItemFromRowGroupBar: true,
        rowGroupBarItemsRect: me.getRowGroupBarItemsRect(),
        originalRowGroupItemOrderIndex: rowGroupOrderIndex
      };

      me.gridEl.classList.add(COLUMN_DRAGGING);
      me.onColumnDragMouseMoveFn = me.onColumnDragMouseMove.bind(this);
      document.body.addEventListener('mousemove', me.onColumnDragMouseMoveFn);
      document.addEventListener('mouseup', () => {
        clearTimeout(me.$columnDragTimer);
        delete me.$columnDragTimer;

        const columnDragging = me.columnDragging;
        const {
          dragItemFromRowGroupBar,
          changedRowGroupItemOrderIndex,
          originalRowGroupItemOrderIndex,
          inBar
        } = me.columnDragging;

        if(dragItemFromRowGroupBar && !inBar && me.sideBarTabs?.includes('groups')){
          const next = me.rowGroupBarItemColumns.filter(column => column !== columnDragging.column).map(column => column.index);
          setTimeout(() => me.setRowGroups(next), 1);
        } else if(dragItemFromRowGroupBar && !inBar){
          me.showColumn(columnDragging.column, true);
          //me.onRowGroupBarMouseLeave(event);
          me.removeGroupInBar(columnDragging.column);
          setTimeout(() => {
            me.reConfigRowGroups();

            if(me.store.rowGroups.length === 0 && me.$rowGroupColumn) me.removeColumn(me.$rowGroupColumn);
          }, 1);
        } else {
          me.activeRowGroupBarItemEl.classList.remove(ROW_GROUP_BAR_ITEM_ACTIVE);

          if(changedRowGroupItemOrderIndex !== undefined && changedRowGroupItemOrderIndex !== originalRowGroupItemOrderIndex){
            setTimeout(() => me.reConfigRowGroups(), 1);
          }
        }

        me.gridEl.classList.remove(COLUMN_DRAGGING);
        columnDragging?.dragColumnCellEl.remove();
        delete me.columnDragMouseDownColumn;
        delete me.columnDragging;
        delete me.activeRowGroupBarItemEl;

        document.body.removeEventListener('mousemove', me.onColumnDragMouseMoveFn);
      }, {
        once: true
      });
    },
    // Syntactic mouse leave because cursor is over dragging cell
    onRowGroupBarMouseLeave(){
      this.removeGroupInBar(this.columnDragging.column);
    },
    removeGroupInBar(column){
      const me = this;

      if(column){
        const columnIndex = me.rowGroupBarItemColumns.findIndex((item) => item.id === column.id);
        const prevGroupItem = me.rowGroupBarItems.splice(columnIndex, 1)[0];

        me.rowGroupBarItemColumns.splice(columnIndex, 1);
        prevGroupItem.remove();
        me.reSetRowGroupOrderIndex();
      } else {
        const prevGroupItem = me.rowGroupBarItems.pop();

        me.rowGroupBarItemColumns.pop();
        prevGroupItem.remove();
      }

      delete me.activeRowGroupBarItemEl;

      if(!me.rowGroupBarItems || me.rowGroupBarItems?.length === 0){
        me.rowGroupBarEmptyTextEl.style.setProperty('display', '');

        me.gridEl.classList.remove(ROW_GROUPING);
      }
    },
    onRowGroupBarItemRemoveClick(event){
      const me = this;

      const groupItemEl = event.target.closest(`.${ROW_GROUP_BAR_ITEM_CONTAINER}`);
      const rowGroupOrderIndex = Number(groupItemEl.getAttribute('row-group-order-index'));
      if(me.sideBarTabs?.includes('groups')){
        const column = me.rowGroupBarItemColumns[rowGroupOrderIndex];
        if(column) me.setRowGroups(me.store.rowGroups.filter(index => index !== column.index));
        return;
      }
      const groupItemToRemove = me.rowGroupBarItems.splice(rowGroupOrderIndex, 1)[0];
      const column = me.rowGroupBarItemColumns.splice(rowGroupOrderIndex, 1)[0];

      if(me.columnOrder && me.rowGroupType !== 'column' && me.rowGroupBarItemColumns.length === 0){
        delete me.columnOrder.hidden;
      }

      me.isEditing && me.hideActiveEditor();

      groupItemToRemove.remove();
      me.showColumn(column, true);

      delete me.activeRowGroupBarItemEl;

      if(!me.rowGroupBarItems || me.rowGroupBarItems?.length === 0){
        me.rowGroupBarEmptyTextEl.style.setProperty('display', '');
        me.gridEl.classList.remove(ROW_GROUPING);
      }

      me.reSetRowGroupOrderIndex();
      me.reConfigRowGroups();

      if(me.store.rowGroups.length === 0 && me.$rowGroupColumn) me.removeColumn(me.$rowGroupColumn);
    },
    reSetRowGroupOrderIndex(){
      this.rowGroupBarItems.forEach((item, index) => {
        if(item.getAttribute('row-group-order-index') !== String(index)){
          item.setAttribute('row-group-order-index', index);
        }
      });
    },
    getRowGroupBarElRect() {
      const barRect = this.rowGroupBarEl.getBoundingClientRect();

      return {
        x: barRect.x,
        y: barRect.y,
        bottomX: barRect.x + barRect.width,
        rightY: barRect.y + barRect.height
      };
    },
    getRowGroupBarItemsRect(){
      const itemsRect = [];

      this.rowGroupBarItems?.forEach(item => {
        const rect = item.getBoundingClientRect();

        itemsRect.push({
          x: rect.x,
          y: rect.y,
          rightX: rect.x + rect.width,
          bottomY: rect.y + rect.height
        });
      });

      return itemsRect;
    },
    changeRowGroupBarItemOrder(from, to){
      const me = this;
      const fromEl = me.rowGroupBarItems[from];
      const toEl = me.rowGroupBarItems[to];
      const fromColumn = me.rowGroupBarItemColumns[from];
      const toColumn = me.rowGroupBarItemColumns[to];

      fromEl.querySelector(`.${ROW_GROUP_BAR_ITEM_TEXT}`).innerHTML = toColumn.title;
      toEl.querySelector(`.${ROW_GROUP_BAR_ITEM_TEXT}`).innerHTML = fromColumn.title;

      fromEl.classList.remove(ROW_GROUP_BAR_ITEM_ACTIVE);
      toEl.classList.add(ROW_GROUP_BAR_ITEM_ACTIVE);

      me.activeRowGroupBarItemEl = toEl;

      me.columnDragging.rowGroupBarItemsRect = me.getRowGroupBarItemsRect();
      me.columnDragging.changedRowGroupItemOrderIndex = to;

      me.rowGroupBarItemColumns[from] = toColumn;
      me.rowGroupBarItemColumns[to] = fromColumn;
    }
  };

  Object.assign(Grid.prototype, GridMixinRowGroupBar);
})();

(() => {
  const {
    CELL,
    CELL_SELECTION,
    CELL_SELECTED,
    ACTIVE_CELL,
    ACTIVE_CELL_ROW,
    ROW,
    ROW_SELECTED,
    ROW_GROUP,
    ROW_GROUP_CELL_SELECTION,
    INPUT_CHECKBOX,
    BODY,
    BODY_VERTICAL_SCROLL,
    BODY_HORIZONTAL_SCROLL,
    FIELD_COMBO_LIST
  } = Fancy.cls;

  /**
   * @mixin GridMixinSelection
   */
  const GridMixinSelection = {
    onRowCellSelectionClick(event) {
      const me = this;
      const inputEl = event.target;
      const cell = inputEl.closest(`.${CELL}`);
      const columnIndex = Number(cell.getAttribute('col-index'));
      const row = cell.closest(`.${ROW}`);
      const itemId = row.getAttribute('row-id');
      const column = me.columns[columnIndex];
      const store = me.store;
      const item = store.getItemById(itemId);
      const selected = !item.$selected;
      const group = item.$rowGroupValue;

      store.selectRowItem(item, selected);
      row.classList[selected? 'add' : 'remove' ](ROW_SELECTED);

      column.headerCheckboxSelection && me.updateHeaderCheckboxSelection(column);
      group && me.updateRowGroupRowsAndCheckBoxes();
    },
    selectRow(cell){
      const me = this;
      const columnIndex = Number(cell.getAttribute('col-index'));
      const row = cell.closest(`.${ROW}`);
      const itemId = row.getAttribute('row-id');
      const column = me.columns[columnIndex];
      const store = me.store;
      const item = store.getItemById(itemId);
      const selected = !item.$selected;
      const group = item.$rowGroupValue;
      const rowCheckBoxes = row.querySelectorAll(`div.${CELL_SELECTION} input.${INPUT_CHECKBOX}`);

      store.selectRowItem(item, selected);
      row.classList[selected?'add':'remove'](ROW_SELECTED);
      rowCheckBoxes.forEach(checkBox => checkBox.checked = selected);

      column.headerCheckboxSelection && me.updateHeaderCheckboxSelection(column);
      group && me.updateRowGroupRowsAndCheckBoxes();
    },

    onRowGroupCellSelectionClick(event){
      const me = this;
      const inputEl = event.target;
      const row = inputEl.closest(`.${ROW_GROUP}`);
      const itemId = row.getAttribute('row-id');
      const store = me.store;
      const item = store.getItemById(itemId);
      const selected = !item.$selected;
      const group = item.$rowGroupValue;

      store.selectGroupRowItems(item, selected);
      row.classList[selected?'add':'remove'](ROW_SELECTED);

      me.updateHeaderCheckboxesSelection();

      if (!store.isColumnar) store.groupsChildren[group].forEach(child => {
        const childRow = me.bodyEl.querySelector(`[row-id="${child.id}"]`);

        if(!childRow) return;

        const childRowCheckBox = childRow.querySelector(`.${INPUT_CHECKBOX}`);
        childRow.classList[selected?'add':'remove'](ROW_SELECTED);
        if(childRowCheckBox){
          childRowCheckBox.checked = selected;
        }
      });

      if(group){
        me.updateRowGroupRowsAndCheckBoxes();
        me.updateRowsAndCheckBoxes();
      }
    },
    updateHeaderCheckboxesSelection(){
      const me = this;

      me.getRenderedColumnIndexes().forEach(columnIndex => {
        const column = me.columns[columnIndex];
        column.headerCheckboxSelection && me.updateHeaderCheckboxSelection(column);
      });
    },
    updateRowGroupRowsAndCheckBoxes(){
      const me = this;
      const store = me.store;

      me.bodyEl.querySelectorAll(`.${ROW_GROUP}`).forEach(row => {
        const group = row.getAttribute('row-group').replaceAll('-', '/').replaceAll('$', '-');
        const checkBoxEl = row.querySelector(`.${ROW_GROUP_CELL_SELECTION} .${INPUT_CHECKBOX}`);
        const groupDetail = store.filters.length? store.groupDetailsForFiltering[group] : store.groupDetails[group];

        if (!groupDetail || !checkBoxEl) return;

        const groupSelectedStatus = groupDetail.selectedStatus;

        switch (groupSelectedStatus){
          case false:
            row.classList.remove(ROW_SELECTED);
            checkBoxEl.indeterminate = false;
            checkBoxEl.checked = false;
            break;
          case 'full':
            row.classList.add(ROW_SELECTED);
            checkBoxEl.checked = true;
            checkBoxEl.indeterminate = false;
            break;
          case 'partly':
            row.classList.remove(ROW_SELECTED);
            checkBoxEl.indeterminate = true;
            break;
        }
      });
    },
    updateRowsAndCheckBoxes(){
      const me = this;
      const store = me.store;

      me.bodyEl.querySelectorAll(`.${ROW}`).forEach(row => {
        const itemId = row.getAttribute('row-id');
        const item = store.getItemById(itemId);
        if(!item) return;

        const selected = item.$selected;
        const checkBoxEl = row.querySelector(`.${CELL_SELECTION} .${INPUT_CHECKBOX}`);
        row.classList[selected?'add':'remove'](ROW_SELECTED);

        if(selected){
          if(checkBoxEl) (checkBoxEl.checked = true);
        } else {
          if(checkBoxEl){
            checkBoxEl.indeterminate = false;
            checkBoxEl.checked = false;
          }
        }
      });
    },
    onBodyCellMouseDown(event) {
      const me = this;
      const cell = event.target.closest(`.${CELL}`);

      me.hideActiveEditor();

      Fancy.gridsMap.forEach(grid => {
        grid.active = false;
      });
      me.active = true;

      if(me.activeCell){
        const setActivateCell = () => {
          if (event.ctrlKey) {
            me.clearActiveCell();
          } else {
            me.setActiveCell(cell);
          }
          requestAnimationFrame(() => {
            document.addEventListener('mousedown', (event) => {
              if (
                (
                  !event.target.closest(`div.${BODY}`)
                  && !(me.activeEditor instanceof Fancy.ComboField)
                ) || event.target.closest(`div.${BODY_VERTICAL_SCROLL}`)
                || event.target.closest(`div.${BODY_HORIZONTAL_SCROLL}`)
              ) {
                me.clearActiveCell(false);
                me.clearSelectionRange();
              }
            }, {
              once: true,
              capture: true
            });
          });
        };

        if(event.target.getAttribute('type') === 'checkbox'){
          event.target.addEventListener('click', () => {
            setActivateCell();
          }, {
            once: true
          });
        }
        else {
          setActivateCell();
        }
      }

      if(me.selectingCells){
        me.isSelectingCells = true;
        document.addEventListener('mouseup', () => {
          delete me.isSelectingCells;
        }, {
          once: true
        });
      }
    },
    onBodyCellMouseEnter(event){
      const me = this;
      const target = event.target;
      const cell = target.closest(`.${CELL}`);

      if(!me.activeCell || me.activeCellColumnIndex === undefined || me.activeCellRowId === undefined || me.isSelectingCells !== true) return;

      const columnIndex = Number(cell.getAttribute('col-index'));
      const row = cell.closest(`.${ROW}`);
      const itemId = row.getAttribute('row-id');

      me.secondActiveCell = cell;
      me.secondActiveCellColumnIndex = columnIndex;
      me.secondActiveCellRowId = itemId;

      me.generateCellsSelectionRange();
      me.selectCellsFromRange();
    },
    setShiftCellUp(){
      const me = this;
      const store = me.store;

      if(!me.activeCell || me.activeCellColumnIndex === undefined || me.activeCellRowId === undefined) return;

      const secondActiveCellRowIndex = store.getRowIndexById(me.secondActiveCellRowId);
      const prevRowIndex = store.getPrevVisibleRowIndex(secondActiveCellRowIndex);

      if(prevRowIndex === undefined) return;

      const itemId = store.getItemByRowIndex(prevRowIndex).id;

      me.secondActiveCell = me.getCell(prevRowIndex, me.secondActiveCellColumnIndex);
      me.secondActiveCellRowId = itemId;

      me.scrollToCell(me.secondActiveCell);

      me.generateCellsSelectionRange();
      me.selectCellsFromRange();
    },
    setShiftCellDown(){
      const me = this;
      const store = me.store;

      if(!me.activeCell || me.activeCellColumnIndex === undefined || me.activeCellRowId === undefined) return;

      const secondActiveCellRowIndex = store.getRowIndexById(me.secondActiveCellRowId);
      const nextRowIndex = store.getNextVisibleRowIndex(secondActiveCellRowIndex);

      if (nextRowIndex === undefined) return;

      const itemId = store.getItemByRowIndex(nextRowIndex).id;

      me.secondActiveCell = me.getCell(nextRowIndex, me.secondActiveCellColumnIndex);
      me.secondActiveCellRowId = itemId;

      me.scrollToCell(me.secondActiveCell);

      me.generateCellsSelectionRange();
      me.selectCellsFromRange();
    },
    setShiftCellLeft(){
      const me = this;
      const store = me.store;

      if(!me.activeCell || me.activeCellColumnIndex === undefined || me.activeCellRowId === undefined) return;

      const columnIndex = me.getPrevVisibleColumnIndex(me.secondActiveCellColumnIndex);
      const rowIndex = store.getRowIndexById(me.secondActiveCellRowId);

      if (columnIndex === undefined) return;

      me.secondActiveCellColumnIndex = columnIndex;
      me.secondActiveCell = me.getCell(rowIndex, columnIndex);

      me.scrollToCell(me.secondActiveCell);

      me.generateCellsSelectionRange();
      me.selectCellsFromRange();
    },
    setShiftCellRight(){
      const me = this;
      const store = me.store;

      if(!me.activeCell || me.activeCellColumnIndex === undefined || me.activeCellRowId === undefined) return;

      const columnIndex = me.getNextVisibleColumnIndex(me.secondActiveCellColumnIndex);
      const rowIndex = store.getRowIndexById(me.secondActiveCellRowId);

      if (columnIndex === undefined) return;

      me.secondActiveCellColumnIndex = columnIndex;
      me.secondActiveCell = me.getCell(rowIndex, columnIndex);

      me.scrollToCell(me.secondActiveCell);

      me.generateCellsSelectionRange();
      me.selectCellsFromRange();
    },
    clearActiveCell(clearRow = true){
      const me = this;

      me.activeCellEl?.classList.remove(ACTIVE_CELL);
      if (clearRow) {
        me.activeCellRowEl?.classList.remove(ACTIVE_CELL_ROW);
        delete me.activeCellRowId;
      }

      delete me.activeCellEl;
      delete me.activeCellRowEl;
      delete me.activeCellColumnIndex;
      delete me.activeCellColumn;
    },
    setActiveCell(cell){
      const me = this;
      const scroller = me.scroller;
      const row = cell.closest(`.${ROW}`);

      const prevRowIndex = Number(me.activeCellRowEl?.getAttribute('row-index'));
      const newRowIndex = Number(row.getAttribute('row-index'));

      const columnIndex = Number(cell.getAttribute('col-index'));
      const itemId = row.getAttribute('row-id');
      const column = me.columns[columnIndex];

      const prevActiveCells = me.bodyEl.querySelectorAll(`.${ACTIVE_CELL}`);

      prevActiveCells.forEach(cell => {
        cell.classList.remove(ACTIVE_CELL);
      });

      me.selectionCellsRange && me.clearSelectionRange();

      me.activeCellEl?.classList.remove(ACTIVE_CELL);
      me.activeCellEl = cell;
      me.activeCellEl.classList.add(ACTIVE_CELL);

      if (me.activeRow) {
        const activeRow = me.bodyEl.querySelector(`.${ACTIVE_CELL_ROW}`);

        activeRow?.classList.remove(ACTIVE_CELL_ROW);
      }

      me.activeCellRowEl?.classList.remove(ACTIVE_CELL_ROW);
      me.activeCellRowEl = row;
      me.activeCellRowEl.classList.add(ACTIVE_CELL_ROW);

      me.activeCellColumnIndex = columnIndex;
      me.activeCellColumn = column;
      me.activeCellRowId = itemId;

      me.secondActiveCell = cell;
      me.secondActiveCellColumnIndex = columnIndex;
      me.secondActiveCellRowId = itemId;

      const rect = me.bodyEl.getBoundingClientRect();
      const rowTop = scroller.scrollScale === 1 ? Fancy.getTranslateY(row) : Number(row.getAttribute('row-index')) * me.rowHeight;
      const rowRect = row.getBoundingClientRect();

      if(rect.height + scroller.scrollTop < rowTop + rowRect.height){
        const delta = newRowIndex - prevRowIndex;
        scroller.deltaChange(-rowRect.height * delta);
      }
      else if(scroller.scrollTop > rowTop){
        const delta = prevRowIndex - newRowIndex;
        scroller.deltaChange(delta * rowRect.height);
      }
      else if(!(me.pinningActive && column.pinned) && rect.width - (me.pinnedRightWidth || 0) - (me.pinnedScrollGutter || 0) + scroller.scrollLeft < column.left + column.width){
        const delta = (column.left + column.width) - (rect.width - (me.pinnedRightWidth || 0) - (me.pinnedScrollGutter || 0) + scroller.scrollLeft);
        scroller.horizontalDeltaChange(-delta - (me.pinningActive ? 0 : scroller.scrollBarWidth) - 2);
      }
      else if(!(me.pinningActive && column.pinned) && scroller.scrollLeft + (me.pinnedLeftWidth || 0) > column.left){
        const delta = scroller.scrollLeft + (me.pinnedLeftWidth || 0) - column.left;
        scroller.horizontalDeltaChange(delta + 2);
      }
    },
    scrollToCell(cell){
      const me = this;
      const scroller = me.scroller;
      const row = cell.closest(`.${ROW}`);
      const rect = me.bodyEl.getBoundingClientRect();
      const rowTop = scroller.scrollScale === 1 ? Fancy.getTranslateY(row) : Number(row.getAttribute('row-index')) * me.rowHeight;
      const rowRect = row.getBoundingClientRect();
      const columnIndex = Number(cell.getAttribute('col-index'));
      const column = me.columns[columnIndex];

      if(rect.height + scroller.scrollTop < rowTop + rowRect.height){
        const delta = me.rowHeight;
        scroller.deltaChange(-delta);
      }
      else if(scroller.scrollTop > rowTop){
        const delta = me.rowHeight;
        scroller.deltaChange(delta);
      }
      else if(!(me.pinningActive && column.pinned) && rect.width - (me.pinnedRightWidth || 0) - (me.pinnedScrollGutter || 0) + scroller.scrollLeft < column.left + column.width){
        const delta = (column.left + column.width) - (rect.width - (me.pinnedRightWidth || 0) - (me.pinnedScrollGutter || 0) + scroller.scrollLeft);
        scroller.horizontalDeltaChange(-delta - (me.pinningActive ? 0 : scroller.scrollBarWidth) - 2);
      }
      else if(!(me.pinningActive && column.pinned) && scroller.scrollLeft + (me.pinnedLeftWidth || 0) > column.left){
        const delta = scroller.scrollLeft + (me.pinnedLeftWidth || 0) - column.left;
        scroller.horizontalDeltaChange(delta + 2);
      }
    },
    hasActiveCell(){
      const me = this;

      return me.activeCellColumn !== undefined && me.activeCellRowId !== undefined && me.activeCellColumnIndex !== undefined;
    },
    scrollToNotVisibleNewActiveCell(newRowIndex, columnIndex){
      const me = this;

      const delta = me.scroller.scrollTop - (newRowIndex - 1) * me.rowHeight;
      me.$preventActiveCellRender = true;
      me.scroller.deltaChange(delta);
      setTimeout(() => {
        const cell = me.getCell(newRowIndex, columnIndex);
        cell && me.setActiveCell(cell);
      },0);
    },
    setActiveCellUp(page = false){
      const me = this;
      const store = me.store;
      const columnIndex = me.activeCellColumnIndex;
      const row = me.activeCellRowEl;
      const rowIndex = Number(row.getAttribute('row-index'));
      const newRowIndex = page ? store.getPrevPageVisibleRowIndex(rowIndex, me.getVisiblePageRows() - 1) : store.getPrevVisibleRowIndex(rowIndex);

      if(newRowIndex === rowIndex || newRowIndex === undefined){
        if(newRowIndex === undefined && me.scroller.scrollTop !== 0){
          me.scroller.deltaChange(rowIndex * me.rowHeight);
        }

        return;
      }

      const cell = me.getCell(newRowIndex, columnIndex);
      if(cell){
        me.setActiveCell(cell);
      }
      else {
        me.scrollToNotVisibleNewActiveCell(newRowIndex, columnIndex);
      }
    },
    setActiveCellDown(page = false){
      const me = this;
      const store = me.store;
      const columnIndex = me.activeCellColumnIndex;
      const row = me.activeCellRowEl;
      const rowIndex = Number(row.getAttribute('row-index'));
      const totalDisplayed = store.getDisplayedDataTotal();
      const newRowIndex = page ? store.getNextPageVisibleRowIndex(rowIndex, me.getVisiblePageRows() - 1) : store.getNextVisibleRowIndex(rowIndex);

      if(newRowIndex === rowIndex || newRowIndex === undefined){
        if(newRowIndex === undefined){
          const delta = totalDisplayed - rowIndex;
          me.scroller.deltaChange(-delta * me.rowHeight);
        }

        return false;
      }

      const cell = me.getCell(newRowIndex, columnIndex);
      if (cell) {
        me.setActiveCell(cell);
      } else {
        me.scrollToNotVisibleNewActiveCell(newRowIndex, columnIndex);
      }

      return cell;
    },
    setActiveCellLeft(){
      const me = this;
      const columnIndex = me.activeCellColumnIndex;
      const newColumnIndex = me.getPrevVisibleColumnIndex(columnIndex);
      const row = me.activeCellRowEl;
      const rowIndex = Number(row.getAttribute('row-index'));

      if(newColumnIndex === columnIndex || newColumnIndex === undefined) return;

      const cell = me.getCell(rowIndex, newColumnIndex);
      if(cell){
        me.setActiveCell(cell);
      } else {
        me.scrollToNotVisibleNewActiveCell(rowIndex, newColumnIndex);
      }

      return cell;
    },
    setActiveCellRight(){
      const me = this;
      const row = me.activeCellRowEl;
      const rowIndex = Number(row.getAttribute('row-index'));
      const columnIndex = me.activeCellColumnIndex;
      const newColumnIndex = me.getNextVisibleColumnIndex(columnIndex);

      if(newColumnIndex === columnIndex || newColumnIndex === undefined) return false;

      const cell = me.getCell(rowIndex, newColumnIndex);
      if(cell){
        me.setActiveCell(cell);
      } else {
        me.scrollToNotVisibleNewActiveCell(rowIndex, newColumnIndex);
      }

      return cell;
    },
    updateHeaderCheckboxSelection(column){
      const me = this;
      if(!column){
        me.getRenderedColumnIndexes().forEach(columnIndex => {
          const column = me.columns[columnIndex];

          column.headerCheckboxSelection && me.updateHeaderCheckboxSelection(column);
        });

        return;
      }

      const store = me.store;
      const checkBoxEl = column.headerCheckboxSelectionEl;
      const selectedAmount = store.getSelectedCount();

      if(selectedAmount){
        if(store.getDataTotal() === selectedAmount){
          checkBoxEl.checked = true;
          checkBoxEl.indeterminate = false;
        }
        else {
          checkBoxEl.indeterminate = true;
        }
      }
      else {
        checkBoxEl.indeterminate = false;
        checkBoxEl.checked = false;
      }
    },
    onHeaderCheckboxSelectionClick(event){
      const me = this;
      const store = me.store;
      const inputEl = event.target;
      const selected = inputEl.checked;

      store.selectAll(selected);
      store.rowGroups.length && me.updateRowGroupRowsAndCheckBoxes();
      me.updateRowsAndCheckBoxes();
    },
    getSelection(){
      return this.store.getSelection();
    },
    generateCellsSelectionRange(){
      const me = this;
      const store = me.store;
      const activeCellRowIndex = store.getRowIndexById(me.activeCellRowId);
      const secondActiveCellRowIndex = store.getRowIndexById(me.secondActiveCellRowId);
      const rows = [];
      const columns = [];

      if(activeCellRowIndex <= secondActiveCellRowIndex){
        rows[0] = activeCellRowIndex;
        rows[1] = secondActiveCellRowIndex;
      } else {
        rows[0] = secondActiveCellRowIndex;
        rows[1] = activeCellRowIndex;
      }

      if(me.activeCellColumnIndex <= me.secondActiveCellColumnIndex){
        columns[0] = me.activeCellColumnIndex;
        columns[1] = me.secondActiveCellColumnIndex;
      } else {
        columns[0] = me.secondActiveCellColumnIndex;
        columns[1] = me.activeCellColumnIndex;
      }

      me.selectionCellsRange = {
        rows,
        columns
      };
    },
    selectCellsFromRange(){
      const me = this;
      const selectedCells = me.bodyEl.querySelectorAll(`div.${CELL_SELECTED}`);

      selectedCells.forEach(cell => {
        if(me.isCellInSelectedRange(cell) === false){
          cell.classList.remove(CELL_SELECTED);
        }
      });

      const { rows, columns } = me.selectionCellsRange;
      const firstRow = Math.max(rows[0], me.scroller.startRow);
      const lastRow = Math.min(rows[1], me.scroller.endRow);

      const columnIndexes = me.getRenderedColumnIndexes().filter(index => index >= columns[0] && index <= columns[1]);

      for(let i = firstRow;i<=lastRow;i++){
        for(const j of columnIndexes){
          const cell = me.bodyEl.querySelector(`div.${ROW}[row-index="${i}"] div.${CELL}[col-index="${j}"]`);

          if (cell && !cell.classList.contains(CELL_SELECTED)) cell.classList.add(CELL_SELECTED);
        }
      }
    },
    isCellInSelectedRange(cell){
      const me = this;
      const columnIndex = Number(cell.getAttribute('col-index'));
      const row = cell.closest(`.${ROW}`);

      if(!row) return false;

      const rowIndex = Number(row.getAttribute('row-index'));
      const {
        rows,
        columns
      } = me.selectionCellsRange;

      return rowIndex >= rows[0] && rowIndex <= rows[1] && columnIndex >= columns[0] && columnIndex <= columns[1];
    },
    clearSelectionRange(){
      const selectedCells = this.bodyEl.querySelectorAll(`div.${CELL_SELECTED}`);

      selectedCells.forEach(cell => cell.classList.remove(CELL_SELECTED));

      delete this.selectionCellsRange;
    },
    copySelectedCells(){
      const me = this;
      const text = me.getTextFromSelectionRange();

      Fancy.copyText(text);
    },
    getTextFromSelectionRange(){
      const me = this;
      const {
        rows,
        columns
      } = me.selectionCellsRange || {
        rows: [],
        columns: []
      };
      const data = [];

      const getCellInner = (options) => {
        const column = options.column;
        const value = options.value;
        let cellInner;

        if(column.getter){
          cellInner = column.getter(options);
        }
        else if(column.render){
          // For cases when column.render uses dom cell
          try {
            cellInner = column.render(options);
          } catch (e) {
            cellInner = value;
          }
        }
        else {
          cellInner = value;
        }

        return cellInner;
      };

      if(rows.length === 0 && me.activeCellEl){
        const row = me.activeCellEl.closest(`.${ROW}`);
        if (!row) return;

        const itemId = row.getAttribute('row-id');
        const item = me.store.getItemById(itemId);
        const columnIndex = Number(me.activeCellEl.getAttribute('col-index'));
        const column = me.columns[columnIndex];
        const rowIndex = row.getAttribute('row-index');
        const value = item[column.index];
        const cellInner = getCellInner({
          item,
          column,
          rowIndex,
          columnIndex,
          value
        });

        return cellInner;
      }

      for(let i = rows[0];i<=rows[1];i++){
        let item = me.store.getItemByRowIndex(i);
        const rowData = [];

        for(let j = columns[0];j<=columns[1];j++){
          const column = me.columns[j];
          const value = item[column.index];
          const cellInner = getCellInner({
            item,
            column,
            rowIndex: i,
            columnIndex: j,
            value
          });

          rowData.push(cellInner);
        }

        data.push(rowData);
      }

      return data.map(row => row.join('\t')).join('\n');
    },
    insertCopiedCells(){
      const me = this;
      const textarea = document.createElement('textarea');
      textarea.style.display = 'none';
      document.body.appendChild(textarea);
      textarea.focus();

      const getRowsOffSet = (rowIndex, offset = 0) => {
        const row = me.bodyEl.querySelector(`div[row-index="${rowIndex + offset}"]`);

        if (!row) return offset;
        if (row.classList.contains(ROW_GROUP)) return getRowsOffSet(rowIndex, offset + 1);

        return offset;
      };

      document.addEventListener('paste', (event) => {
        const text = event.clipboardData.getData('text');
        if(document.body.contains(textarea)){
          document.body.removeChild(textarea);
        }

        const rows = text.split('\n');
        const data = rows.map(row => {
          const rowData = row.split('\t');

          return rowData;
        });

        const activeRowIndex = Number(me.activeCellRowEl.getAttribute('row-index'));
        let rowOffset = 0;

        data.forEach((dataRow, itemRowIndex) => {
          const extraRowsOffset = getRowsOffSet(activeRowIndex + itemRowIndex + rowOffset);
          rowOffset += extraRowsOffset;

          const rowIndex = activeRowIndex + itemRowIndex + rowOffset;
          const item = me.store.getItemByRowIndex(rowIndex);

          if(!item) return;

          const rowEl = me.bodyEl.querySelector(`.${ROW}[row-index="${rowIndex}"]`);

          let columnIndex = me.activeCellColumnIndex - 1;

          dataRow.forEach(value => {
            columnIndex = me.getNextVisibleColumnIndex(columnIndex);

            const column = me.columns[columnIndex];

            if(!column || !column.editable) return;

            me.store.setById(item.id,column.index, value);

            if(!rowEl || !me.isColumnIndexInViewRange(columnIndex)) return;

            let cell = rowEl.querySelector(`[col-index="${columnIndex}"]`);

            cell?.remove();

            cell = me.createCell(rowIndex, columnIndex);
            rowEl.appendChild(cell);
          });
        });
      });
    },
    setBlankForSelectedCells(){
      const me = this;
      const store = me.store;
      const {
        rows,
        columns
      } = me.selectionCellsRange || {
        rows: [],
        columns: []
      };

      const getCellSetterValue = (options) => {
        const column = options.column;
        let value = options.value;

        if(column.setter){
          value = column.setter(options);
        }

        return value;
      };

      if(rows.length === 0 && me.activeCellEl){
        const rowEl = me.activeCellEl.closest(`.${ROW}`);
        if(!rowEl) return;

        const rowIndex = rowEl.getAttribute('row-index');
        const itemId = rowEl.getAttribute('row-id');
        const item = store.getItemById(itemId);
        const columnIndex = Number(me.activeCellEl.getAttribute('col-index'));
        const column = me.columns[columnIndex];

        if(column.editable) {
          const value = getCellSetterValue({
            item,
            column,
            rowIndex,
            columnIndex,
            value: ''
          });

          store.setById(itemId, column.index, value);

          me.activeCellEl.remove();

          const cell = me.createCell(rowIndex, columnIndex);
          rowEl.appendChild(cell);
          me.activeCellEl = cell;
        }

        return;
      }

      for(let i = rows[0];i<=rows[1];i++){
        const rowIndex = i;
        let item = store.getItemByRowIndex(i);
        const rowEl = me.bodyEl.querySelector(`.${ROW}[row-index="${rowIndex}"]`);

        for(let j = columns[0];j<=columns[1];j++){
          const column = me.columns[j];
          if(!column || column.hidden || !column.editable) continue;
          const columnIndex = j;

          const value = getCellSetterValue({
            item,
            column,
            rowIndex: rowIndex,
            columnIndex: columnIndex,
            value: ''
          });

          store.setById(item.id ,column.index, value);

          if(!rowEl || !me.isColumnIndexInViewRange(columnIndex)) continue;

          let cell = rowEl.querySelector(`[col-index="${columnIndex}"]`);

          cell?.remove();

          cell = me.createCell(rowIndex, columnIndex);
          rowEl.appendChild(cell);
        }
      }
    }
  };

  Object.assign(Grid.prototype, GridMixinSelection);
})();

(() => {
  const {
    DOWN,
    UP,
    PAGE_DOWN,
    PAGE_UP,
    LEFT,
    RIGHT,
    ESC,
    SPACE,
    C,
    V,
    ENTER,
    TAB,
    DELETE,
    BACKSPACE
  } = Fancy.key;

  const { ROW } = Fancy.cls;

  /**
   * @mixin GridMixinKeyNavigation
   */
  const GridMixinKeyNavigation = {
    initKeyNavigation(){
      this.keyNavigationHandler = this.onKeyDown.bind(this);
      document.body.addEventListener('keydown', this.keyNavigationHandler);
    },
    onKeyDown(event){
      const me = this;

      switch (event.keyCode){
        case C:
          if (event.ctrlKey || event.metaKey) me.copySelectedCells();
          break;
        case V:
          if(me.activeCell && me.activeCellEl && (event.ctrlKey || event.metaKey)) me.insertCopiedCells();
          break;
        case ESC:
          !me.isEditing && me.destroyHeaderCellMenuList();
          break;
        case SPACE:
          if(me.activeCell && me.activeCellEl && !me.activeEditor){
            event.preventDefault();
            const cell = me.activeCellEl;
            const columnIndex = Number(cell.getAttribute('col-index'));
            const column = me.columns[columnIndex];
            const row = cell.closest(`.${ROW}`);
            const itemId = row.getAttribute('row-id');
            const item = me.store.getItemById(itemId);
            const value = item[column.index];

            if(column.type === 'boolean' && column.editable){
              me.store.setById(itemId, column.index, !value);
              me.activeCellEl.querySelector('input').checked = !value;
            } else if(me.checkboxSelection){
              me.selectRow(cell);
            }
          }
          break;
        case TAB:
          event.preventDefault();
          me.onKeyTAB(event.shiftKey);
          break;
        case DOWN:
          if(!me.isEditing){
            event.preventDefault();
            me.onKeyDOWN(event.shiftKey);
          }
          break;
        case UP:
          if(!me.isEditing) {
            event.preventDefault();
            me.onKeyUP(event.shiftKey);
          }
          break;
        case PAGE_DOWN:
          if(!me.isEditing) {
            event.preventDefault();
            me.onKeyPageDOWN();
          }
          break;
        case PAGE_UP:
          if(!me.isEditing) {
            event.preventDefault();
            me.onKeyPageUP();
          }
          break;
        case LEFT:
          !me.isEditing && me.onKeyLEFT(event.shiftKey);
          break;
        case RIGHT:
          !me.isEditing && me.onKeyRIGHT(event.shiftKey);
          break;
        case ENTER:
          !me.isEditing && me.onKeyENTER();
          break;
        case BACKSPACE:
        case DELETE:
          !me.isEditing && me.setBlankForSelectedCells();
          break;
        default:
          const code = event.code;

          if ( !me.activeEditor && (
              (code.startsWith('Key') && code.length === 4) || // KeyA - KeyZ
              (code.startsWith('Digit') && code.length === 6)   // Digit0 - Digit9
            )
          ) {
            if(me.startEditByTyping && me.hasActiveCell()){
              const cell = me.activeCellEl;
              const columnIndex = Number(cell.getAttribute('col-index'));
              const column = me.columns[columnIndex];

              if(column.editable){
                event.preventDefault();
                me.openEditorForCell(me.activeCellEl, event.key);
              }
            }
          }
      }
    },
    onKeyUP(shift){
      const me = this;

      if(me.active && me.hasActiveCell()){
        shift? me.setShiftCellUp():me.setActiveCellUp();
      }
    },
    onKeyDOWN(shift){
      const me = this;

      if(me.active && me.hasActiveCell()){
        shift? me.setShiftCellDown():me.setActiveCellDown();
      }
    },
    onKeyPageUP(){
      const me = this;

      if(me.active && me.hasActiveCell()){
        me.setActiveCellUp(true);
      }
    },
    onKeyPageDOWN(){
      const me = this;

      if(me.active && me.hasActiveCell()){
        me.setActiveCellDown(true);
      }
    },
    onKeyLEFT(shift){
      const me = this;

      if(me.active && me.hasActiveCell()){
        shift?me.setShiftCellLeft():me.setActiveCellLeft();
      }
    },
    onKeyRIGHT(shift){
      const me = this;

      if(me.active && me.hasActiveCell()){
        shift?me.setShiftCellRight():me.setActiveCellRight();
      }
    },
    onKeyENTER(){
      const me = this;

      if(me.$preventOpeningEditor){
        delete me.$preventOpeningEditor;
        return;
      }

      if(me.activeCellEl){
        if(me.editingCell?.getAttribute('id') === me.activeCellEl.getAttribute('id')) return;

        me.openEditorForCell(me.activeCellEl);
      }
    },
    onKeyTAB(shift){
      const me = this;
      if(me.active && me.hasActiveCell()) {
        if (me.isEditing) {
          me.hideActiveEditor();

          const activeCell = shift? me.setActiveCellLeft() : me.setActiveCellRight();
          activeCell && me.openEditorForCell(me.activeCellEl);
        } else {
          shift? me.setActiveCellLeft():me.setActiveCellRight();
        }
      }
    }
  };

  Object.assign(Grid.prototype, GridMixinKeyNavigation);
})();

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

(() => {
  const { CELL, ACTIVE_CELL, ROW, EDITING, INPUT_CHECKBOX } = Fancy.cls;

  /**
   * @mixin GridMixinEdit
   */
  const GridMixinEdit = {
    onBodyCellDBLClickToEdit(event){
      const cell = event.target.closest(`.${CELL}`);

      if(event.target.classList.contains(INPUT_CHECKBOX)){
        return;
      }

      this.openEditorForCell(cell);
    },
    openEditorForCell(cell, startValue){
      const me = this;
      let columnIndex = Number(cell.getAttribute('col-index'));
      let column = me.columns[columnIndex];
      let row = cell.closest(`.${ROW}`);
      let itemId = row.getAttribute('row-id');
      let rowIndex = row.getAttribute('row-index');
      let item = me.store.getItemById(itemId);
      const rowTop = Fancy.getTranslateY(row);
      let value = item[column.index];
      let valueBeforeEdit = value;

      if(column.editable !== true){
        me.hideActiveEditor();
        return;
      }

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
        valueBeforeEdit = value;
      }

      const memorizeChange = (value) => {
        // Re-get cell on a case of scroll
        if(me.activeCellEl){
          cell = me.activeCellEl;
          row = cell.closest(`.${ROW}`);
          columnIndex = Number(cell.getAttribute('col-index'));
          column = me.columns[columnIndex];
          rowIndex = row.getAttribute('row-index');
          itemId = row.getAttribute('row-id');
          item = me.store.getItemById(itemId);
        }

        if (me.store.isColumnar) {
          if (column.setter) {
            const before = {...item};
            column.setter({item,column,rowIndex,columnIndex,value,cell,newValue:value});
            const changes = {};
            for (const key of Object.keys(item)) {
              if (!['id','rowIndex','originalRowIndex','$selected','$rowGroupValue'].includes(key) && item[key] !== before[key]) changes[key] = item[key];
            }
            if (Object.keys(changes).length) me.store.setById(itemId,changes);
          } else me.store.setById(itemId,column.index,value);
          me.reRender();
          return;
        }
        if(column.setter){
          const params = {
            item,
            column,
            rowIndex,
            columnIndex,
            value,
            cell,
            newValue: value
          };

          column.setter(params);
        } else {
          me.store.setById(itemId, column.index, value);
        }

        if(column.index){
          me.rowCellsUpdateWithColumnIndex(row, column.index);
        } else {
          cell?.remove();

          cell = me.createCell(rowIndex, columnIndex);
          cell.classList.add(ACTIVE_CELL);
          me.activeCellEl = cell;
          row.appendChild(cell);
        }

        if(column.setter){
          me.rowCellsUpdateWithColumnIndex(row);
        } else {
          me.rowCellsUpdateWithColumnRender(row,false, false);
        }

        if(item.$rowGroupValue && column.agFn){
          const splitted = item.$rowGroupValue.split('/');

          for(let i = 0;i<splitted.length;i++){
            const groupName = splitted.slice(0, splitted.length - i).join('/');

            me.store.agGroupUpdateData(groupName, [item], 'update');
          }
          me.updateRowGroupAggregations();
        }
      };

      if(startValue !== undefined){
        value = startValue;

        memorizeChange(value);
      }

      const type = column.type || 'string';

      if(column.editorField){
        switch (type){
          case 'string':
          case 'number':
          case 'date':
            me.setStatusEditing(true);

            column.editorField.valueBeforeEdit = valueBeforeEdit;
            column.editorField.setValue(value);
            column.editorField.show({
              width: `${column.width}px`,
              left: `${column.left}px`,
              transform: `translateY(${rowTop - 1}px)`
            });
            column.editorField.focus();

            me.activeEditor = column.editorField;
            break;
        }
      } else {
        switch(type){
          case 'string':
          case 'number':
          case 'date':
            me.setStatusEditing(true);

            let editorName = Fancy.capitalizeFirstLetter(`${type}Field`);
            const editorType = column.editor?.type;
            let editorParams = {};

            if(editorType){
              let $editorName = Fancy.capitalizeFirstLetter(`${editorType}Field`);

              if(!Fancy[$editorName]){
                console.error(`FG-Grid: Could not find editor for ${editorType}`);
              } else {
                editorName = $editorName;
                const editor = {
                  ...column.editor
                };

                delete editor.type;
                editorParams = editor || {};
              }
            }

            column.editorField = new Fancy[editorName]({
              theme: me.theme,
              renderTo: me.editorsContainerEl,
              valueBeforeEdit,
              value,
              grid: me,
              column,
              align: column.align,
              style: {
                position: 'absolute',
                width: `${column.width}px`,
                left: `${column.left}px`,
                transform: `translateY(${rowTop - 1}px)`,
                height: `${me.rowHeight + 1}px`
              },
              ...editorParams,
              onChange(value, fromTyping){
                if(fromTyping === false) return;

                if(type === 'number' && value !== ''){
                  value = Number(value);
                }

                memorizeChange(value);
              },
              onEnter(value){
                if(type === 'number' && value !== ''){
                  value = Number(value);
                }

                if(value !== undefined){
                  memorizeChange(value);
                }
                me.hideActiveEditor();
                let activeCell = false;
                switch (me.editorEnterAction){
                  case 'down':
                    activeCell = me.setActiveCellDown();
                    break;
                  case 'right':
                    activeCell = me.setActiveCellRight();
                    break;
                }

                if(activeCell === false){
                  me.$preventOpeningEditor = true;
                  setTimeout(() => delete me.$preventOpeningEditor, 100);
                }
              },
              onESC(){
                memorizeChange(this.valueBeforeEdit);
                me.hideActiveEditor();
              }
            });
            column.editorField.focus();

            me.activeEditor = column.editorField;
            break;
          default:
            me.hideActiveEditor();
        }
      }
    },
    hideActiveEditor(){
      const me = this;

      if(me.activeEditor){
        me.activeEditor.hide();
        delete me.activeEditor.column.editorField;
        delete me.activeEditor;
        me.setStatusEditing(false);
      }
    },
    setStatusEditing(value){
      const me = this;

      me.isEditing = value;
      me.gridEl.classList[value? 'add' : 'remove'](EDITING);

      if(value){
        me.editingCell = me.activeCellEl;
      } else {
        delete me.editingCell;
      }
    },
    rowCellsUpdateWithColumnIndex(row, columnIndexToUpdate){
      const me = this;
      const rowIndex = row.getAttribute('row-index');
      const cells = row.querySelectorAll(`.${CELL}`);

      cells.forEach(cell => {
        const columnIndex = Number(cell.getAttribute('col-index'));
        const column = me.columns[columnIndex];

        if(columnIndexToUpdate && column.index !== columnIndexToUpdate){
          return;
        }

        if(column.index === undefined) return;

        cell?.remove();

        cell = me.createCell(rowIndex, columnIndex);
        row.appendChild(cell);
      });
    },
    rowCellsUpdateWithColumnRender(row, flash, allowActiveCellSet = true){
      const me = this;
      const rowIndex = row.getAttribute('row-index');
      const itemId = row.getAttribute('row-id');
      const cells = row.querySelectorAll(`.${CELL}`);

      cells.forEach(cell => {
        const columnIndex = Number(cell.getAttribute('col-index'));
        const column = me.columns[columnIndex];

        if(column.render === undefined || column.type === 'order' || column.index === 'id') return;

        const newCell = me.createCell(rowIndex, columnIndex, allowActiveCellSet);
        if(cell.innerHTML === newCell.innerHTML) return;
        cell?.remove();
        cell = newCell;

        const cellStyle = cell.style;

        if(flash && !cell.style.backgroundColor){
          cellStyle.transition = 'background-color 2000ms';
          cellStyle.backgroundColor = me.flashChangesColors[me.store.isItemSelected(itemId)?1:0];

          setTimeout(() => cellStyle.backgroundColor = '');

          setTimeout(() => {
            cellStyle.transition = '';
            cellStyle.backgroundColor = '';
          }, 2000);
        }
        row.appendChild(cell);
      });
    },
    updateAfterAddRemove(){
      const me = this;
      const scroller = me.scroller;

      scroller.calcMaxScrollTop();
      scroller.updateScrollTop();
      scroller.calcViewRange();
      scroller.setVerticalSize();
      scroller.updateHorizontalScrollSize();
      me.updateVisibleHeight();

      me.updateVisibleRowsAfterRemove();
      me.store.memorizePrevRowIndexesMap();
      me.updateHeaderCells();
    },

    updateVisibleRowsAfterRemove() {
      const me = this;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          me.renderedRowsIdMap.forEach((rowEl, id) => {
            const item = me.store.getItemById(id);
            if (!item) { me.removeDomRowById(id); return; }

            me.actualRowsIdSet.has(item.id) && me.updateRowPosition(item);
          });
        });
      });
    },

    $processRowsToRemove(rows){
      const me = this;

      switch (Fancy.typeOf(rows)){
        case 'string':
        case 'number':
          rows = [me.getItemById(rows)];
          break;
        case 'object':
          if(typeof rows.id === 'number'){
            rows.id = String(rows.id);
          }

          rows = [rows];
          break;
        case 'array':
          rows = rows.map((value) => {
            switch (typeof value){
              case 'string':
              case 'number':
                return me.getItemById(value);
            }

            return value;
          });
          break;
      }

      return rows;
    }
  };

  Object.assign(Grid.prototype, GridMixinEdit);
})();

(() => {
  const { FIELD, FIELD_INPUT, FIELD_ALIGN_CENTER, FIELD_ALIGN_RIGHT } = Fancy.cls;

  const { ENTER, ESC } = Fancy.key;
  const { div, input } = Fancy;

  class Field {
    render() {
      const me = this;
      const el = div(FIELD, me.style);

      delete me.style;

      if(typeof me.renderTo === 'string'){
        me.renderTo = document.getElementById(me.renderTo);
      }

      me.container = me.renderTo;

      const elInput = input(FIELD_INPUT);
      if(me.type === 'date') (elInput.type = 'date');
      elInput.value = me.value;
      me.input = elInput;

      el.appendChild(elInput);
      me.el = el;

      switch (me.align){
        case 'center':
          el.classList.add(FIELD_ALIGN_CENTER);
          break;
        case 'right':
          el.classList.add(FIELD_ALIGN_RIGHT);
          break;
      }

      me.container.appendChild(el);
    }
    ons() {
      const me = this;

      // me.debounceInputFn = Fancy.debounce(me.onInput.bind(this), 300);
      // me.input.addEventListener('input', me.debounceInputFn);
      me.input.addEventListener('input', me.onInput.bind(me));
      me.input.addEventListener('keydown', me.onKeyDown.bind(me));
    }
    onInput(event) {
      const value = event.target.value;

      this.onChange?.(value, true);
    }
    onKeyDown(event){
      switch (event.keyCode) {
        case ENTER:
          const value = event.target.value;
          this.onEnter?.(value);
          break;
        case ESC:
          this.onESC?.();
          break;
      }
    }
    setValue(value) {
      this.input.value = value;
      this.onChange?.(value, false);
    }
    focus(){
      this.input.focus();
    }
    hide(){
      this.el.style.display = 'none';
    }
    show(style){
      this.el.style.display = '';

      for(let p in style){
        this.el.style[p] = style[p];
      }
    }
  }

  Fancy.Field = Field;
})();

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

(() => {
  class StringField extends Fancy.Field {
    value = '';
    type = 'string';
    constructor(config) {
      super(config);

      Object.assign(this, config);

      this.render();
      this.ons();
    }
  }

  Fancy.StringField = StringField;
})();

(() => {
  class NumberField extends Fancy.Field {
    value = '';
    type = 'number';
    constructor(config) {
      super(config);

      Object.assign(this, config);

      this.render();
      this.ons();
    }
  }

  Fancy.NumberField = NumberField;
})();

(() => {
  class DateField extends Fancy.Field {
    value = '';
    type = 'date';

    constructor(config) {
      super(config);

      const me = this;
      Object.assign(me, config);

      me.render();
      me.ons();
    }
  }

  Fancy.DateField = DateField;
})();

(() => {
  const {
    HIDDEN,
    FIELD,
    FIELD_DISABLED,
    FIELD_INPUT,
    FIELD_ALIGN_CENTER,
    FIELD_ALIGN_RIGHT,
    FIELD_COMBO,
    FIELD_COMBO_BUTTON,
    FIELD_COMBO_LIST,
    FIELD_COMBO_LIST_ITEM,
    FIELD_COMBO_LIST_ITEM_ACTIVE,
    FIELD_COMBO_LIST_ITEM_SELECTED,
    FIELD_COMBO_LIST_ITEM_TEXT
  } = Fancy.cls;
  const { ENTER, ESC, UP, DOWN } = Fancy.key;
  const { div, input } = Fancy;

  const FancyIconPaths = {
    chevron: 'M11.293 6.293a1 1 0 0 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 9.586l3.293-3.293z'
  };

  class Combo extends Fancy.Field {
    value = '';
    theme = 'default';
    disabled = false;
    typing = true;
    filtering = true;
    filterType = 'matchAny'; // 'match' || 'matchAny'
    caseSensitive = false;
    minListWidth = 120;
    constructor(config) {
      super(config);
      Object.assign(this, config);

      this.render();
      this.ons();
    }
    render() {
      const me = this;
      const cls = [FIELD, FIELD_COMBO, 'fg-theme-' + me.theme];

      (me.disabled || me.typing === false ) && cls.push(FIELD_DISABLED);

      const el = div(cls, me.style);
      delete me.style;

      if(typeof me.renderTo === 'string'){
        me.renderTo = document.getElementById(me.renderTo);
      }

      me.container = me.renderTo;

      const elButton = div(FIELD_COMBO_BUTTON);
      elButton.innerHTML = [
        '<svg width="16px" height="16px" viewBox="0 0 16 16" style="vertical-align: middle; fill: currentcolor;">',
        `<path d="${FancyIconPaths.chevron}"></path>`,
        '</svg>'
      ].join('');
      me.elButton = elButton;

      const elInput = input(FIELD_INPUT);
      elInput.value = me.value;
      me.input = elInput;

      if(me.disabled || me.typing === false){
        me.input.disabled = true;
      }

      switch (me.align){
        case 'center':
          el.classList.add(FIELD_ALIGN_CENTER);
          break;
        case 'right':
          el.classList.add(FIELD_ALIGN_RIGHT);
          break;
      }

      el.append(elInput, elButton);
      me.el = el;

      me.container.appendChild(el);
      me.showComboList();
    }
    ons() {
      const me = this;

      me.abortController = new AbortController();
      const { signal } = me.abortController;

      const debounceInputFn = Fancy.debounce(me.onInput.bind(this), 300);
      me.input.addEventListener('input', debounceInputFn, { signal });
      me.input.addEventListener('focus', me.#onFocus.bind(this), { signal });
      me.elButton.addEventListener('click', me.buttonClick.bind(this), { signal });
      me.input.addEventListener('keydown', me.onKeyDown.bind(me), { signal });
    }
    uns(){
      this.abortController.abort();
    }
    destroy() {
      const me = this;

      me.uns();
      me.destroyComboList();
      me.el.remove();
    }
    buttonClick() {
      const me = this;

      if (!me.elComboList) {
        requestAnimationFrame(() => {
          me.hideAllOpenedComboList();
          me.showComboList();
        });
      } else {
        me.destroyComboList();
      }
    }
    #onFocus(event){
      const me = this;

      me.onFocus?.();
    }
    onInput(event) {
      const me = this;
      const value = event.target.value;

      me.onChange?.(value, true);
      if(me.filtering){
        if(!me.elComboList){
          me.showComboList(true);
        } else {
          me.filterItems();
        }
        me.setActiveItem();
      }
    }
    onKeyDown(event){
      switch (event.keyCode) {
        case ENTER:
          let value = event.target.value;

          const activeItem = this.elComboList?.querySelector(`.${FIELD_COMBO_LIST_ITEM_ACTIVE}`);
          const itemTextEl = activeItem?.querySelector(`.${FIELD_COMBO_LIST_ITEM_TEXT}`);
          if(itemTextEl){
            value = itemTextEl?.innerHTML;
            if(value === '&nbsp;'){
              value = '';
            }
          }

          this.onEnter?.(value);
          break;
        case ESC:
          this.onESC?.();
          break;
        case UP:
          this.onUP(event);
          break;
        case DOWN:
          this.onDOWN(event);
          break;
      }
    }
    hideAllOpenedComboList(){
      document.body.querySelectorAll(`.${FIELD_COMBO_LIST}`).forEach(el => {
        el.remove();
      });
    }
    hide(){
      super.hide();
      this.destroyComboList();
    }
    show(style){
      super.show(style);
      this.showComboList();
    }
    destroyComboList() {
      this.elComboList?.remove();
      delete this.elComboList;
    }
    showComboList(filtering = false) {
      const me = this;
      const elRect = me.el.getBoundingClientRect();
      let top = elRect.top + window.scrollY - 1 + elRect.height;
      let left = elRect.left + window.scrollX;
      let width = elRect.width;

      if(width < me.minListWidth){
        width = me.minListWidth;
      }

      const el = div([FIELD_COMBO_LIST, 'fg-theme-' + me.theme], {
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`
      });

      if(me.items === undefined){
        me.generateItems();
      }

      el.innerHTML = me.items.map(item => {
        let hidden = false;
        if(me.filtering && filtering){
          hidden = !me.filterItem(item);
        }

        const selected = me.value === item.text;
        const innerHTML = [
          `<div value="${item.value}" class="${FIELD_COMBO_LIST_ITEM} ${hidden ? HIDDEN : ''} ${selected ? FIELD_COMBO_LIST_ITEM_SELECTED : ''}">`
        ];

        if(me.leftListRender){
          innerHTML.push(
            me.leftListRender({
              item
            })
          );
        }

        innerHTML.push(`<div class="${FIELD_COMBO_LIST_ITEM_TEXT}">${item.text || '&nbsp;'}</div>`);
        innerHTML.push('</div>');

        return innerHTML.join('');
      }).join('');

      el.addEventListener('click', me.onListClick.bind(this));
      document.body.appendChild(el);
      me.elComboList = el;
      me.onDocMouseDownFn = me.onDocMouseDown.bind(this);

      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - elRect.bottom;
      const spaceAbove = elRect.top;
      const listHeight = el.getBoundingClientRect().height;

      if (spaceBelow < listHeight && spaceAbove > spaceBelow) { // Render up
        top = elRect.top + window.scrollY - listHeight;
        el.style.top = top + 'px';
      }

      document.addEventListener('mousedown', me.onDocMouseDownFn);

      me.scrollToSelected();
      me.input.focus();
    }
    onDocMouseDown(e) {
      const me = this;
      const target = e.target;

      if (!target.closest(`.${FIELD_COMBO_LIST}`)
        && !target.closest(`.${FIELD_COMBO_BUTTON}`)
        && !target.closest(`.${FIELD_COMBO}`)
      ) {
        document.removeEventListener('mousedown', me.onDocMouseDownFn);
        me.destroyComboList();
      }
    }
    onListClick(e) {
      const me = this;
      const itemEl = e.target.closest(`.${FIELD_COMBO_LIST_ITEM}`);
      itemEl.getAttribute('value');
      const itemTextEl = itemEl.querySelector(`.${FIELD_COMBO_LIST_ITEM_TEXT}`);
      let text = itemTextEl.innerHTML;

      if(text === '&nbsp;'){
        text = '';
      }

      me.destroyComboList();
      me.setValue(text);
      me.focus();
    }
    setValue(value) {
      this.value = value;
      this.input.value = value;
      this.onChange?.(value, true);
    }
    filterItems(){
      const me = this;
      const itemEls = me.elComboList.querySelectorAll(`.${FIELD_COMBO_LIST_ITEM}`);

      me.items.forEach((item, index) => {
        const hidden = !me.filterItem(item);
        const itemEl = itemEls[index];

        itemEl.classList[hidden?'add':'remove'](HIDDEN);
      });
    }
    filterItem(item){
      const me = this;
      let value = me.input.value;
      let text = item.text;

      if(!me.caseSensitive){
        value = value.toLocaleLowerCase();
        text = text.toLocaleLowerCase();
      }

      switch(this.filterType){
        case 'match':
          return text?.startsWith(value);
        case 'matchAny':
          return text?.includes(value);
      }
    }
    onUP(event){
      event.preventDefault();

      const me = this;
      let list = me.elComboList;
      let openedList = false;
      if(!list){
        me.showComboList();
        list = me.elComboList;
        openedList = true;
      }

      const ACTIVE = FIELD_COMBO_LIST_ITEM_ACTIVE;
      const oldActiveItem = list.querySelector(`.${ACTIVE}`);
      let prevNotHiddenItem;

      let prevItem = oldActiveItem?.previousElementSibling;
      while(prevItem){
        if (!prevItem.classList.contains(HIDDEN)) {
          prevNotHiddenItem = prevItem;
          break;
        }
        prevItem = prevItem.previousElementSibling;
      }

      if(prevNotHiddenItem){
        oldActiveItem.classList.remove(ACTIVE);
        prevNotHiddenItem.classList.add(ACTIVE);
        prevNotHiddenItem.scrollIntoView({
          block: 'nearest'
        });
      }

      openedList && me.setActiveItem();
    }
    scrollToSelected(){
      const me = this;
      const selectedItem = me.elComboList.querySelector(`.${FIELD_COMBO_LIST_ITEM_SELECTED}`);

      if(selectedItem){
        selectedItem.scrollIntoView({
          block: 'nearest'
        });
        me.setActiveItem(selectedItem);
      }
    }
    onDOWN(event){
      event.preventDefault();

      const me = this;
      let list = me.elComboList;
      let openedList = false;
      if(!list){
        me.showComboList();
        list = me.elComboList;
        openedList = true;
      }

      const ACTIVE = FIELD_COMBO_LIST_ITEM_ACTIVE;
      const oldActiveItem = list.querySelector(`.${ACTIVE}`);
      const nextNotHiddenItem = list.querySelector(`.${ACTIVE} ~ :not(.${HIDDEN})`);

      if(nextNotHiddenItem){
        oldActiveItem.classList.remove(ACTIVE);
        nextNotHiddenItem.classList.add(ACTIVE);
        nextNotHiddenItem.scrollIntoView({
          block: 'nearest'
        });
      }

      openedList && me.setActiveItem();
    }
    setActiveItem(item){
      const me = this;
      const ACTIVE = FIELD_COMBO_LIST_ITEM_ACTIVE;
      const list = me.elComboList;

      const oldActiveItem = list.querySelector(`.${ACTIVE}`);
      oldActiveItem?.classList.remove(ACTIVE);

      item = item || me.elComboList.querySelector(`.${FIELD_COMBO_LIST_ITEM}:not(.${HIDDEN})`);
      item?.classList.add(ACTIVE);
    }
    generateItems(){
      const me = this;
      const data = me.grid.getUniqueColumnData(me.column).map(value => {
        return {
          value,
          text: value
        };
      });

      me.items = data;
    }
  }

  Fancy.ComboField = Combo;
})();

(() => {
  const {
    DOCK_SIDE,
    LEGACY_TOP,
    SIDE_ACTIVE,
    SIDE_BUTTON,
    SIDE_CLOSED,
    SIDE_COLUMN,
    SIDE_COLUMN_LABEL,
    SIDE_CONTENT,
    SIDE_DOCK,
    SIDE_DRAGGABLE,
    SIDE_DROP_TARGET,
    SIDE_EMPTY,
    SIDE_FILTER_INDICATOR,
    SIDE_FILTER_ITEM,
    SIDE_FILTER_ITEM_HEADING,
    SIDE_FILTER_LIST,
    SIDE_FILTER_POPUP,
    SIDE_GROUP_ACTIONS,
    SIDE_GROUP_ADD,
    SIDE_GROUP_CHOICE,
    SIDE_GROUP_CHOICES,
    SIDE_GROUP_DRAGGING,
    SIDE_GROUP_DROP_ACTIVE,
    SIDE_GROUP_GRIP,
    SIDE_GROUP_HINT,
    SIDE_GROUP_ITEM,
    SIDE_GROUP_LABEL,
    SIDE_GROUP_LIST,
    SIDE_GROUP_NAME,
    SIDE_GROUP_OPTIONS,
    SIDE_GROUP_PICKER,
    SIDE_GROUP_STATUS,
    SIDE_HEADING,
    SIDE_LAYOUT,
    SIDE_LEFT,
    SIDE_MUTED,
    SIDE_NATIVE_FIELD,
    SIDE_NATIVE_FILTER_ICON,
    SIDE_PANEL,
    SIDE_RAIL,
    SIDE_RESIZE,
    SIDE_RESIZING,
    SIDE_SEARCH,
    SIDE_SORTER_ITEM,
    SIDE_SORTER_LIST,
    SIDE_SUMMARY,
    SIDE_TAB,
    SIDE_TAB_COUNT,
    SIDE_TAB_HAS_SETTINGS,
    SIDE_TAB_LABEL,
    SIDE_TOP,
    SIDE_TOP_ABOVE,
    TOOL_ABOVE,
    TOOL_LAYER
  } = Fancy.cls;

  const {
    div,
    input,
    newElement,
    span
  } = Fancy;

  const tabs = ['columns', 'filters', 'groups', 'sorters'];
  const icons = {
    columns: 'M3 4h18v16H3z M9 4v16 M15 4v16',
    sorters: 'M8 3v18M4 7l4-4 4 4M16 21V3M12 17l4 4 4-4',
    up: 'M6 14l6-6 6 6',
    down: 'M6 10l6 6 6-6',
    plus: 'M12 5v14M5 12h14'
  };
  const createElement = (tag, cls, text) => {
    const el = Fancy.newElement(tag, cls || []);

    if(text !== undefined) el.textContent = text;

    return el;
  };
  const createIcon = name => {
    if(['filters', 'chevron', 'groups', 'drag', 'remove', 'close'].includes(name)){
      const template = document.createElement('template');
      template.innerHTML = Fancy.svg[{
        filters: 'filter',
        chevron: 'chevronRight',
        groups: 'group',
        drag: 'groupCellDrag',
        remove: 'remove',
        close: 'close'
      } [name]];
      const svgEl = template.content.firstElementChild;
      if(name !== 'close') svgEl.classList.add(SIDE_NATIVE_FILTER_ICON);
      svgEl.setAttribute('aria-hidden', 'true');
      return svgEl;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  };
  const createButton = (label, action, glyph) => {
    const el = newElement('button', SIDE_BUTTON);
    el.type = 'button';
    if(glyph){
      el.append(createIcon(glyph));
      el.title = label;
      el.setAttribute('aria-label', label);
    } else el.textContent = label;
    el.addEventListener('click', action);
    return el;
  };
  const createSearchField = (value, placeholder, onInput) => {
    const el = input(SIDE_SEARCH);
    el.type = 'search';
    el.placeholder = placeholder;
    el.setAttribute('aria-label', placeholder);
    el.value = value;
    el.addEventListener('input', () => onInput(el.value));
    return el;
  };
  const getColumnTitle = column => String(column.title ?? column.index ?? column.id);
  /**
   * @mixin ToolPanelMixin
   */
  const ToolPanelMixin = {
    initSideBar(config, mount, bar){
      const me = this;

      me.bar = bar;
      me.id = me.grid.id + '-tools-' + (bar ? 'bar-' + bar.id : 'side-' + (config.position || 'right'));
      me.sideBarTabs = (config.panels || tabs).filter((tab, i, all) => tabs.includes(tab) && all.indexOf(tab) === i);
      if(!me.sideBarTabs.length) return;
      me.sideBarActive = me.sideBarTabs.includes(config.defaultPanel) ? config.defaultPanel : null;
      me.sideBarWidth = Math.max(190, Math.min(480, Number(config.width) || 260));
      me.sideBarPosition = ['left', 'right', 'top'].includes(config.position) ? config.position : 'right';
      me.sideBarQueries = {
        columns: '',
        filters: '',
        groups: '',
        sorters: ''
      };
      me.sideBarFilterDrafts = new Map();
      me.sideBarFilterRows = new Map();
      me.sideBarEl = div(SIDE_LAYOUT);
      me.sideBarEl.classList.add(bar ? TOOL_LAYER : me.sideBarPosition === 'top' ? LEGACY_TOP : DOCK_SIDE);
      me.sideBarEl.classList.toggle(SIDE_LEFT, me.sideBarPosition === 'left');
      me.sideBarEl.classList.toggle(SIDE_TOP, me.sideBarPosition === 'top');
      me.sideBarDockEl = newElement('aside', SIDE_DOCK);
      me.sideBarDockEl.setAttribute('aria-label', me.grid.lang.gridTools);
      me.sideBarDockEl.addEventListener('keydown', e => {
        e.stopPropagation();
        if(e.key === 'Escape') me.closeSideBar();
      });
      me.sideBarDockEl.style.setProperty('--fg-side-width', me.sideBarWidth + 'px');
      me.sideBarPanelEl = newElement('section', SIDE_PANEL);
      me.sideBarPanelEl.id = me.id + '-side-panel';
      me.sideBarRailEl = newElement('nav', SIDE_RAIL);
      me.sideBarRailEl.setAttribute('aria-label', me.grid.lang.toolPanels);
      me.sideBarButtons = new Map();
      me.sideBarBadges = new Map();
      for(const tab of me.sideBarTabs){
        const label = me.grid.lang[tab];
        const el = createButton(label, () => me.toggleSideBar(tab), tab);
        el.classList.add(SIDE_TAB);
        el.append(createElement('span', SIDE_TAB_LABEL, label));
        if(me.sideBarPosition === 'top'){
          const badge = span(SIDE_TAB_COUNT);
          badge.hidden = true;
          el.append(badge);
          me.sideBarBadges.set(tab, badge);
        }
        el.setAttribute('aria-controls', me.sideBarPanelEl.id);
        el.addEventListener('keydown', event => {
          if(event.key === 'Escape'){
            event.stopPropagation();
            me.closeSideBar();
          }
        });
        me.sideBarButtons.set(tab, el);
        me.sideBarRailEl.append(el);
      }
      me.sideBarHandleEl = div(SIDE_RESIZE);
      me.sideBarHandleEl.setAttribute('role', 'separator');
      me.sideBarHandleEl.setAttribute('aria-label', me.grid.lang.resizeToolPanel);
      me.sideBarHandleEl.setAttribute('aria-orientation', 'vertical');
      me.sideBarHandleEl.tabIndex = 0;
      me.sideBarHandleEl.addEventListener('keydown', e => {
        if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const direction = me.sideBarPosition === 'right' ? -1 : 1;
        me.setSideBarWidth(me.sideBarWidth + (e.key === 'ArrowRight' ? 16 : -16) * direction);
      });
      me.sideBarHandleEl.addEventListener('pointerdown', e => {
        if(e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = me.sideBarPanelEl.getBoundingClientRect().width;
        const direction = me.sideBarPosition === 'right' ? -1 : 1;
        const handle = me.sideBarHandleEl;
        me.sideBarDockEl.classList.add(SIDE_RESIZING);
        handle.setPointerCapture(e.pointerId);
        const move = event => me.setSideBarWidth(startWidth + (event.clientX - startX) * direction);
        handle.addEventListener('pointermove', move);
        handle.addEventListener('lostpointercapture', () => {
          handle.removeEventListener('pointermove', move);
          me.sideBarDockEl.classList.remove(SIDE_RESIZING);
        }, {
          once: true
        });
      });
      me.sideBarDockEl.append(me.sideBarHandleEl, me.sideBarPanelEl, me.sideBarRailEl);
      me.sideBarEl.append(me.sideBarDockEl);
      mount.append(me.sideBarEl);
      if(me.sideBarPosition === 'top'){
        me.sideBarHandleEl.hidden = true;
        me.sideBarOutsideHandler = event => {
          if(!me.sideBarActive || me.sideBarPanelEl.contains(event.target) || [...me.sideBarButtons.values()].some(buttonEl => buttonEl.contains(event.target))) return;
          const popup = event.target.closest?.(`.${SIDE_FILTER_POPUP}`);
          // The shared filter component renders its condition/list menus in document.body.
          if(popup && [...me.sideBarFilterRows.values()].some(entry => entry.field === popup.$filterFieldOwner)) return;
          me.closeSideBar();
        };
        document.addEventListener('pointerdown', me.sideBarOutsideHandler);
        me.sideBarTopObserver = new ResizeObserver(() => me.positionSideBarPopover());
        me.sideBarTopObserver.observe(me.sideBarEl);
        me.sideBarTopObserver.observe(me.sideBarDockEl);
        if(bar) me.sideBarTopObserver.observe(bar.el);
        me.sideBarRailScrollHandler = () => me.positionSideBarPopover();
        me.sideBarRailEl.addEventListener('scroll', me.sideBarRailScrollHandler);
        me.sideBarWindowResizeHandler = () => me.positionSideBarPopover();
        window.addEventListener('resize', me.sideBarWindowResizeHandler);
      }
      me.updateSideBarBadges();
      me.updateSideBarLayout();
      if(bar) me.sideBarRailEl.hidden = true;
    },
    updateSideBarLayout(){
      const me = this;

      if(!me.sideBarEl) return;
      const closed = !me.sideBarActive;
      me.sideBarDockEl.classList.toggle(SIDE_CLOSED, closed);
      me.sideBarPanelEl.inert = closed;
      me.sideBarPanelEl.setAttribute('aria-hidden', String(closed));
      me.sideBarHandleEl.setAttribute('aria-hidden', String(closed));
      me.sideBarHandleEl.tabIndex = closed || me.sideBarPosition === 'top' ? -1 : 0;
      me.sideBarHandleEl.setAttribute('aria-valuenow', me.sideBarWidth);
      me.sideBarHandleEl.setAttribute('aria-valuemin', '190');
      me.sideBarHandleEl.setAttribute('aria-valuemax', '480');
      me.sideBarButtons.forEach((el, tab) => {
        el.classList.toggle(SIDE_ACTIVE, tab === me.sideBarActive);
        el.setAttribute('aria-expanded', String(tab === me.sideBarActive));
      });
      me.positionSideBarPopover();
    },
    positionSideBarPopover(){
      const me = this;

      if(me.sideBarPosition !== 'top' || !me.sideBarActive || !me.sideBarEl?.isConnected) return;
      if(me.bar){
        const root = me.grid.sideBarEl.getBoundingClientRect();
        const trigger = me.sideBarButtons.get(me.sideBarActive)?.getBoundingClientRect();
        if(!trigger || root.width < 12) return;
        const width = Math.min(me.sideBarWidth, Math.max(0, root.width - 12));
        const clamp = (n, min, max) => Math.max(min, Math.min(n, Math.max(min, max)));
        const above = Math.min(trigger.top, window.innerHeight) - Math.max(root.top, 0) - 8;
        const below = Math.min(root.bottom, window.innerHeight) - trigger.bottom - 8;
        const up = below < 140 && above > below;
        const x = clamp(trigger.left - root.left, 5, root.width - width - 5);
        const y = up ? trigger.top - root.top - 4 : trigger.bottom - root.top + 4;
        const height = Math.max(100, Math.min(460, up ? above : below));
        me.sideBarDockEl.classList.toggle(TOOL_ABOVE, up);
        const style = me.sideBarDockEl.style;
        style.setProperty('--fg-side-popover-left', x + 'px');
        style.setProperty('--fg-tool-y', y + 'px');
        style.setProperty('--fg-side-popover-height', height + 'px');
        style.setProperty('--fg-tool-root-height', root.height + 'px');
        return;
      }
      const dock = me.sideBarDockEl.getBoundingClientRect();
      const layout = me.grid.sideBarEl.getBoundingClientRect();
      const trigger = me.sideBarButtons.get(me.sideBarActive)?.getBoundingClientRect();
      if(!trigger || dock.width < 12) return;
      const width = Math.min(me.sideBarWidth, Math.max(0, dock.width - 12));
      const left = Math.max(5, Math.min(trigger.left - dock.left, dock.width - width - 5));
      const viewportHeight = window.innerHeight;
      const below = Math.min(layout.bottom, viewportHeight) - dock.bottom - 10;
      const above = dock.top - 10;
      const openAbove = below < 160 && above > below && above > 160;
      const available = openAbove ? above : below;
      me.sideBarDockEl.classList.toggle(SIDE_TOP_ABOVE, openAbove);
      me.sideBarDockEl.style.setProperty('--fg-side-popover-left', left + 'px');
      me.sideBarDockEl.style.setProperty('--fg-side-popover-height', Math.max(120, Math.min(460, available)) + 'px');
    },
    updateSideBarBadges(){
      const me = this;

      if(me.sideBarPosition !== 'top' || !me.sideBarBadges?.size) return;
      const counts = {
        columns: me.getSideBarColumns().filter(column => column.hidden && !me.grid.store.rowGroups.includes(column.index)).length,
        filters: me.grid.store.filters.length,
        groups: me.grid.store.rowGroups.length,
        sorters: me.grid.store.sorters.length
      };
      me.sideBarBadges.forEach((badge, tab) => {
        const count = counts[tab] || 0;
        badge.textContent = String(count);
        badge.hidden = !count;
        me.sideBarButtons.get(tab).classList.toggle(SIDE_TAB_HAS_SETTINGS, !!count);
        const button = me.sideBarButtons.get(tab);
        const label = button.querySelector(`.${SIDE_TAB_LABEL}`).textContent;
        const key = tab === 'columns' ? 'hiddenColumnsCount' : tab === 'groups' ? 'groupLevelsCount' : 'activeToolsCount';
        button.setAttribute('aria-label', count ? me.grid.getLangText(key, {
          panel: label,
          count
        }) : label);
      });
    },
    destroySideBarTop(){
      const me = this;

      if(me.sideBarOutsideHandler) document.removeEventListener('pointerdown', me.sideBarOutsideHandler);
      if(me.sideBarWindowResizeHandler) window.removeEventListener('resize', me.sideBarWindowResizeHandler);
      if(me.sideBarRailScrollHandler) me.sideBarRailEl?.removeEventListener('scroll', me.sideBarRailScrollHandler);
      me.sideBarTopObserver?.disconnect();
    },
    setSideBarWidth(width){
      const me = this;

      if(!me.sideBarEl || !Number.isFinite(width)) return;
      me.sideBarWidth = Math.round(Math.max(190, Math.min(480, width)));
      me.sideBarDockEl.style.setProperty('--fg-side-width', me.sideBarWidth + 'px');
      me.updateSideBarLayout();
    },
    openSideBar(panel = 'columns'){
      const me = this;

      if(!me.sideBarTabs?.includes(panel)) return;
      if(me.sideBarActive === panel) return;
      if(me.bar) me.grid.closeOtherToolPanels(me);
      me.sideBarActive = panel;
      me.updateSideBarLayout();
      me.renderSideBarPanel();
    },
    closeSideBar(){
      const me = this;

      if(!me.sideBarEl || !me.sideBarActive) return;
      const previous = me.sideBarActive;
      me.closeSideBarFilterPopups();
      if(me.sideBarPanelEl.contains(document.activeElement) || document.activeElement === me.sideBarHandleEl){
        me.sideBarButtons.get(previous)?.focus();
      }
      me.sideBarActive = null;
      me.updateSideBarLayout();
    },
    toggleSideBar(panel = 'columns'){
      const me = this;

      if(me.sideBarActive === panel) me.closeSideBar();
      else me.openSideBar(panel);
    },
    getOpenSideBarPanel(){
      return this.sideBarActive || null;
    },
    getSideBarColumns(){
      return this.grid.columns.filter(column => !column.$isRowGroupColumn && column.type !== 'order' && column.sideBar !== false);
    },
    renderSideBarPanel(){
      const me = this;

      if(!me.sideBarActive) return;
      const panelEl = me.sideBarPanelEl;
      const tab = me.sideBarActive;
      panelEl.setAttribute('aria-label', me.grid.lang[tab]);
      const active = document.activeElement;
      const keepSearchFocus = active?.classList.contains(SIDE_SEARCH) && panelEl.contains(active);
      const oldScroll = panelEl.querySelector(`.${SIDE_CONTENT}`)?.scrollTop || 0;
      const headingEl = newElement('header', SIDE_HEADING);
      headingEl.append(createElement('strong', '', me.grid.lang[tab]), createButton(me.grid.lang.closePanel, () => me.closeSideBar(), 'close'));
      const contentEl = div(SIDE_CONTENT);
      const hasSearch = tab === 'columns';
      const searchFieldEl = hasSearch ? createSearchField(me.sideBarQueries[tab] || '', me.grid.lang.findColumn, value => {
        me.sideBarQueries[tab] = value;
        me.renderSideBarContent(contentEl, tab);
      }) : null;
      me.destroySideBarFilters();
      me.sideBarGroupView = null;
      me.sideBarSorterView = null;
      panelEl.replaceChildren(...(searchFieldEl ? [headingEl, searchFieldEl, contentEl] : [headingEl, contentEl]));
      me.renderSideBarContent(contentEl, tab);
      contentEl.scrollTop = oldScroll;
      if(keepSearchFocus && searchFieldEl) searchFieldEl.focus();
      me.positionSideBarPopover();
    },
    renderSideBarContent(contentEl, tab){
      const me = this;

      me.destroySideBarFilters();
      contentEl.replaceChildren();
      // These tools have their own add-column selectors.
      if(tab === 'groups') return me.renderSideBarGroups(contentEl);
      if(tab === 'sorters') return me.renderSideBarSorters(contentEl);
      if(tab === 'filters') return me.renderSideBarFilters(contentEl);
      const columns = me.getSideBarColumns();
      const query = (me.sideBarQueries[tab] || '').trim().toLowerCase();
      const matches = columns.filter(column => [getColumnTitle(column), ...(column.$headerPath || []).map(group => group.title)].join(' ').toLowerCase().includes(query));
      if(tab === 'columns') me.renderSideBarColumns(contentEl, matches, columns);
    },
    renderSideBarColumns(contentEl, columns, all){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      summaryEl.append(createElement('span', '', me.grid.getLangText('visibleColumns', {
        visible: all.filter(column => !column.hidden).length,
        total: all.length
      })));
      const showButtonEl = createButton(me.sideBarQueries.columns ? me.grid.lang.showMatches : me.grid.lang.showAll, () => {
        columns.filter(column => column.hidden && !me.grid.store.rowGroups.includes(column.index)).forEach(column => me.grid.showColumn(column, true));
        me.renderSideBarPanel();
      });
      summaryEl.append(showButtonEl);
      contentEl.append(summaryEl);
      if(!columns.length) contentEl.append(createElement('p', SIDE_EMPTY, me.grid.lang.noMatchingColumns));
      let previousPath;
      for(const column of columns){
        const path = (column.$headerPath || []).map(group => group.title).join(' / ');
        if(path && path !== previousPath) contentEl.append(createElement('div', SIDE_GROUP_LABEL, path));
        previousPath = path;
        const grouped = me.grid.store.rowGroups.includes(column.index);
        const rowEl = div(SIDE_COLUMN);
        const labelEl = newElement('label', SIDE_COLUMN_LABEL);
        const inputEl = input();
        inputEl.type = 'checkbox';
        inputEl.checked = !column.hidden;
        inputEl.disabled = grouped || (!column.hidden && !me.grid.isPossibleToHideColumn());
        inputEl.addEventListener('change', () => {
          if(inputEl.checked) me.grid.showColumn(column, true);
          else me.grid.hideColumn(column, true);
          me.renderSideBarPanel();
        });
        labelEl.append(inputEl, createElement('span', '', getColumnTitle(column)));
        rowEl.append(labelEl);
        if(grouped) rowEl.append(createElement('span', SIDE_MUTED, me.grid.lang.grouped));
        else if(!me.grid.nestedColumnHeaders && !column.hidden && column.draggable !== false){
          rowEl.draggable = true;
          rowEl.classList.add(SIDE_DRAGGABLE);
          rowEl.addEventListener('dragstart', event => {
            me.sideBarDraggedColumn = column;
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', String(column.id));
          });
          rowEl.addEventListener('dragover', event => {
            if(me.sideBarDraggedColumn && me.sideBarDraggedColumn !== column && (me.sideBarDraggedColumn.pinned || null) === (column.pinned || null)){
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              rowEl.classList.add(SIDE_DROP_TARGET);
            }
          });
          rowEl.addEventListener('dragleave', () => rowEl.classList.remove(SIDE_DROP_TARGET));
          rowEl.addEventListener('dragend', () => {
            delete me.sideBarDraggedColumn;
            rowEl.classList.remove(SIDE_DROP_TARGET);
          });
          rowEl.addEventListener('drop', event => {
            event.preventDefault();
            const source = me.sideBarDraggedColumn;
            delete me.sideBarDraggedColumn;
            rowEl.classList.remove(SIDE_DROP_TARGET);
            if(source && source !== column && (source.pinned || null) === (column.pinned || null)) me.grid.moveColumn(me.grid.columns.indexOf(source), me.grid.columns.indexOf(column));
          });
          const visible = me.getSideBarColumns().filter(c => !c.hidden && (c.pinned || null) === (column.pinned || null));
          const index = visible.indexOf(column);
          for(const [delta, glyph] of [
              [-1, 'up'],
              [1, 'down']
            ]){
            const target = visible[index + delta];
            const move = createButton(delta < 0 ? me.grid.lang.moveUp : me.grid.lang.moveDown, () => {
              me.grid.moveColumn(me.grid.columns.indexOf(column), me.grid.columns.indexOf(target));
              me.renderSideBarPanel();
            }, glyph);
            move.disabled = !target || target.draggable === false;
            rowEl.append(move);
          }
        }
        contentEl.append(rowEl);
      }
    },
    createSideBarColumnPicker(label, getCandidates, onChoose){
      const me = this;

      const pickerEl = div(SIDE_GROUP_PICKER);
      const optionsEl = div(SIDE_GROUP_OPTIONS);
      const choicesEl = div(SIDE_GROUP_CHOICES);
      const addButtonEl = createButton(label, () => toggle(), 'plus');
      addButtonEl.classList.add(SIDE_GROUP_ADD);
      addButtonEl.append(createElement('span', '', label), createIcon('chevron'));
      addButtonEl.setAttribute('aria-expanded', 'false');
      const searchFieldEl = createSearchField('', me.grid.lang.findColumn, () => updateChoices());
      optionsEl.append(searchFieldEl, choicesEl);
      optionsEl.hidden = true;
      pickerEl.append(addButtonEl, optionsEl);
      let signature = null;
      const updateChoices = () => {
        if(optionsEl.hidden) return;
        const query = searchFieldEl.value.trim().toLowerCase();
        const columns = getCandidates().filter(column => getColumnTitle(column).toLowerCase().includes(query));
        choicesEl.replaceChildren();
        columns.forEach(column => {
          const choice = createButton(getColumnTitle(column), () => {
            if(onChoose(column) !== false) toggle(false);
          });
          choice.classList.add(SIDE_GROUP_CHOICE);
          choicesEl.append(choice);
        });
        if(!columns.length) choicesEl.append(createElement('div', SIDE_GROUP_HINT, me.grid.lang.noMatchingColumns));
      };
      const toggle = (open) => {
        const show = (open ?? optionsEl.hidden) && !addButtonEl.disabled;
        optionsEl.hidden = !show;
        addButtonEl.setAttribute('aria-expanded', String(show));
        if(show){
          searchFieldEl.value = '';
          updateChoices();
          searchFieldEl.focus();
        } else addButtonEl.focus({
          preventScroll: true
        });
        this.positionSideBarPopover();
      };
      const sync = () => {
        const columns = getCandidates();
        addButtonEl.disabled = !columns.length;
        if(addButtonEl.disabled){
          optionsEl.hidden = true;
          addButtonEl.setAttribute('aria-expanded', 'false');
        }
        const next = JSON.stringify(columns.map(column => [column.id, getColumnTitle(column)]));
        if(signature !== next){
          signature = next;
          updateChoices();
        }
      };
      return {
        picker: pickerEl,
        add: addButtonEl,
        sync,
        toggle
      };
    },
    renderSideBarSorters(contentEl){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      const resetButtonEl = createButton(me.grid.lang.clearAll, () => me.changeSideBarSorters([]));
      summaryEl.append(createElement('span', '', me.grid.lang.sortBy), resetButtonEl);
      const listEl = div([SIDE_GROUP_LIST, SIDE_SORTER_LIST]);
      const getCandidates = () => {
        const ids = new Set(me.grid.getSorters().map(s => s.column.id));
        return me.getSideBarColumns().filter(column => column.sortable && !ids.has(column.id));
      };
      const picker = me.createSideBarColumnPicker(me.grid.lang.addSort, getCandidates, column =>
        me.changeSideBarSorters([...me.grid.getSorters(), {
          column,
          dir: 'ASC'
        }]));
      contentEl.append(summaryEl, listEl, picker.picker);
      me.sideBarSorterView = {
        list: listEl,
        reset: resetButtonEl,
        picker,
        items: new Map()
      };
      me.syncSideBarSorters();
    },
    changeSideBarSorters(next){
      const me = this;

      if(!me.grid.setSorters(next)) return false;
      me.syncSideBarSorters();
      return true;
    },
    moveSideBarSorter(id, target){
      const me = this;

      const next = me.grid.getSorters();
      const from = next.findIndex(sorter => sorter.column.id === id);
      if(from < 0 || target < 0 || target >= next.length || from === target) return false;
      const [sorter] = next.splice(from, 1);
      next.splice(target, 0, sorter);
      return me.changeSideBarSorters(next);
    },
    createSideBarSorterItem(id){
      const me = this;

      const rowEl = div([SIDE_GROUP_ITEM, SIDE_SORTER_ITEM]);
      const gripEl = span(SIDE_GROUP_GRIP);
      gripEl.append(createIcon('drag'));
      const nameEl = span(SIDE_GROUP_NAME);
      const directionButtonEl = createButton(me.grid.lang.ascending, () => {
        const next = me.grid.getSorters();
        const sorter = next.find(s => s.column.id === id);
        if(sorter){
          sorter.dir = sorter.dir === 'ASC' ? 'DESC' : 'ASC';
          me.changeSideBarSorters(next);
        }
      });
      const move = delta => {
        const index = me.grid.getSorters().findIndex(s => s.column.id === id);
        me.moveSideBarSorter(id, index + delta);
      };
      const upButtonEl = createButton(me.grid.lang.moveSortUp, () => move(-1), 'up');
      const downButtonEl = createButton(me.grid.lang.moveSortDown, () => move(1), 'down');
      const removeButtonEl = createButton(me.grid.lang.removeSort, () => me.changeSideBarSorters(me.grid.getSorters().filter(s => s.column.id !== id)), 'remove');
      rowEl.append(gripEl, nameEl, directionButtonEl, upButtonEl, downButtonEl, removeButtonEl);
      rowEl.draggable = true;
      rowEl.addEventListener('dragstart', event => {
        me.sideBarSorterDragged = id;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(id));
        rowEl.classList.add(SIDE_GROUP_DRAGGING);
      });
      const cleanup = () => {
        delete me.sideBarSorterDragged;
        me.sideBarSorterView?.items.forEach(item => item.row.classList.remove(SIDE_GROUP_DRAGGING, SIDE_GROUP_DROP_ACTIVE));
      };
      rowEl.addEventListener('dragend', cleanup);
      rowEl.addEventListener('dragover', event => {
        if(me.sideBarSorterDragged === undefined || me.sideBarSorterDragged === id) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        rowEl.classList.add(SIDE_GROUP_DROP_ACTIVE);
      });
      rowEl.addEventListener('dragleave', () => rowEl.classList.remove(SIDE_GROUP_DROP_ACTIVE));
      rowEl.addEventListener('drop', event => {
        const source = me.sideBarSorterDragged;
        if(source === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        cleanup();
        me.moveSideBarSorter(source, me.grid.getSorters().findIndex(s => s.column.id === id));
      });
      return {
        row: rowEl,
        name: nameEl,
        direction: directionButtonEl,
        up: upButtonEl,
        down: downButtonEl,
        remove: removeButtonEl
      };
    },
    syncSideBarSorters(){
      const me = this;

      const view = me.sideBarSorterView;
      if(!view || me.sideBarActive !== 'sorters') return;
      const sorters = me.grid.getSorters();
      const order = sorters.map(s => s.column.id);
      const previous = view.order || [];
      const changed = previous.length !== order.length || previous.some((id, i) => id !== order[i]);
      const first = new Map();
      if(changed) view.items.forEach((item, id) => {
        first.set(id, item.row.getBoundingClientRect().top);
        item.animation?.cancel();
        if(!order.includes(id)){
          item.row.remove();
          view.items.delete(id);
        }
      });
      sorters.forEach((sorter, i) => {
        const id = sorter.column.id;
        let item = view.items.get(id);
        if(!item){
          item = me.createSideBarSorterItem(id);
          view.items.set(id, item);
        }
        item.name.textContent = getColumnTitle(sorter.column);
        item.direction.textContent = sorter.dir === 'ASC' ? me.grid.lang.ascending : me.grid.lang.descending;
        item.direction.title = item.direction.textContent;
        item.direction.setAttribute('aria-label', me.grid.getLangText('sortColumn', {
          column: getColumnTitle(sorter.column),
          direction: item.direction.textContent
        }));
        item.up.disabled = i === 0;
        item.down.disabled = i === order.length - 1;
        const removeText = me.grid.getLangText('remove', { column: getColumnTitle(sorter.column) });
        item.remove.setAttribute('aria-label', removeText);
        item.remove.title = removeText;
        if(view.list.children[i] !== item.row) view.list.insertBefore(item.row, view.list.children[i] || null);
      });
      view.order = order;
      view.reset.disabled = !order.length;
      view.picker.sync();
      if(changed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        view.items.forEach((item, id) => {
          if(!item.row.animate) return;
          const before = first.get(id);
          if(before === undefined) item.animation = item.row.animate([{
            opacity: 0,
            transform: 'translateY(-4px)'
          }, {
            opacity: 1,
            transform: 'translateY(0)'
          }], {
            duration: 160,
            easing: 'ease-out'
          });
          else {
            const delta = before - item.row.getBoundingClientRect().top;
            if(delta) item.animation = item.row.animate([{
              transform: 'translateY(' + delta + 'px)'
            }, {
              transform: 'translateY(0)'
            }], {
              duration: 210,
              easing: 'cubic-bezier(.2,.8,.2,1)'
            });
          }
        });
      }
      me.positionSideBarPopover();
    },
    renderSideBarGroups(contentEl){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      const label = createElement('span', '', me.grid.lang.groupBy);
      const resetButtonEl = createButton(me.grid.lang.clearAll, () => me.changeSideBarGroups([]));
      summaryEl.append(label, resetButtonEl);
      const listEl = div(SIDE_GROUP_LIST);
      const emptyEl = createElement('div', SIDE_GROUP_HINT, me.grid.lang.chooseGroupColumn);
      const pickerEl = div(SIDE_GROUP_PICKER);
      const addButtonEl = createButton(me.grid.lang.addGroup, () => me.toggleSideBarGroupPicker(), 'plus');
      addButtonEl.classList.add(SIDE_GROUP_ADD);
      const addText = createElement('span', '', me.grid.lang.addGroup);
      addButtonEl.append(addText, createIcon('chevron'));
      addButtonEl.setAttribute('aria-expanded', 'false');
      // Keep the search and choice list separate from selected, ordered levels.
      const optionsEl = div(SIDE_GROUP_OPTIONS);
      const searchFieldEl = createSearchField('', me.grid.lang.findColumn, () => me.syncSideBarGroupOptions());
      const choicesEl = div(SIDE_GROUP_CHOICES);
      optionsEl.append(searchFieldEl, choicesEl);
      optionsEl.hidden = true;
      pickerEl.append(addButtonEl, optionsEl);
      const statusEl = div(SIDE_GROUP_STATUS);
      statusEl.setAttribute('role', 'status');
      const actionsEl = div(SIDE_GROUP_ACTIONS);
      const expandButtonEl = createButton(me.grid.lang.expandAll, () => me.grid.expandAll(), 'down');
      expandButtonEl.append(createElement('span', '', me.grid.lang.expandAll));
      const collapseButtonEl = createButton(me.grid.lang.collapseAll, () => me.grid.collapseAll(), 'up');
      collapseButtonEl.append(createElement('span', '', me.grid.lang.collapseAll));
      actionsEl.append(expandButtonEl, collapseButtonEl);
      contentEl.append(summaryEl, emptyEl, listEl, pickerEl, statusEl, actionsEl);
      me.sideBarGroupView = {
        list: listEl,
        empty: emptyEl,
        label,
        reset: resetButtonEl,
        add: addButtonEl,
        addText,
        options: optionsEl,
        searchBox: searchFieldEl,
        choices: choicesEl,
        status: statusEl,
        expand: expandButtonEl,
        collapse: collapseButtonEl,
        actions: actionsEl,
        items: new Map()
      };
      me.syncSideBarGroups();
    },
    toggleSideBarGroupPicker(open){
      const me = this;

      const view = me.sideBarGroupView;
      if(!view) return;
      const show = open ?? view.options.hidden;
      view.options.hidden = !show;
      view.add.setAttribute('aria-expanded', String(show));
      if(show){
        view.searchBox.value = '';
        me.syncSideBarGroupOptions();
        view.searchBox.focus();
      } else {
        view.add.focus({
          preventScroll: true
        });
      }
    },
    getSideBarGroupCandidates(){
      const me = this;

      const grouped = new Set(me.grid.getRowGroups());
      return me.getSideBarColumns().filter(column => column.index !== undefined && !column.getter && column.rowGroupable !== false && !grouped.has(column.index));
    },
    syncSideBarGroupOptions(){
      const me = this;

      const view = me.sideBarGroupView;
      if(!view || view.options.hidden) return;
      const query = view.searchBox.value.trim().toLowerCase();
      const columns = me.getSideBarGroupCandidates().filter(column => getColumnTitle(column).toLowerCase().includes(query));
      view.choices.replaceChildren();
      for(const column of columns){
        const choice = createButton(getColumnTitle(column), () => {
          if(me.changeSideBarGroups([...me.grid.getRowGroups(), column.index])) me.toggleSideBarGroupPicker(false);
        });
        choice.classList.add(SIDE_GROUP_CHOICE);
        view.choices.append(choice);
      }
      if(!columns.length) view.choices.append(createElement('div', SIDE_GROUP_HINT, me.grid.lang.noMatchingColumns));
    },
    changeSideBarGroups(next){
      const me = this;

      const view = me.sideBarGroupView;
      if(me.grid.setRowGroups(next)){
        if(view) view.status.textContent = '';
        me.syncSideBarGroups();
        return true;
      }
      if(view) view.status.textContent = me.grid.lang.groupingUnavailable;
      return false;
    },
    createSideBarGroupItem(index){
      const me = this;

      const rowEl = div(SIDE_GROUP_ITEM);
      const gripEl = span(SIDE_GROUP_GRIP);
      gripEl.append(createIcon('drag'));
      const nameEl = span(SIDE_GROUP_NAME);
      const move = delta => {
        const next = me.grid.getRowGroups();
        const from = next.indexOf(index);
        const to = from + delta;
        if(from < 0 || to < 0 || to >= next.length) return;
        [next[from], next[to]] = [next[to], next[from]];
        me.changeSideBarGroups(next);
      };
      const upButtonEl = createButton(me.grid.lang.moveGroupUp, () => move(-1), 'up');
      const downButtonEl = createButton(me.grid.lang.moveGroupDown, () => move(1), 'down');
      const removeButtonEl = createButton(me.grid.lang.removeGroup, () => me.changeSideBarGroups(me.grid.getRowGroups().filter(value => value !== index)), 'remove');
      rowEl.append(gripEl, nameEl, upButtonEl, downButtonEl, removeButtonEl);
      rowEl.draggable = true;
      rowEl.addEventListener('dragstart', event => {
        me.sideBarGroupDragged = index;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(index));
        rowEl.classList.add(SIDE_GROUP_DRAGGING);
      });
      const cleanup = () => {
        delete me.sideBarGroupDragged;
        me.sideBarGroupView?.items.forEach(item => item.row.classList.remove(SIDE_GROUP_DRAGGING, SIDE_GROUP_DROP_ACTIVE));
      };
      rowEl.addEventListener('dragend', cleanup);
      rowEl.addEventListener('dragover', event => {
        if(me.sideBarGroupDragged === undefined || me.sideBarGroupDragged === index) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        rowEl.classList.add(SIDE_GROUP_DROP_ACTIVE);
      });
      rowEl.addEventListener('dragleave', () => rowEl.classList.remove(SIDE_GROUP_DROP_ACTIVE));
      rowEl.addEventListener('drop', event => {
        if(me.sideBarGroupDragged === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        const source = me.sideBarGroupDragged;
        cleanup();
        const next = me.grid.getRowGroups();
        const from = next.indexOf(source),
          to = next.indexOf(index);
        if(from < 0 || to < 0 || from === to) return;
        next.splice(from, 1);
        next.splice(to, 0, source);
        me.changeSideBarGroups(next);
      });
      return {
        row: rowEl,
        name: nameEl,
        up: upButtonEl,
        down: downButtonEl,
        remove: removeButtonEl
      };
    },
    syncSideBarGroups(){
      const me = this;

      const view = me.sideBarGroupView;
      if(!view || me.sideBarActive !== 'groups') return;
      const grouped = me.grid.getRowGroups();
      const previous = view.order || [];
      const changed = previous.length !== grouped.length || previous.some((index, i) => index !== grouped[i]);
      const first = new Map();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(changed){
        // Measure the current visual positions, including any interrupted animation.
        view.items.forEach((item, index) => {
          first.set(index, item.row.getBoundingClientRect().top);
          item.animation?.cancel();
        });
        view.items.forEach((item, index) => {
          if(!grouped.includes(index)){
            item.row.remove();
            view.items.delete(index);
          }
        });
      }
      grouped.forEach((index, position) => {
        const column = me.grid.getColumn(index);
        if(!column) return;
        let item = view.items.get(index);
        if(!item){
          item = me.createSideBarGroupItem(index);
          view.items.set(index, item);
        }
        item.name.textContent = getColumnTitle(column);
        const removeText = me.grid.getLangText('remove', { column: getColumnTitle(column) });
        item.remove.setAttribute('aria-label', removeText);
        item.remove.title = removeText;
        item.up.disabled = position === 0;
        item.down.disabled = position === grouped.length - 1;
        if(view.list.children[position] !== item.row) view.list.insertBefore(item.row, view.list.children[position] || null);
      });
      view.order = grouped;
      view.empty.hidden = !!grouped.length;
      view.list.hidden = !grouped.length;
      view.reset.hidden = !grouped.length;
      view.actions.hidden = !grouped.length;
      view.addText.textContent = grouped.length ? me.grid.lang.addAnotherGroup : me.grid.lang.addGroup;
      view.add.title = view.addText.textContent;
      view.add.setAttribute('aria-label', view.addText.textContent);
      const noCandidates = !me.getSideBarGroupCandidates().length;
      view.add.disabled = noCandidates;
      if(noCandidates){
        view.options.hidden = true;
        view.add.setAttribute('aria-expanded', 'false');
      }
      if(changed && !reduced){
        view.items.forEach((item, index) => {
          if(!item.row.animate) return;
          const before = first.get(index);
          if(before === undefined){
            item.animation = item.row.animate([{
              opacity: 0,
              transform: 'translateY(-4px)'
            }, {
              opacity: 1,
              transform: 'translateY(0)'
            }], {
              duration: 160,
              easing: 'ease-out'
            });
          } else {
            const delta = before - item.row.getBoundingClientRect().top;
            if(delta) item.animation = item.row.animate([{
              transform: 'translateY(' + delta + 'px)'
            }, {
              transform: 'translateY(0)'
            }], {
              duration: 210,
              easing: 'cubic-bezier(.2,.8,.2,1)'
            });
          }
        });
      }
      if(changed || view.candidateSignature !== me.getSideBarGroupCandidates().map(c => c.id + ':' + getColumnTitle(c)).join('|')){
        view.candidateSignature = me.getSideBarGroupCandidates().map(c => c.id + ':' + getColumnTitle(c)).join('|');
        me.syncSideBarGroupOptions();
      }
      me.positionSideBarPopover();
    },
    getSideBarFilterState(id){
      return this.grid.store.filters.find(filter => filter.id === id);
    },
    getSideBarFilterSignature(filter){
      return filter ? JSON.stringify([filter.sign, filter.value]) : '';
    },
    closeSideBarFilterPopups(){
      this.sideBarFilterRows?.forEach(entry => entry.field?.closePopups());
    },
    destroySideBarFilters(){
      const me = this;

      me.sideBarFilterRows?.forEach(entry => {
        entry.destroyed = true;
        entry.field?.destroy();
      });
      me.sideBarFilterRows?.clear();
      me.sideBarFilterCountEl = null;
      me.sideBarFilterResetEl = null;
      me.sideBarFilterListEl = null;
      me.sideBarFilterPicker = null;
    },
    getSideBarFilterColumns(){
      return this.getSideBarColumns().filter(column => column.filter && (column.index !== undefined || column.getter));
    },
    renderSideBarFilters(contentEl){
      const me = this;

      const summaryEl = div(SIDE_SUMMARY);
      me.sideBarFilterCountEl = createElement('span', '', me.grid.lang.filterBy);
      me.sideBarFilterResetEl = createButton(me.grid.lang.clearAll, () => {
        me.sideBarFilterDrafts.clear();
        me.grid.clearFilter();
        me.syncSideBarFilters();
      });
      summaryEl.append(me.sideBarFilterCountEl, me.sideBarFilterResetEl);
      const listEl = div([SIDE_GROUP_LIST, SIDE_FILTER_LIST]);
      const picker = me.createSideBarColumnPicker(me.grid.lang.addFilter, () => me.getSideBarFilterColumns(), column => {
        const id = me.grid.createFilterConditionId();
        me.sideBarFilterDrafts.set(id, column.id);
        me.syncSideBarFilters();
        queueMicrotask(() => {
          const field = me.sideBarFilterRows.get(id)?.field;
          if(field && !field.input.disabled) field.input.focus();
        });
        return true;
      });
      me.sideBarFilterListEl = listEl;
      me.sideBarFilterPicker = picker;
      contentEl.append(summaryEl, listEl, picker.picker);
      me.syncSideBarFilters();
    },
    createSideBarFilterRow(id, column){
      const me = this;

      const rowEl = div([SIDE_GROUP_ITEM, SIDE_FILTER_ITEM]);
      const headingEl = div(SIDE_FILTER_ITEM_HEADING);
      const nameEl = createElement('span', SIDE_GROUP_NAME, getColumnTitle(column));
      const indicatorEl = span(SIDE_FILTER_INDICATOR);
      indicatorEl.append(createIcon('filters'));
      const removeButtonEl = createButton(me.grid.getLangText('remove', { column: getColumnTitle(column) }), () => {
        me.sideBarFilterDrafts.delete(id);
        me.grid.removeFilterCondition(id);
        me.syncSideBarFilters();
        me.sideBarFilterPicker?.add.focus();
      }, 'remove');
      headingEl.append(nameEl, indicatorEl, removeButtonEl);
      const hostEl = div(SIDE_NATIVE_FIELD);
      rowEl.append(headingEl, hostEl);
      me.sideBarFilterListEl.append(rowEl);
      const entry = {
        id,
        column,
        row: rowEl,
        host: hostEl,
        indicator: indicatorEl,
        name: nameEl,
        signature: null
      };
      me.sideBarFilterRows.set(id, entry);
      me.createSideBarNativeField(entry);
      return entry;
    },
    createSideBarNativeField(entry){
      const me = this;

      const column = entry.column;
      const current = me.getSideBarFilterState(entry.id);
      // The header and the side panel own separate controls, not separate filters.
      // Keep UI-only mutations on the adapter rather than on the real column.
      const type = column.type === 'number' || column.type === 'currency' ? 'number' :
        column.type === 'boolean' ? 'boolean' : 'string';
      const options = typeof column.filter === 'object' && column.filter !== null ? column.filter : {};
      const model = {
        ...column,
        type,
        filter: {
          ...options,
          list: options.list ?? type === 'string'
        }
      };
      model.filters = current ? {
        sign: current.sign,
        value: Array.isArray(current.value) ? [...current.value] : current.value
      } : undefined;
      const items = Array.isArray(options.items) ? options.items.map(item => ({
        ...item
      })) : undefined;
      entry.model = model;
      entry.field = new Fancy.FilterField({
        renderTo: entry.host,
        theme: me.grid.theme,
        lang: me.grid.lang,
        minListWidth: column.minListWidth,
        disabled: type === 'boolean',
        column: model,
        sign: current?.sign || '=',
        value: current?.value ?? '',
        items,
        sideBar: true,
        grid: {
          getUniqueColumnData: () => {
            if (me.grid.store.isColumnar) return me.grid.store.getUniqueColumnData(column);
            const values = new Set();
            for(const item of me.grid.store.data){
              values.add(column.getter ? column.getter({
                item,
                column
              }) : item[column.index]);
            }
            return Array.from(values).sort();
          }
        },
        onFocus: () => me.grid.onFilterFieldFocus(),
        onChange: (value, sign) => me.applySideBarNativeFilter(entry, value, sign),
        onChangeValues: (value, sign) => me.applySideBarNativeFilter(entry, value, sign)
      });
      entry.field.input.setAttribute('aria-label', me.grid.getLangText('filterValueFor', { column: getColumnTitle(column) }));
      entry.field.input.placeholder = me.grid.lang.filterPlaceholder;
      entry.field.setFilterState(current);
      entry.signature = me.getSideBarFilterSignature(current);
    },
    applySideBarNativeFilter(entry, value, sign){
      const me = this;

      if(entry.destroyed || !entry.field) return;
      const column = entry.column;
      entry.field.input.setCustomValidity('');
      if(sign === 'regex'){
        try {
          new RegExp(String(value));
        } catch (error){
          entry.field.input.setCustomValidity(me.grid.lang.invalidRegularExpression);
          return;
        }
      }
      if(value === '' || Array.isArray(value) && !value.length){
        me.sideBarFilterDrafts.set(entry.id, column.id);
        me.grid.removeFilterCondition(entry.id);
      } else {
        if(!me.grid.setFilterCondition(entry.id, column, value, sign)) return;
        me.sideBarFilterDrafts.delete(entry.id);
      }
      const current = me.getSideBarFilterState(entry.id);
      entry.model.filters = current ? {
        sign: current.sign,
        value: Array.isArray(current.value) ? [...current.value] : current.value
      } : undefined;
      entry.signature = me.getSideBarFilterSignature(current);
      me.syncSideBarFilters();
    },
    syncSideBarFilters(){
      const me = this;

      if(!me.sideBarFilterListEl) return;
      const columns = me.getSideBarFilterColumns();
      const available = new Map(columns.map(column => [column.id, column]));
      const active = new Map(me.grid.getFilterConditions().map(filter => [filter.id, filter]));
      for(const [id, colId] of me.sideBarFilterDrafts){
        if(!available.has(colId) || active.has(id)) me.sideBarFilterDrafts.delete(id);
      }
      const selected = new Map([...active].map(([id, f]) => [id, f.column.id]));
      me.sideBarFilterDrafts.forEach((colId, id) => selected.set(id, colId));
      for(const [id, entry] of me.sideBarFilterRows){
        if(!selected.has(id) || available.get(selected.get(id)) !== entry.column){
          entry.destroyed = true;
          entry.field?.destroy();
          entry.row.remove();
          me.sideBarFilterRows.delete(id);
        }
      }
      // Preserve the DOM order and identity of existing cards when a draft
      // becomes an active condition; only new conditions append.
      for(const [id, colId] of selected){
        const column = available.get(colId);
        if(!column) continue;
        const entry = me.sideBarFilterRows.get(id) || me.createSideBarFilterRow(id, column);
        const current = active.get(id);
        const signature = me.getSideBarFilterSignature(current);
        entry.name.textContent = getColumnTitle(column);
        entry.indicator.hidden = !current;
        if(signature !== entry.signature){
          entry.model.filters = current ? {
            sign: current.sign,
            value: Array.isArray(current.value) ? [...current.value] : current.value
          } : undefined;
          entry.field.closePopups();
          entry.field.setFilterState(current);
          entry.signature = signature;
        }
      }
      me.sideBarFilterCountEl.textContent = me.grid.lang.filterBy;
      me.sideBarFilterResetEl.disabled = !active.size && !me.sideBarFilterDrafts.size;
      me.sideBarFilterPicker.sync();
      me.positionSideBarPopover();
    },
    queueSideBarRefresh(full = true){
      const me = this;

      if(!me.sideBarActive) return;
      me.sideBarRefreshFull = me.sideBarRefreshFull || full;
      if(me.sideBarRefreshQueued) return;
      me.sideBarRefreshQueued = true;
      queueMicrotask(() => {
        me.sideBarRefreshQueued = false;
        me.sideBarRefreshFull;
        me.sideBarRefreshFull = false;
        if(!me.sideBarEl?.isConnected || !me.sideBarActive) return;
        if(me.sideBarActive === 'groups' && me.sideBarGroupView) me.syncSideBarGroups();
        else if(me.sideBarActive === 'filters' && me.sideBarFilterListEl) me.syncSideBarFilters();
        else if(me.sideBarActive === 'sorters' && me.sideBarSorterView) me.syncSideBarSorters();
        else me.renderSideBarPanel();
      });
    }
  };
  class ToolPanelHost {
    constructor(grid, config, mount, bar){
      const me = this;

      me.grid = grid;
      me.initSideBar(config, mount, bar);
    }
    destroy(){
      const me = this;

      me.destroySideBarFilters();
      me.destroySideBarTop();
      me.sideBarEl?.remove();
    }
  }
  Object.assign(ToolPanelHost.prototype, ToolPanelMixin);
  Fancy.ToolPanelHost = ToolPanelHost;
  /**
   * @mixin GridMixinSideBar
   */
  const GridMixinSideBar = {
    initSideBar(){
      const me = this;

      const configs = Fancy.normalizeSideBars(me.sideBar);
      me.sideBarHosts = new Map();
      for(const config of configs){
        const position = config.position;
        const mount = me.barLayout?.[position];
        if(!mount) continue;
        const host = new ToolPanelHost(me, config, mount);
        if(host.sideBarTabs?.length) me.sideBarHosts.set(position, host);
      }
      me.syncToolPanelTabs();
    },
    syncToolPanelTabs(){
      const me = this;

      me.sideBarTabs = [...new Set(me.allToolPanelHosts().flatMap(host => host.sideBarTabs))];
    },
    getSideBarHost(panel, position){
      const me = this;

      if(position) return me.sideBarHosts?.get(position);
      return [...(me.sideBarHosts?.values() || [])].find(host => host.sideBarTabs.includes(panel) && host.sideBarActive === panel) || [...(me.sideBarHosts?.values() || [])].find(host => host.sideBarTabs.includes(panel));
    },
    openSideBar(panel = 'columns', position){
      this.getSideBarHost(panel, position)?.openSideBar(panel);
    },
    toggleSideBar(panel = 'columns', position){
      this.getSideBarHost(panel, position)?.toggleSideBar(panel);
    },
    closeSideBar(position){
      const me = this;

      if(position) me.sideBarHosts?.get(position)?.closeSideBar();
      else me.sideBarHosts?.forEach(host => host.closeSideBar());
    },
    getOpenSideBarPanel(position){
      const me = this;

      if(position) return me.sideBarHosts?.get(position)?.getOpenSideBarPanel() || null;
      return [...(me.sideBarHosts?.values() || [])].find(host => host.sideBarActive)?.sideBarActive || null;
    },
    getOpenSideBarPanels(){
      return Object.fromEntries([...(this.sideBarHosts || [])].map(([pos, host]) => [pos, host.getOpenSideBarPanel()]));
    },
    setSideBarWidth(width, position){
      const me = this;

      if(position) me.sideBarHosts?.get(position)?.setSideBarWidth(width);
      else me.sideBarHosts?.forEach(host => host.setSideBarWidth(width));
    },
    allToolPanelHosts(){
      const me = this;

      return [...(me.sideBarHosts?.values() || []), ...[...(me.barInstances?.values() || [])].map(bar => bar.toolHost).filter(Boolean)];
    },
    closeOtherToolPanels(current){
      this.allToolPanelHosts().filter(host => host !== current && host.bar).forEach(host => host.closeSideBar());
    },
    renderSideBarPanel(){
      this.allToolPanelHosts().forEach(host => {
        host.updateSideBarBadges();
        host.renderSideBarPanel();
      });
    },
    destroyToolPanels(){
      const me = this;

      me.sideBarHosts?.forEach(host => host.destroy());
      me.sideBarHosts?.clear();
    },
    refreshGridTools(full = true){
      const me = this;

      me.allToolPanelHosts().forEach(host => {
        host.updateSideBarBadges();
        host.queueSideBarRefresh(full || host.sideBarActive === 'columns');
      });
      me.refreshBars?.();
    }
  };

  Object.assign(Grid.prototype, GridMixinSideBar);

  // Native methods and UI share the same state.
  const partial = [
    'filter', 'clearFilter', 'hideColumn', 'showColumn', 'sort', 'clearSort'
  ];

  const statusOnly = [
    'expand', 'collapse', 'toggleExpand', 'expandAll', 'collapseAll',
    'selectRow', 'onRowCellSelectionClick', 'onRowGroupCellSelectionClick',
    'onHeaderCheckboxSelectionClick'
  ];

  const methods = [
    'showColumn', 'hideColumn', 'moveColumn', 'pinColumn', 'unpinColumn',
    'removeColumn', 'setColumns', 'filter', 'clearFilter', 'reConfigRowGroups',
    'sort', 'clearSort', 'setData', 'add', 'remove', 'expand', 'collapse',
    'toggleExpand', 'expandAll', 'collapseAll', 'selectRow',
    'onRowCellSelectionClick', 'onRowGroupCellSelectionClick',
    'onHeaderCheckboxSelectionClick', 'setById'
  ];

  for(const name of methods){
    const method = Grid.prototype[name];

    if(typeof method !== 'function') continue;

    Grid.prototype[name] = function(...args){
      const me = this;
      const result = method.apply(me, args);

      if(me.sideBarHosts?.size || me.barInstances?.size){
        if(statusOnly.includes(name)){
          me.refreshBars?.();
        } else {
          me.refreshGridTools(!partial.includes(name));
        }
      }

      return result;
    };
  }
})();

(() => {
  const {
    BAR,
    BARS_EDGE,
    BARS_LEFT,
    BARS_MIDDLE,
    BARS_RIGHT,
    BARS_SHELL,
    BARS_TOP,
    BAR_BUTTON,
    BAR_CUSTOM_ICON,
    BAR_GROUP_HOST,
    BAR_INPUT,
    BAR_ITEM,
    BAR_LABEL,
    BAR_SEARCH_STATUS,
    DUAL_DOCKS,
    SIDE_GRID_HOST,
    SIDE_TAB_LABEL
  } = Fancy.cls;

  const {
    div,
    input,
    span
  } = Fancy;

  const positions = ['top'];
  const shortcuts = {
    tbar: 'top'
  };
  const availableTools = ['columns', 'filters', 'groups', 'sorters'];
  const glyphs = {
    plus: 'M12 5v14M5 12h14',
    refresh: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 6 6'
  };
  const createBarIcon = name => {
    const spanEl = span(BAR_CUSTOM_ICON);
    spanEl.setAttribute('aria-hidden', 'true');
    if(Object.hasOwn(Fancy.svg, name)) spanEl.innerHTML = Fancy.svg[name];
    else if(glyphs[name]){
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', glyphs[name]);
      svg.append(path);
      spanEl.append(svg);
    } else spanEl.textContent = name;
    return spanEl;
  };
  const clampHeight = (n, fallback) => Number.isFinite(Number(n)) ? Math.max(28, Math.min(480, Number(n))) : fallback;
  const createElement = (tag, cls, text) => {
    const el = Fancy.newElement(tag, cls || []);

    if(text !== undefined) el.textContent = text;

    return el;
  };
  const createButton = text => {
    const el = createElement('button', BAR_BUTTON, text);
    el.type = 'button';
    return el;
  };
  const getBarItemType = item => typeof item === 'string' ? ({
    '|': 'separator',
    'side': 'spacer'
  } [item] || item) : item?.type || 'button';
  Fancy.normalizeSideBars = sideBar => {
    const result = [];
    const values = Array.isArray(sideBar) ? sideBar : [sideBar];
    for(const value of values){
      if(!value) continue;
      const config = value === true ? {} : value;
      if(typeof config !== 'object') continue;
      const position = ['left', 'right'].includes(config.position) ? config.position : 'right';
      if(result.some(entry => entry.position === position)) continue;
      result.push({
        ...config,
        position
      });
    }
    return result;
  };
  Fancy.normalizeBars = config => {
    if(config.lbar || config.rbar) throw new Error('FG-Grid: use sideBar for left and right panels (lbar/rbar removed)');
    const result = [];
    const ids = new Set();
    const add = (value, position, id) => {
      if(!value) return;
      const barConfig = Array.isArray(value) ? {
        items: value
      } : value;
      const barId = String(barConfig.id || id);
      if(ids.has(barId)) throw new Error('FG-Grid: duplicate bar id ' + barId);
      if(!positions.includes(position)) throw new Error('FG-Grid: invalid bar position ' + position);
      if(!Array.isArray(barConfig.items)) return;
      ids.add(barId);
      result.push({
        ...barConfig,
        id: barId,
        position,
        items: [...barConfig.items]
      });
    };
    for(const [id, position] of Object.entries(shortcuts)) add(config[id], position, id);
    if(Array.isArray(config.bars)) config.bars.forEach((value, i) => {
      if(value) add(value, value.position || 'top', 'bar-' + i);
    });
    return result;
  };
  Fancy.hasRowGroupBarItem = config => Fancy.normalizeBars(config).some(bar => bar.items.some(item => getBarItemType(item) === 'rowGroupBar'));
  Fancy.hasGroupTools = config => Fancy.normalizeSideBars(config.sideBar).some(s => (s.panels || availableTools).includes('groups')) ||
    Fancy.normalizeBars(config).some(bar => bar.items.some(item => ['groups', 'rowGroupBar'].includes(getBarItemType(item))));

  class BarItem {
    constructor(bar, config, index){
      const me = this;

      me.bar = bar;
      me.config = typeof config === 'string' ? {
        type: getBarItemType(config)
      } : {
        ...config
      };
      me.type = getBarItemType(config);
      me.id = String(me.config.id ?? (availableTools.includes(me.type) ? me.type : 'item-' + index));
      me.el = div([BAR_ITEM, BAR_ITEM + '-' + me.type]);
      me.el.dataset.itemId = me.id;
      if(me.config.hidden) me.hide();
    }
    hide(){
      const me = this;

      if(me.bar.toolHost?.sideBarActive === me.type) me.bar.toolHost.closeSideBar();
      me.el.hidden = true;
      return me;
    }
    show(){
      const me = this;

      me.el.hidden = false;
      return me;
    }
    disable(){
      const me = this;

      if(me.bar.toolHost?.sideBarActive === me.type) me.bar.toolHost.closeSideBar();
      me.disabled = true;
      if(me.control) me.control.disabled = true;
      if(me.findButton) me.findButton.disabled = true;
      return me;
    }
    enable(){
      const me = this;

      me.disabled = false;
      if(me.control) me.control.disabled = false;
      if(me.findButton) me.findButton.disabled = false;
      return me;
    }
    setText(text){
      const me = this;

      me.config.text = String(text);
      if(me.textEl) me.textEl.textContent = me.config.text;
      return me;
    }
    getValue(){
      return this.control?.value;
    }
    setValue(value){
      const me = this;

      if(me.control && 'value' in me.control) me.control.value = value;
      return me;
    }
  }

  class Bar {
    constructor(grid, config, mount){
      const me = this;

      me.grid = grid;
      me.id = config.id;
      me.position = config.position;
      me.config = config;
      me.definitions = config.items.filter(Boolean).map(value => me.normalizeItem(value));
      me.el = div([BAR, BAR + '-' + me.position]);
      me.el.dataset.barId = me.id;
      me.el.setAttribute('role', 'toolbar');
      me.el.setAttribute('aria-label', config.label || me.id);
      if(config.height) me.el.style.setProperty('--fg-bar-height', clampHeight(config.height, 36) + 'px');
      me.el.addEventListener('keydown', e => e.stopPropagation());
      me.mount = mount;
      mount.append(me.el);
      me.render();
    }
    normalizeItem(value){
      const me = this;

      const config = typeof value === 'string' ? {
        type: getBarItemType(value)
      } : {
        ...value
      };
      const type = getBarItemType(config);
      if(config.id === undefined) config.id = availableTools.includes(type) ? type : 'item-' + (me.nextId = (me.nextId || 0) + 1);
      return config;
    }
    render(){
      const me = this;

      const grid = me.grid;
      me.toolHost?.destroy();
      me.toolHost = null;
      me.el.replaceChildren();
      me.items = new Map();
      const toolTypes = [...new Set(me.definitions.map(getBarItemType).filter(type => availableTools.includes(type)))];
      if(toolTypes.length) me.toolHost = new Fancy.ToolPanelHost(grid, {
        position: 'top',
        panels: toolTypes,
        width: me.config.panelWidth || 286
      }, grid.sideBarEl, me);
      for(const [index, definition] of me.definitions.entries()){
        if(!definition) continue;
        const item = new BarItem(me, definition, index);
        const config = item.config;
        const type = item.type;
        if(me.items.has(item.id)) throw new Error('FG-Grid: duplicate bar item ' + item.id);
        me.items.set(item.id, item);
        if(availableTools.includes(type)){
          const controlEl = me.toolHost?.sideBarButtons?.get(type);
          if(!controlEl){
            item.el.hidden = true;
          } else {
            if(controlEl.parentElement?.classList.contains(BAR_ITEM)) throw new Error('FG-Grid: duplicate tool in bar ' + type);
            item.control = controlEl;
            item.el.append(controlEl);
            if(config.text){
              item.textEl = controlEl.querySelector(`.${SIDE_TAB_LABEL}`);
              item.textEl.textContent = config.text;
              controlEl.title = config.text;
            }
          }
        } else if(type === 'separator' || type === 'spacer'){
          item.el.setAttribute('aria-hidden', 'true');
        } else if(type === 'rowCount' || type === 'selectionCount' || type === 'text'){
          item.textEl = createElement('span', BAR_LABEL, config.text || '');
          item.el.append(item.textEl);
        } else if(type === 'rowGroupBar'){
          item.el.classList.add(BAR_GROUP_HOST);
          // The original RowGroupBar is mounted only once, after grid.render().
        } else if(type === 'search'){
          const inputEl = input(BAR_INPUT);
          inputEl.type = 'search';
          inputEl.placeholder = config.placeholder || grid.lang.find;
          inputEl.setAttribute('aria-label', config.placeholder || grid.lang.findInVisibleRows);
          const findButtonEl = createButton(grid.lang.next);
          item.findButton = findButtonEl;
          findButtonEl.title = grid.lang.findNext;
          const statusEl = span(BAR_SEARCH_STATUS);
          statusEl.setAttribute('role', 'status');
          item.control = inputEl;
          item.el.append(inputEl, findButtonEl, statusEl);
          const run = () => me.findNext(item, statusEl);
          findButtonEl.addEventListener('click', run);
          inputEl.addEventListener('keydown', e => {
            if(e.key === 'Enter'){
              e.preventDefault();
              run();
            }
          });
          inputEl.addEventListener('input', () => {
            item.lastQuery = null;
            statusEl.textContent = '';
          });
        } else if(type === 'input' || type === 'select'){
          const controlEl = createElement(type === 'select' ? 'select' : 'input', BAR_INPUT);
          if(type === 'input'){
            controlEl.type = config.inputType || 'text';
            controlEl.placeholder = config.placeholder || '';
          } else (config.options || []).forEach(option => {
            const optionConfig = typeof option === 'object' ? option : {
              value: option,
              text: option
            };
            const el = createElement('option', '', optionConfig.text ?? optionConfig.label ?? optionConfig.value);
            el.value = String(optionConfig.value);
            controlEl.append(el);
          });
          controlEl.setAttribute('aria-label', config.label || config.placeholder || item.id);
          if(config.value !== undefined) controlEl.value = config.value;
          controlEl.addEventListener('change', event => config.onChange?.({
            grid,
            bar: me,
            item,
            event,
            value: controlEl.value
          }));
          item.control = controlEl;
          item.el.append(controlEl);
        } else if(type === 'component'){
          const element = config.render?.({
            grid,
            bar: me,
            item
          });
          if(element?.nodeType === 1) item.el.append(element);
        } else {
          const controlEl = createButton('');
          if(config.icon) controlEl.append(createBarIcon(config.icon));
          const labelEl = createElement('span', '', config.text || (config.icon ? '' : type === 'button' ? grid.lang.button : type === 'toggle' ? grid.lang.toggle : type));
          if(config.text || !config.icon) controlEl.append(labelEl);
          item.textEl = labelEl;
          if(config.tooltip || config.text){
            controlEl.title = config.tooltip || config.text;
            controlEl.setAttribute('aria-label', config.tooltip || config.text);
          }
          controlEl.addEventListener('click', event => config.handler?.({
            grid,
            bar: me,
            item,
            event
          }));
          if(type === 'toggle'){
            controlEl.setAttribute('aria-pressed', String(!!config.pressed));
            controlEl.addEventListener('click', event => {
              const pressed = controlEl.getAttribute('aria-pressed') !== 'true';
              controlEl.setAttribute('aria-pressed', String(pressed));
              config.onChange?.({
                grid,
                bar: me,
                item,
                event,
                value: pressed
              });
            });
          }
          item.control = controlEl;
          item.el.append(controlEl);
        }
        if(config.disabled) item.disable();
        me.el.append(item.el);
      }
      me.refresh();
      if(grid.gridEl){
        grid.mountRowGroupBar();
        grid.syncToolPanelTabs();
      }
    }
    findNext(item, statusEl){
      const me = this;
      const grid = me.grid;
      const store = grid.store;
      const query = item.control.value.trim().toLowerCase();

      if(!query){
        statusEl.textContent = '';
        return;
      }
      const count = store.getDisplayedDataTotal();
      const start = item.lastQuery === query ? (item.lastIndex + 1) % Math.max(count, 1) : 0;
      const columns = grid.columns.filter(currentColumn => !currentColumn.hidden && currentColumn.index !== undefined && !currentColumn.$isRowGroupColumn && currentColumn.type !== 'order');
      for(let offset = 0; offset < count; offset++){
        const index = (start + offset) % count;
        const rowItem = store.getItemByRowIndex(index);
        if(!rowItem || rowItem.$isGroupRow) continue;
        const match = columns.some(currentColumn => String(currentColumn.getter ? currentColumn.getter({
          item: rowItem,
          column: currentColumn
        }) : rowItem[currentColumn.index] ?? '').toLowerCase().includes(query));
        if(!match) continue;
        const scroller = grid.scroller;
        scroller.calcMaxScrollTop();
        const top = Math.max(0, Math.min(index * grid.rowHeight, scroller.maxScrollTop));
        scroller.scrollTop = top;
        scroller.updateScrollTop();
        scroller.syncBodyScroll();
        grid.renderVisibleRows();
        grid.removeNotNeededRows();
        item.lastQuery = query;
        item.lastIndex = index;
        statusEl.textContent = grid.getLangText('rowNumber', { number: index + 1 });
        return;
      }
      statusEl.textContent = grid.lang.noMatches;
    }
    refresh(){
      const me = this;

      if(!me.grid.store) return;
      const store = me.grid.store;
      const count = store.getDataTotal();
      const displayed = store.getDisplayedDataTotal();
      me.items?.forEach(item => {
        if(item.type === 'rowCount'){
          item.textEl.textContent = me.grid.getLangText('rowCount', {
            count: displayed === count ? count.toLocaleString() : displayed.toLocaleString() + ' / ' + count.toLocaleString()
          });
        } else if(item.type === 'selectionCount'){
          const selected = store.isColumnar ? store.getSelectedCount() : store.rowGroups.length ? me.grid.getSelection().length : store.getSelectedCount();
          item.textEl.textContent = me.grid.getLangText('selectionCount', { count: selected.toLocaleString() });
        }
      });
      me.toolHost?.updateSideBarBadges();
    }
    getItem(id){
      return this.items.get(id);
    }
    add(config){
      const me = this;

      const next = me.normalizeItem(config);
      if(me.items.has(String(next.id)) || (availableTools.includes(getBarItemType(next)) && [...me.items.values()].some(item => item.type === getBarItemType(next)))) return me;
      me.definitions.push(next);
      me.render();
      return me;
    }
    remove(id){
      const me = this;

      const item = me.items.get(id);
      if(!item) return false;
      me.definitions = me.definitions.filter(definition => String(definition.id) !== String(id));
      me.render();
      return true;
    }
    hide(){
      const me = this;

      me.toolHost?.closeSideBar();
      me.el.hidden = true;
    }
    show(){
      this.el.hidden = false;
    }
    destroy(){
      const me = this;

      me.toolHost?.destroy();
      me.el.remove();
    }
  }
  /**
   * @mixin GridMixinBars
   */
  const GridMixinBars = {
    initBarsLayout(){
      const me = this;

      const bars = Fancy.normalizeBars(me);
      const sideBars = Fancy.normalizeSideBars(me.sideBar);
      me.barInstances = new Map();
      if(!bars.length && !sideBars.length) return;
      const shell = div([BARS_SHELL, 'fg-theme-' + me.theme]);
      const top = div([BARS_EDGE, BARS_TOP]);
      const middle = div(BARS_MIDDLE);
      const left = div([BARS_EDGE, BARS_LEFT]);
      const right = div([BARS_EDGE, BARS_RIGHT]);
      const host = div(SIDE_GRID_HOST);
      me.sideBarHostEl = host;
      me.sideBarEl = shell;
      me.barLayout = {
        top,
        left,
        right
      };
      if(sideBars.some(s => s.position === 'left') && sideBars.some(s => s.position === 'right')) shell.classList.add(DUAL_DOCKS);
      middle.append(left, host, right);
      shell.append(top, middle);
      me.containerEl.append(shell);
      if(sideBars.length){
        shell.style.setProperty('--fg-docks-min-width', sideBars.length * 35 + 'px');
        me.updateBarsLayout();
      }
      for(const config of bars) me.barInstances.set(config.id, new Bar(me, config, me.barLayout[config.position]));
    },
    updateBarsLayout(){
      const me = this;

      if(!me.sideBarHostEl || !me.sideBar) return;
      const pinnedWidth = me.columns.reduce((width, column) => {
        return width + (!column.hidden && column.pinned ? column.width : 0);
      }, 0);
      // Leave space for the pinned regions, scrollbar and a usable center.
      const minWidth = pinnedWidth ? Math.max(70, pinnedWidth + (me.scroller?.scrollBarWidth || 17) + 52) : 70;
      me.sideBarEl.style.setProperty('--fg-grid-min-width', Math.ceil(minWidth) + 'px');
    },
    mountRowGroupBar(){
      const me = this;

      if(!me.rowGroupBarEl) return;
      const bar = [...(me.barInstances?.values() || [])].find(bar => [...bar.items.values()].some(item => item.type === 'rowGroupBar'));
      const item = bar && [...bar.items.values()].find(item => item.type === 'rowGroupBar');
      if(item){
        if(me.rowGroupBarEl.parentElement !== item.el) item.el.append(me.rowGroupBarEl);
      } else if(me.rowGroupBarEl.parentElement !== me.gridEl) me.gridEl.prepend(me.rowGroupBarEl);
    },
    getBar(id){
      return this.barInstances?.get(id);
    },
    getBarItem(barId, itemId){
      const me = this;

      if(itemId !== undefined) return me.getBar(barId)?.getItem(itemId);
      return [...(me.barInstances?.values() || [])].map(bar => bar.getItem(barId)).find(Boolean);
    },
    showBar(id){
      this.getBar(id)?.show();
    },
    hideBar(id){
      this.getBar(id)?.hide();
    },
    openToolPanel(panel, barId = 'tbar'){
      this.getBar(barId)?.toolHost?.openSideBar(panel);
    },
    closeToolPanel(barId){
      const me = this;

      if(barId) me.getBar(barId)?.toolHost?.closeSideBar();
      else me.barInstances?.forEach(bar => bar.toolHost?.closeSideBar());
    },
    getOpenToolPanel(barId = 'tbar'){
      return this.getBar(barId)?.toolHost?.getOpenSideBarPanel() || null;
    },
    refreshBars(){
      this.barInstances?.forEach(bar => bar.refresh());
    },
    destroyBars(){
      const me = this;

      me.barInstances?.forEach(bar => bar.destroy());
      me.barInstances?.clear();
    }
  };

  Object.assign(Grid.prototype, GridMixinBars);
})();

  return Fancy;
});
