import * as XLSX from "xlsx";

/**
 * Downloads an Excel workbook with a specified filename.
 * Uses the native XLSX.writeFile method.
 */
export const downloadExcel = (workbook: XLSX.WorkBook, filename: string) => {
    try {
        console.log(`[v4-revert] Starting Excel download via XLSX.writeFile: ${filename}`);
        XLSX.writeFile(workbook, filename);
        console.log(`[v4-revert] Download initiated for: ${filename}`);
    } catch (error) {
        console.error("Critical error during Excel download:", error);
    }
};
