import { PDFDocument } from "pdf-lib";

export const generatePage2Pdf = async (contract) => {
  const existingPdfBytes = await fetch("/pdf/page2.pdf").then((res) =>
    res.arrayBuffer(),
  );

  const pdfDoc = await PDFDocument.load(existingPdfBytes);

  const pdfBytes = await pdfDoc.save();

  const blob = new Blob([pdfBytes], {
    type: "application/pdf",
  });

  const url = URL.createObjectURL(blob);

  window.open(url);
};

export const generatePage3Pdf = async (contract) => {
  const existingPdfBytes = await fetch("/pdf/page3.pdf").then((res) =>
    res.arrayBuffer(),
  );

  const pdfDoc = await PDFDocument.load(existingPdfBytes);

  const pdfBytes = await pdfDoc.save();

  const blob = new Blob([pdfBytes], {
    type: "application/pdf",
  });

  const url = URL.createObjectURL(blob);

  window.open(url);
};
