import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import toast from "react-hot-toast";

export const handleExport = (
  type,
  data,
  fileName = "Report"
) => {
  try {
    switch (type) {
      case "excel": {
        const worksheet =
          XLSX.utils.json_to_sheet(data);

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          fileName
        );

        const excelBuffer =
          XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
          });

        const blob = new Blob(
          [excelBuffer],
          {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
          }
        );

        saveAs(
          blob,
          `${fileName}.xlsx`
        );

        toast.success("Excel exported successfully");
        break;
      }

      case "csv": {
        const worksheet =
          XLSX.utils.json_to_sheet(data);

        const csv =
          XLSX.utils.sheet_to_csv(
            worksheet
          );

        const blob = new Blob(
          [csv],
          {
            type: "text/csv;charset=utf-8;",
          }
        );

        saveAs(
          blob,
          `${fileName}.csv`
        );

        toast.success("CSV exported successfully");
        break;
      }

      case "pdf": {
        const doc = new jsPDF();

        const headers = [
          Object.keys(data[0] || {})
        ];

        const rows = data.map(
          (item) => Object.values(item)
        );

        autoTable(doc, {
          head: headers,
          body: rows,
        });

        doc.save(
          `${fileName}.pdf`
        );

        toast.success("PDF exported successfully");
        break;
      }

      case "print": {
        const printWindow =
          window.open("", "_blank");

        const headers =
          Object.keys(data[0] || {});

        const html = `
          <html>
            <body>
              <h2>${fileName}</h2>
              <table border="1" width="100%">
                <thead>
                  <tr>
                    ${headers
                      .map(
                        (h) =>
                          `<th>${h}</th>`
                      )
                      .join("")}
                  </tr>
                </thead>

                <tbody>
                  ${data
                    .map(
                      (row) => `
                    <tr>
                      ${Object.values(row)
                        .map(
                          (v) =>
                            `<td>${v}</td>`
                        )
                        .join("")}
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>
            </body>
          </html>
        `;

        printWindow.document.write(
          html
        );

        printWindow.document.close();
        printWindow.print();

        toast.success("Print started");
        break;
      }

      default:
        toast.error(
          "Invalid export type"
        );
    }
  } catch (error) {
    console.error(error);
    toast.error("Export failed");
  }
};