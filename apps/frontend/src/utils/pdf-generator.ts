import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePdfBlob = async (element: HTMLElement): Promise<Blob> => {
    const canvas = await html2canvas(element, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.8);
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
    });

    const pdfWidth = 210;
    const pdfHeight = 297;
    const margin = 15; // 15mm margin on all sides

    const contentWidth = pdfWidth - (2 * margin);
    const contentHeight = pdfHeight - (2 * margin); // Printable height per page

    const imgWidth = contentWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let page = 0;

    // Add first page content
    // We place the image at (margin, margin) effectively shifting it down.
    // But for subsequent pages, we need to shift it UP by the contentHeight we've already shown.

    while (heightLeft > 0) {
        if (page > 0) {
            pdf.addPage();
        }

        const position = margin - (page * contentHeight);
        pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight);

        heightLeft -= contentHeight;
        page++;
    }

    return pdf.output('blob');
};
