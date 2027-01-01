import type { Column } from './Column';
type NumericArray = Uint8Array | Uint8ClampedArray | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array;
type Scalar = string | number | boolean | null | undefined;
export interface ColumnarSource {
  length: number;
  columns: Record<string, NumericArray | { values: NumericArray; dictionary?: Scalar[]; nulls?: Uint8Array } | (string | number)[]>;
  takeOwnership?: boolean;
}
export interface BigDataStoreConfig<TData = any> {
  data?: TData[] | ColumnarSource;
  columns?: Column<TData>[];
  dataIndexes?: Record<string, unknown>;
  rowGroups?: string[];
  aggregations?: {index: string; fn: string | ((values: Scalar[]) => unknown)}[];
  defaultRowGroupSort?: 'asc-string' | 'desc-string' | 'asc-amount' | 'desc-amount';
  rowGroupExpanded?: boolean | string[] | ((group: string) => boolean);
  onChange?: (event: {id:string; key:string; value:Scalar; oldValue:Scalar; item:TData}) => void;
}
export declare class BigDataStore<TData = any> {
  constructor(config?: BigDataStoreConfig<TData>);
  readonly isColumnar: true;
  readonly rowCount: number;
  readonly displayedRowCount: number;
  readonly memoryBytes: number;
  setData(data:TData[] | ColumnarSource): void;
  getDataTotal(): number;
  getDisplayedDataTotal(): number;
  getItemByRowIndex(index:number): TData | undefined;
  getItemById(id:string | number): TData | undefined;
  getRowIndexById(id:string | number): number | undefined;
  getDataRange(start?:number,count?:number): TData[];
  getData(): TData[];
  getColumnData(column:Column<TData> | string): Scalar[] | false;
  getUniqueColumnData(column:Column<TData> | string): Scalar[];
  sort(column:Column<TData> | string, dir?:'ASC'|'DESC',multi?:boolean):void;
  setSorters(sorters:{column:Column<TData>|string;dir:'ASC'|'DESC'}[]):void;
  clearSort(column?:Column<TData>|string,multi?:boolean):void;
  filter(column:Column<TData>|string,value:Scalar|Scalar[],sign?:string,replace?:boolean):void;
  clearFilter(column?:Column<TData>|string,sign?:string):void;
  reConfigRowGroups(groups:string[]):void;
  expandAll():void;
  collapseAll():void;
  setById(id:string|number,index:string|Record<string,Scalar>,value?:Scalar): TData | false;
  add(items:TData|TData[],position?:number|TData):void;
  remove(rows:TData|TData[]|string|number|(string|number)[]):void;
  selectAll(value?:boolean):void;
  getSelectedCount():number;
  getSelection():TData[];
  destroy():void;
}
