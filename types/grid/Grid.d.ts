import type { BigDataStore, ColumnarSource } from './BigDataStore';
import { Column, RenderParams, ChangeParams, CellClickParams, CellDblClickParams, RowStyle, RowClsRules } from './Column';

type SideBarPanel = 'columns' | 'filters' | 'groups' | 'sorters';
type SideBarPosition = 'left' | 'right';
type BarPosition = 'top';

interface SideBarConfig {
  panels?: SideBarPanel[];
  defaultPanel?: SideBarPanel;
  position?: SideBarPosition;
  width?: number;
}

type BarItemType = SideBarPanel | 'button' | 'toggle' | 'text' | 'input' | 'select' | 'search' | 'rowCount' | 'selectionCount' | 'rowGroupBar' | 'separator' | 'spacer' | 'component';

interface BarItemContext<TData = any> {
  grid: Grid<TData>;
  bar: BarInstance<TData>;
  item: BarItemInstance;
  event?: Event;
  value?: string | boolean;
}

interface BarItemConfig<TData = any> {
  type?: BarItemType;
  id?: string;
  text?: string;
  label?: string;
  tooltip?: string;
  icon?: string;
  hidden?: boolean;
  disabled?: boolean;
  pressed?: boolean;
  value?: string | number;
  placeholder?: string;
  inputType?: string;
  options?: Array<string | number | {value: string | number; text?: string; label?: string}>;
  handler?: (params: BarItemContext<TData>) => void;
  onChange?: (params: BarItemContext<TData>) => void;
  render?: (params: BarItemContext<TData>) => HTMLElement;
}

type BarItemDef<TData = any> = BarItemType | '|' | 'side' | BarItemConfig<TData>;

interface BarConfig<TData = any> {
  id?: string;
  label?: string;
  position?: BarPosition;
  items: BarItemDef<TData>[];
  height?: number;
  panelWidth?: number;
}

interface BarItemInstance {
  id: string;
  type: string;
  hide(): this;
  show(): this;
  disable(): this;
  enable(): this;
  setText(text: string): this;
  getValue(): string | undefined;
  setValue(value: string | number): this;
}

interface BarInstance<TData = any> {
  id: string;
  position: BarPosition;
  getItem(id: string): BarItemInstance | undefined;
  add(config: BarItemDef<TData>): this;
  remove(id: string): boolean;
  hide(): void;
  show(): void;
}

interface GridConfig<TData = any> {
  sideBar?: boolean | SideBarConfig | SideBarConfig[];
  bars?: BarConfig<TData>[];
  tbar?: BarItemDef<TData>[] | BarConfig<TData>;
  renderTo?: string | HTMLElement | null;
  filterBar?: boolean;
  defaults?: Column<TData>;
  columns: Column<TData>[];
  data?: TData[];
  store?: BigDataStore<TData>;
  cloneData?: boolean;
  width?: number;
  height?: number;
  id?: string;
  theme?: 'default' | 'air' | 'dark' | string;
  defaultColumnWidth?: number;
  headerRowHeight?: number;
  rowHeight?: number;
  rowAnimation?: boolean;
  minColumnWidth?: number;
  rowGroupType?: 'row' | 'column';
  defaultRowGroupSort?: 'asc-string' | 'desc-string' | 'asc-amount' | 'desc-amount';
  rowGroupColumn?: Column<TData>;
  rowGroupBar?: boolean;
  rowGroupExpanded?: boolean | string[] | ((groupName: string) => boolean);
  rowGroupBarSeparator?: boolean;
  rowStyle?: (params: RenderParams<TData>) => RowStyle | undefined;
  rowCls?: (params: RenderParams<TData>) => string | string[] | undefined;
  rowClsRules?: RowClsRules;
  activeCell?: boolean;
  activeRow?: boolean;
  selectingCells?: boolean;
  startEditByTyping?: boolean;
  editorEnterAction?: 'stay' | 'down' | 'right';
  flashChanges?: boolean;
  flashChangesColors?: [string, string];
  columnLines?: boolean;
  loading?: boolean | string;
  onChange?: (params: ChangeParams<TData>) => any;
  onCellClick?: (params: CellClickParams<TData>) => any;
  onCellDblClick?: (params: CellDblClickParams<TData>) => any;
  onReady?: (grid: Grid<TData>) => any;
  on?: (eventName: string, params: EventParams) => any;

  lang?: {
    group?: string;
    groupBarDragEmpty?: string;
    search?: string;
    reset?: string;
    selectAll?: string;
    loading?: string;
    columns?: string;
    filters?: string;
    groups?: string;
    sorters?: string;
    gridTools?: string;
    toolPanels?: string;
    resizeToolPanel?: string;
    closePanel?: string;
    findColumn?: string;
    noMatchingColumns?: string;
    visibleColumns?: string;
    showAll?: string;
    showMatches?: string;
    grouped?: string;
    groupBy?: string;
    addGroup?: string;
    addAnotherGroup?: string;
    chooseGroupColumn?: string;
    expandAll?: string;
    collapseAll?: string;
    groupingUnavailable?: string;
    filterBy?: string;
    addFilter?: string;
    filterPlaceholder?: string;
    filterValueFor?: string;
    invalidRegularExpression?: string;
    filterConditions?: string;
    editFilterConditions?: string;
    sortBy?: string;
    addSort?: string;
    ascending?: string;
    descending?: string;
    sortColumn?: string;
    clearAll?: string;
    moveUp?: string;
    moveDown?: string;
    moveSortUp?: string;
    moveSortDown?: string;
    removeSort?: string;
    moveGroupUp?: string;
    moveGroupDown?: string;
    removeGroup?: string;
    remove?: string;
    hiddenColumnsCount?: string;
    groupLevelsCount?: string;
    activeToolsCount?: string;
    find?: string;
    findInVisibleRows?: string;
    next?: string;
    findNext?: string;
    noMatches?: string;
    rowNumber?: string;
    rowCount?: string;
    selectionCount?: string;
    button?: string;
    toggle?: string;
    sign?: {
      clear?: string;
      list?: string;
      contains?: string;
      notContains?: string;
      equals?: string;
      notEquals?: string;
      empty?: string;
      notEmpty?: string;
      startsWith?: string;
      endsWith?: string;
      regex?: string;
      greaterThan?: string;
      lessThan?: string;
      positive?: string;
      negative?: string;
      t?: string;
      f?: string;
    }
  }
}

type Sign = '<'|'>'|'<='|'>='|'='|'!=';
type Value = string|number|boolean|undefined|null;
type FilterConditionSign = '='|'!='|'=='|'!=='|'>'|'<'|'a_'|'_a'|'regex'|'empty'|'!empty'|'+'|'-';
type FilterConditionValue = Value | (string | number | boolean)[];
type FilterCondition<TData> = {
  id: string;
  column: Column<TData>;
  value: FilterConditionValue;
  sign: FilterConditionSign;
};

type EventParams = unknown;

declare class Grid<TData = any> implements GridConfig<TData> {
  constructor(config: GridConfig<TData>);

  // Columns
  showColumn(column: Column<TData>, animate: boolean): void;
  hideColumn(column: Column<TData>, animate: boolean): void;
  removeColumn(column: Column<TData>): void;
  getColumn(index: string): Column<TData>;
  getColumnById(id: string): Column<TData>;
  setColumns(columns: Column<TData>[]): void;
  pinColumn(id: string, side?: 'left' | 'right' | null): void;
  unpinColumn(id: string): void;

  // Side bar
  openSideBar(panel?: SideBarPanel, position?: SideBarPosition): void;
  closeSideBar(position?: SideBarPosition): void;
  toggleSideBar(panel?: SideBarPanel, position?: SideBarPosition): void;
  getOpenSideBarPanel(position?: SideBarPosition): SideBarPanel | null;
  getOpenSideBarPanels(): Partial<Record<SideBarPosition, SideBarPanel | null>>;
  setSideBarWidth(width: number, position?: SideBarPosition): void;

  // Universal bars and anchored Tool Panels
  getBar(id: string): BarInstance<TData> | undefined;
  getBarItem(barId: string, itemId?: string): BarItemInstance | undefined;
  showBar(id: string): void;
  hideBar(id: string): void;
  openToolPanel(panel: SideBarPanel, barId?: string): void;
  closeToolPanel(barId?: string): void;
  getOpenToolPanel(barId?: string): SideBarPanel | null;

  // Row group configuration
  getRowGroups(): string[];
  setRowGroups(indices: string[]): boolean;

  // Data
  setData(data: TData[] | ColumnarSource): void;
  getDataRange(start?: number, count?: number): TData[];
  scrollToRow(rowIndex: number): boolean;
  setById(id: string, index: string|object, value?: Value): void;
  getItem(rowIndex: number): TData;
  getItemById(id: string): TData;
  getData(): TData[];
  getSelection(): TData[];

  remove(rows: string|TData): void;
  add(items: TData|TData[], position?: number|TData): void;

  // Sorting
  getSorters(): { column: Column<TData>; dir: 'ASC' | 'DESC' }[];
  setSorters(sorters: { column: Column<TData> | string; dir: 'ASC' | 'DESC' }[]): boolean;
  sort(column: Column<TData>, dir: 'ASC' | 'DESC', multi?: boolean): void;
  clearSort(column: Column<TData>, multi?: boolean): void;
  multiSort(column: Column<TData>, dir: 'ASC' | 'DESC'): void;

  // Filtering
  getFilterConditions(column?: Column<TData> | string): FilterCondition<TData>[];
  addFilterCondition(column: Column<TData> | string, value: FilterConditionValue, sign?: FilterConditionSign): string | null;
  setFilterCondition(id: string, column: Column<TData> | string, value: FilterConditionValue, sign?: FilterConditionSign): boolean;
  removeFilterCondition(id: string): boolean;
  filter(column: Column<TData>, value: Value, operator: Sign): void;
  clearFilter(index?: Column<TData>, sign?: Sign): void;

  // Loading
  showLoading(text?: string): void;
  hideLoading(): void;

  // Row Grouping
  expandAll(): void;
  collapseAll(): void;

  destroy(): void;

  fire(eventName: string, params?: EventParams): void;

  columns: Column<TData>[];
  data?: TData[];
  store?: BigDataStore<TData>;
  cloneData: boolean;
}

export {
  Grid,
  GridConfig,
  SideBarConfig,
  SideBarPanel,
  SideBarPosition,
  BarPosition,
  BarItemType,
  BarItemConfig,
  BarItemDef,
  BarConfig,
  BarItemInstance,
  BarInstance,
  BarItemContext,
  Column
}
