import { BigDataStore, BigDataStoreConfig, ColumnarSource } from './grid/BigDataStore';
import { Column, RenderParams } from './grid/Column';
import { Grid, GridConfig, SideBarConfig, SideBarPanel, SideBarPosition, BarPosition, BarConfig, BarItemType, BarItemDef, BarItemConfig, BarItemInstance, BarInstance, BarItemContext } from './grid/Grid';

interface CurrencyParams {
  value: unknown;
  minDecimal?: number;
  maxDecimal?: number;
  currency?: string;
}

declare const Fancy : {
  Grid: typeof Grid;
  BigDataStore: typeof BigDataStore;
  version: string;
  cls: {
    HIDDEN: string;
    GRID: string;
    HEADER: string;
    HEADER_INNER: string;
    HEADER_INNER_CONTAINER: string;
    HEADER_CELL: string;
    HEADER_CELL_SORTABLE: string;
    HEADER_CELL_NOT_RESIZABLE: string;
    HEADER_CELL_LABEL: string;
    HEADER_CELL_TEXT: string;
    HEADER_FILTER_EL: string;
    HEADER_CELL_RESIZE: string;
    HEADER_CELL_MENU: string;
    HEADER_CELL_SELECTION: string;
    BODY: string;
    BODY_INNER: string;
    BODY_INNER_CONTAINER: string;
    COLUMN_RESIZING: string;
    COLUMN_DRAGGING: string;
    FAKE_COLUMN_CELL_DRAGGING: string;
    FAKE_COLUMN_CELL_DRAGGING_ALLOW: string;
    FAKE_COLUMN_CELL_DRAGGING_DENY: string;
    COLUMNS_MENU: string;
    COLUMNS_MENU_ITEM: string;
    COLUMNS_MENU_ITEM_TEXT: string;
    CELL: string;
    ANIMATE_CELLS_POSITION: string;
    GRID_CELLS_RIGHT_BORDER: string;
    CELL_BOOLEAN: string;
    CELL_ORDER: string;
    CELL_WRAPPER: string;
    CELL_SELECTION: string;
    ROW: string;
    ROW_ODD: string;
    ROW_EVEN: string;
    ROW_GROUP: string;
    ROW_SELECTED: string;
    ROW_GROUP_VALUE_CELL: string;
    ROW_GROUP_CELL: string;
    ROW_GROUP_CELL_SELECTION: string;
    ROW_GROUP_CELL_VALUE: string;
    ROW_GROUP_CELL_AMOUNT: string;
    ROW_GROUP_CELL_EXPANDER: string;
    ROW_GROUP_EXPANDED_CELL: string;
    ROW_ANIMATION: string;
    ROW_HOVER: string;
    ROW_GROUP_BAR: string;
    ROW_GROUP_BAR_EMPTY_TEXT: string;
    ROW_GROUP_BAR_ITEM_CONTAINER: string;
    ROW_GROUP_BAR_ITEM: string;
    ROW_GROUP_BAR_ITEM_TEXT: string;
    ROW_GROUP_BAR_ITEM_ACTIVE: string;
    FILTER_BAR: string;
    FILTER_BAR_CELL: string;
    FILTER_BAR_INNER: string;
    FILTER_BAR_INNER_CONTAINER: string;
    FILTER_INDICATOR_CONTAINER: string;
    FILTER_FIELD: string;
    FILTER_FIELD_INPUT: string;
    FILTER_FIELD_TEXT: string;
    FILTER_FIELD_SIGN: string;
    FILTER_FIELD_LIST: string;
    FILTER_FIELD_LIST_ITEM: string;
    FILTER_FIELD_LIST_ITEM_TEXT: string;
    BAR: string;
    BAR_BUTTON: string;
    BAR_CUSTOM_ICON: string;
    BAR_GROUP_HOST: string;
    BAR_INPUT: string;
    BAR_ITEM: string;
    BAR_LABEL: string;
    BAR_SEARCH_STATUS: string;
    BARS_EDGE: string;
    BARS_LEFT: string;
    BARS_MIDDLE: string;
    BARS_RIGHT: string;
    BARS_SHELL: string;
    BARS_TOP: string;
    DOCK_SIDE: string;
    DUAL_DOCKS: string;
    FILTER_MULTIPLE: string;
    LEGACY_TOP: string;
    SIDE_ACTIVE: string;
    SIDE_BUTTON: string;
    SIDE_CLOSED: string;
    SIDE_COLUMN: string;
    SIDE_COLUMN_LABEL: string;
    SIDE_CONTENT: string;
    SIDE_DOCK: string;
    SIDE_DRAGGABLE: string;
    SIDE_DROP_TARGET: string;
    SIDE_EMPTY: string;
    SIDE_FILTER_INDICATOR: string;
    SIDE_FILTER_ITEM: string;
    SIDE_FILTER_ITEM_HEADING: string;
    SIDE_FILTER_LIST: string;
    SIDE_FILTER_POPUP: string;
    SIDE_GRID_HOST: string;
    SIDE_GROUP_ACTIONS: string;
    SIDE_GROUP_ADD: string;
    SIDE_GROUP_CHOICE: string;
    SIDE_GROUP_CHOICES: string;
    SIDE_GROUP_DRAGGING: string;
    SIDE_GROUP_DROP_ACTIVE: string;
    SIDE_GROUP_GRIP: string;
    SIDE_GROUP_HINT: string;
    SIDE_GROUP_ITEM: string;
    SIDE_GROUP_LABEL: string;
    SIDE_GROUP_LIST: string;
    SIDE_GROUP_NAME: string;
    SIDE_GROUP_OPTIONS: string;
    SIDE_GROUP_PICKER: string;
    SIDE_GROUP_STATUS: string;
    SIDE_HEADING: string;
    SIDE_LAYOUT: string;
    SIDE_LEFT: string;
    SIDE_MUTED: string;
    SIDE_NATIVE_FIELD: string;
    SIDE_NATIVE_FILTER_ICON: string;
    SIDE_PANEL: string;
    SIDE_RAIL: string;
    SIDE_RESIZE: string;
    SIDE_RESIZING: string;
    SIDE_SEARCH: string;
    SIDE_SORTER_ITEM: string;
    SIDE_SORTER_LIST: string;
    SIDE_SUMMARY: string;
    SIDE_TAB: string;
    SIDE_TAB_COUNT: string;
    SIDE_TAB_HAS_SETTINGS: string;
    SIDE_TAB_LABEL: string;
    SIDE_TOP: string;
    SIDE_TOP_ABOVE: string;
    TOOL_ABOVE: string;
    TOOL_LAYER: string;
    SORT_ORDER: string;
    SORT_ASC: string;
    SORT_DESC: string;
    SORT_INDICATOR_CONTAINER: string;
    BODY_VERTICAL_SCROLL: string;
    BODY_VERTICAL_SCROLL_CONTAINER: string;
    BODY_VERTICAL_SCROLL_SIZE: string;
    BODY_HORIZONTAL_SCROLL: string;
    BODY_HORIZONTAL_SCROLL_CONTAINER: string;
    BODY_HORIZONTAL_SCROLL_SIZE: string;
    SCROLLBAR_INVISIBLE: string;
    INPUT_CHECKBOX: string;
    SVG_ITEM: string;
    SVG_CHEVRON_RIGHT: string;
    SVG_GROUP: string;
    SVG_DRAG: string;
    SVG_REMOVE: string;
    SVG_BLOCK: string;
  },
  svg: {
    chevronRight: string;
    group: string;
    groupCellDrag: string;
    remove: string;
    block: string;
    menu: string;
    sortAsc: string;
    sortDesc: string;
    filter: string;
  },
  render: {
    boolean(params: RenderParams): void;
    order(params: RenderParams): void;
  },
  format: {
    CURRENCY_REGIONS: {
      USD: 'en-US',
      EUR: 'de',
      GBP: 'en-gb',
      JPY: 'jp',
      CNY: 'zh-cn'
    },
    currency(params: CurrencyParams): string;
  },
  debounce(func: () => void, delay: number): void;
}

export {
  Fancy,
  Grid,
  BigDataStore,
  BigDataStoreConfig,
  ColumnarSource,
  Column,
  GridConfig,
  SideBarConfig,
  SideBarPanel,
  SideBarPosition,
  BarPosition,
  BarConfig,
  BarItemType,
  BarItemDef,
  BarItemConfig,
  BarItemInstance,
  BarInstance,
  BarItemContext,
  RenderParams
}
