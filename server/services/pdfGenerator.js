import PDFDocument from 'pdfkit';

export const generateCertificatePDF = (certData, res) => {
    // certData: { certificate_number, issued_at, score, user_id, quiz_title, full_name }

    // Create a document
    const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
        margin: 50
    });

    // Pipe its output securely
    res.setHeader('Content-disposition', `attachment; filename="${certData.certificate_number}.pdf"`);
    res.setHeader('Content-type', 'application/pdf');
    doc.pipe(res);

    // Draw background/border
    doc.lineWidth(5);
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#2ec4b6');
    doc.lineWidth(2);
    doc.rect(28, 28, doc.page.width - 56, doc.page.height - 56).stroke('#1c2541');

    doc.moveDown(2);

    // Title
    doc.font('Helvetica-Bold')
        .fontSize(45)
        .fillColor('#0b132b')
        .text('Certificate of Completion', { align: 'center' });

    doc.moveDown(1);

    // Subtitle
    doc.font('Helvetica')
        .fontSize(22)
        .fillColor('#1c2541')
        .text('This is to certify that', { align: 'center' });

    doc.moveDown(1);

    // Name
    doc.font('Helvetica-Bold')
        .fontSize(38)
        .fillColor('#f4a261')
        .text(certData.full_name, { align: 'center' });

    doc.moveDown(1);

    // Body
    doc.font('Helvetica')
        .fontSize(20)
        .fillColor('#1c2541')
        .text('has successfully completed the quiz', { align: 'center' });

    doc.moveDown(0.5);

    // Quiz Title
    doc.font('Helvetica-Bold')
        .fontSize(28)
        .fillColor('#0b132b')
        .text(`"${certData.quiz_title}"`, { align: 'center' });

    doc.moveDown(1);

    // Score
    doc.font('Helvetica-Bold')
        .fontSize(20)
        .fillColor('#22c55e')
        .text(`with a passing score of ${certData.score}%`, { align: 'center' });

    doc.moveDown(3);

    // Footer info
    const issueDate = new Date(certData.issued_at).toLocaleDateString({ year: 'numeric', month: 'long', day: 'numeric' });
    doc.font('Helvetica')
        .fontSize(14)
        .fillColor('#000000')
        .text(`Date Issued: ${issueDate}`, 50, doc.page.height - 120);

    doc.text(`Certificate No: ${certData.certificate_number}`, 50, doc.page.height - 100);

    // Authenticity Text
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    doc.fontSize(12)
        .text(`Verify authenticity at: ${appUrl}/verify/${certData.certificate_number}`,
            50, doc.page.height - 60, { align: 'center', width: doc.page.width - 100 });

    // Finalize PDF file
    doc.end();
};
