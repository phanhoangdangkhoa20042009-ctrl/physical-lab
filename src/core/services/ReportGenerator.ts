export interface ReportColumn {
    key: string;
    label: string;
    format?: (val: any) => string;
}

export class ReportGenerator {
    /**
     * Exports a flat array of objects to a CSV file.
     * @param data Array of objects (e.g., telemetry data)
     * @param columns Definition of columns and their formatting
     * @param filename Output filename
     */
    static exportCSV(data: any[], columns: ReportColumn[], filename: string = 'telemetry_export.csv') {
        if (data.length === 0) {
            console.warn('ReportGenerator: No data to export');
            alert('Không có dữ liệu để xuất!');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        
        // Add headers
        csvContent += columns.map(col => col.label).join(",") + "\n";

        // Add rows
        data.forEach(row => {
            const rowStr = columns.map(col => {
                const val = row[col.key];
                if (val === undefined || val === null) return "";
                if (col.format) return col.format(val);
                return typeof val === 'number' ? val.toFixed(3) : String(val);
            }).join(",");
            csvContent += rowStr + "\n";
        });

        // Trigger download
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
