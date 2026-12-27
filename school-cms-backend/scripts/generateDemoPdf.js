const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const outputDir = path.resolve(__dirname, '../../school-cms-frontend/public/documents');
fs.mkdirSync(outputDir, { recursive: true });

const documents = [
  ['school-information-guide.pdf', 'Sample School Information Guide', 'This is fictional demo information for My School. It is not an official school policy or approved document.'],
  ['admission-information-guide.pdf', 'Sample Admission Information Guide', 'This sample document explains general admission enquiry guidance only. It is not an official admission application.'],
  ['academic-calendar.pdf', 'Sample Academic Calendar', 'Fictional demonstration calendar. Replace this with the school-approved academic calendar before public use.'],
  ['activity-guidelines.pdf', 'Sample School Activity Guidelines', 'Illustrative activity guidelines for a fictional demo school. Confirm all rules with the school administration.']
];

for (const [filename, title, text] of documents) {
  const output = fs.createWriteStream(path.join(outputDir, filename));
  const doc = new PDFDocument({ size: 'A4', margin: 72 });
  doc.pipe(output);
  doc.fontSize(22).fillColor('#173B6C').text(title, { align: 'left' });
  doc.moveDown();
  doc.fontSize(11).fillColor('#B26A00').text('DEMO DOCUMENT - NOT OFFICIAL SCHOOL MATERIAL');
  doc.moveDown();
  doc.fillColor('#26364D').fontSize(12).text(text);
  doc.moveDown();
  doc.text('My School', { underline: true });
  doc.end();
}

console.log(`Generated ${documents.length} demo PDF files in ${outputDir}`);
