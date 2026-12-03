import { Injectable } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ExportConfig } from '../models/export-config';

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private gotFileName(base: string, ext:string): string {
    const now = new Date();
    const date=now.toLocaleDateString('en-GB',{
      day:'2-digit',
      month:'short',
      year:'numeric'
    });

    const time=now.toLocaleTimeString('en-GB',{
      hour:'2-digit',
      minute:'2-digit',
      second:'2-digit'
    }).replace(/:/g,'-');
    return `${base}_${date}_${time}.${ext}`;
  }
  constructor() { }

  exportToExcel(config:ExportConfig): void {
    const fileName = new ExcelJS.Workbook();
    const ws= fileName.addWorksheet(config.sheetName || 'Sheet1');
    const headers=config.columns.map(col=>col.header);
    const headerRow=ws.addRow(headers);

    headerRow.eachCell((cell:any)=>{
      cell.font={bold:true};
    });
    
    config.data.forEach((item,index)=>{
      const rawData= config.columns.map(col=>{
        if (col.key==='serialNo'){
          return index+1;
        }
        return item[col.key];
      });
      ws.addRow(rawData);
    });

    ws.columns.forEach((column:any)=>{
      if(!column) return;
      let maxLength= 0
      column.eachCell({includeEmpty:true},(cell:any)=>{
        const cellValue=cell.value ? cell.value.toString() : '';
        maxLength=Math.max(maxLength,cellValue.length);
      });
      column.width=maxLength+2;
    });

    fileName.xlsx.writeBuffer().then((data:any)=>{
      const blob=new Blob([data],{
        type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      saveAs(blob,this.gotFileName(config.fileName || 'export','xlsx'));
      }
    )}

    exportToCsv(config:ExportConfig): void {
      const headers=config.columns.map(col=>col.header).join(',');
      const csvRows=config.data.map((item,index)=>{
        config.columns.map(col=>{
        const value=col.key==='serialNo' ? index+1 : item[col.key];
        return `"${value ?? ' '}"`;
      }).join(',');
    });

    const csvContent=[headers,...csvRows].join('\n');
    const blob=new Blob([csvContent],{type:'text/csv:charset=utf-8'});
    saveAs(blob,this.gotFileName(config.fileName || 'export','csv'));
  }

  exportToPdf(config:ExportConfig): void {
    const doc=new jsPDF();
    const headers=config.columns.map(col=>col.header);
    const rows: (string | number)[][] = config.data.map((item,index)=>{
      return config.columns.map(col=> {
        if (col.key === 'serialNo') {
          return index + 1;
        }
        const value = item[col.key];
        return value == null ? '' : String(value);
      });
    });

      autoTable(doc,{
        head: [headers],
        body: rows,
      });
      doc.save(this.gotFileName(config.fileName || 'export','pdf'));
    };
}
