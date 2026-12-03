export interface ExportConfig {
  fileName?: string;
  sheetName?: string;
  columns: Array<{
    header: string;
    key: string;
  }>;
  data: Array<Record<string, unknown>>;
}
