import * as XLSX from "xlsx";
import * as FileSaver from "file-saver";

/**
 * Downloads an Excel workbook with a specified filename.
 * Uses file-saver for maximum compatibility across browsers.
 */
export const downloadExcel = (workbook: XLSX.WorkBook, filename: string) => {
    try {
        console.log(`Starting Excel download: ${filename}`);

        // Write workbook to array buffer
        const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        // Create Blob
        // Force octet-stream to ensure browser treats it as a download and respects filename
        const blob = new Blob([wbout], { type: "application/octet-stream" });

        // Use file-saver to save the file
        FileSaver.saveAs(blob, filename);

        console.log(`[v2-filesaver] Download initiated for: ${filename}`);
    } catch (error) {
        console.error("Critical error during Excel download:", error);
    }
};
