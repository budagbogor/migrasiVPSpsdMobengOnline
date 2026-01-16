import * as XLSX from "xlsx";
import * as FileSaver from "file-saver";

/**
 * Downloads an Excel workbook with a specified filename.
 * Uses file-saver with application/octet-stream to force download in Chrome.
 */
export const downloadExcel = (workbook: XLSX.WorkBook, filename: string) => {
    try {
        console.log(`[v5-fix] Starting Excel download: ${filename}`);

        // Write workbook to array buffer
        const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        // Force octet-stream to bypass some browser extension interceptors
        const blob = new Blob([wbout], { type: "application/octet-stream" });

        // Use file-saver
        FileSaver.saveAs(blob, filename);

        console.log(`[v5-fix] Download initiated for: ${filename}`);
    } catch (error) {
        console.error("Critical error during Excel download:", error);
    }
};
