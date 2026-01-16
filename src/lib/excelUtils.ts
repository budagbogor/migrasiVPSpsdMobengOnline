import * as XLSX from "xlsx";

/**
 * Downloads an Excel workbook with a specified filename.
 * Uses the native XLSX.writeFile method for maximum compatibility.
 */
export const downloadExcel = (workbook: XLSX.WorkBook, filename: string) => {
    try {
        console.log(`Starting Excel download: ${filename}`);

        // Write workbook to array buffer
        const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        // Create Blob
        const blob = new Blob([wbout], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        anchor.style.display = "none";
        document.body.appendChild(anchor);

        // Trigger download
        anchor.click();

        // Cleanup
        document.body.removeChild(anchor);
        window.URL.revokeObjectURL(url);

        console.log(`Download initiated for: ${filename}`);
    } catch (error) {
        console.error("Critical error during Excel download:", error);
    }
};
