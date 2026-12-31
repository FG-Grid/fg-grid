import { Grid } from './Grid';

export interface RenderParams<TData = any> {
  item: TData;
  column: Column<TData>;
  rowIndex: number;
  columnIndex: number;
  value: string | number | unknown;
  cell: HTMLDivElement;
}

export interface ChangeParams<TData = any> {
  item: TData;
  id: string;
  key: string;
  oldValue: string | number | unknown;
  value: string | number | unknown;
}

export interface CellClickParams<TData = any> {
  item: TData;
  column: Column<TData>;
  rowIndex: number;
  columnIndex: number;
  value: string | number | unknown;
  event: MouseEvent;
}

export interface CellDblClickParams<TData = any>
  extends CellClickParams<TData> {}

type Currencies =
  | 'AUD'
  | 'CAD'
  | 'CHF'
  | 'CNY'
  | 'EUR'
  | 'GBP'
  | 'INR'
  | 'JPY'
  | 'KRW'
  | 'KZT'
  | 'NOK'
  | 'PLN'
  | 'RUB'
  | 'SEK'
  | 'TRY'
  | 'USD';

export interface FormatParams<TData = any> extends RenderParams<TData> {
  currency?: Currencies;
  minDecimal?: number;
  maxDecimal?: number;
}

export interface GetterParams<TData = any> {
  item: TData;
}

export interface SetterParams<TData = any> {
  item: TData;
}

export interface CellStyle {
  [cssProperty: string]: string | number;
}

export interface CellStyleFn<TData = any> {
  (params: RenderParams<TData>): CellStyle | null | void;
}

export interface CellClsRules<TData = any> {
  [cssClassName: string]: ((params: RenderParams<TData>) => boolean);
}

export interface CellClsFn<TData = any> {
  (params: RenderParams<TData>): string | string[] | null | void;
}

export interface RowStyle {
  [cssProperty: string]: string | number;
}

export interface RowClsRules<TData = any> {
  [cssClassName: string]: ((params: RenderParams<TData>) => boolean);
}

export interface Column<TData = any> {
  sideBar?: boolean;
  sortable?: boolean;
  resizable?: boolean;
  draggable?: boolean;
  pinned?: 'left' | 'right' | null;
  hidden?: boolean;
  index?: keyof TData;
  dataIndex?: boolean;
  id?: string;
  filter?: boolean | {
    defaultFilter?: 'list' | string;
    list?: boolean;
    items?: {
      value: string;
      text: string;
    }[];
  };
  menu?: boolean;
  menuVisibility?: 'hover' | 'always';
  align?: 'left' | 'center' | 'right';
  headerAlign?: 'left' | 'center' | 'right';
  type?: 'string' | 'number' | 'date' | 'boolean' | 'currency' | 'order';
  title?: string;
  sticky?: boolean;
  editable?: boolean;
  rowGroupable?: boolean;
  rowGroup?: boolean;
  rowGroupOrder?: number;
  /** Child column definitions. Groups may contain further groups at arbitrary depth. */
  children?: Column<TData>[];

  checkboxSelection?: boolean;
  headerCheckboxSelection?: boolean;

  maxWidth?: number;
  minWidth?: number;
  width?: number;
  flex?: number;

  minListWidth?: number;

  render?(params: RenderParams<TData>, grid: Grid<TData>): string|void;
  cellStyle?: CellStyle | CellStyleFn<TData>;
  cellClsRules?: CellClsRules<TData>;
  cellCls?: string | string[] | CellClsFn<TData>;

  format?(params: FormatParams<TData>): string;
  currency?: Currencies;
  minDecimal?: number;
  maxDecimal?: number;

  getter?(params: GetterParams<TData>): string;

  setter?(params: SetterParams<TData>): string|number|undefined|null|object;

  agFn?: 'sum' | 'avg' | 'min' | 'max' | ((params: unknown) => number | string);

  editor?: {
    type: 'combo' | string;
    disabled?: boolean;
    typing?: boolean;
    leftListRender?: (params: {
      item: {
        value: string;
        text: string;
      }
    }) => string
    items?: {
      value: string;
      text: string;
    }[];
  }
}
