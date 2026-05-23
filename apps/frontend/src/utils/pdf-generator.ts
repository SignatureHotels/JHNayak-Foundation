import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePdfBlob = async (element: HTMLElement): Promise<Blob> => {
    const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95); // High quality JPEG
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
    });

    const pdfWidth = 210;
    const pdfHeight = 297;
    const margin = 20; // Increased to 20mm for better readability

    const contentWidth = pdfWidth - (2 * margin);
    const contentHeight = pdfHeight - (2 * margin);

    const imgWidth = contentWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let page = 0;

    while (heightLeft > 0) {
        if (page > 0) {
            pdf.addPage();
        }

        const position = margin - (page * contentHeight);

        // Add the image slice
        pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight);

        // MASKING: Explicitly cover margins with white squares to prevent bleed from previous/next page slices
        pdf.setFillColor(255, 255, 255);

        // Clear Top Margin
        pdf.rect(0, 0, pdfWidth, margin, 'F');

        // Clear Bottom Margin
        pdf.rect(0, pdfHeight - margin, pdfWidth, margin, 'F');

        // Clear Side Margins (optional but safer)
        pdf.rect(0, 0, margin, pdfHeight, 'F');
        pdf.rect(pdfWidth - margin, 0, margin, pdfHeight, 'F');

        heightLeft -= contentHeight;
        page++;
    }

    const blob = pdf.output('blob') as Blob;
    // Ensure MIME is recognized by upload validators (some blobs default to octet-stream / empty).
    return blob.type === 'application/pdf'
        ? blob
        : new Blob([blob], { type: 'application/pdf' });
};
