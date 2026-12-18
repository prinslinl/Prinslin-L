import { jsPDF } from 'jspdf';
import { StudentProfile } from '../types/lab';

export interface LabReportPayload {
  profile: StudentProfile;
  experimentNumber: string;
  experimentTitle: string;
  aim: string;
  program: string;
  output: string;
  result: string;
  dateOfExperiment: string;
}

export function generateLabReportPdf(payload: LabReportPayload): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(30, 58, 138); // Deep Academic Navy #1E3A8A
  doc.rect(margin, y, maxWidth, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('FOUNDATIONS OF DATA SCIENCE LABORATORY', margin + 6, y + 9);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `Department of ${payload.profile.department || 'Computer Science and Engineering'}  |  Practical Record`,
    margin + 6,
    y + 16
  );
  y += 28;

  // Student & Experiment Metadata Table
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, maxWidth, 26, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);

  const leftX = margin + 4;
  const rightX = margin + maxWidth / 2 + 4;

  const writeMeta = (label: string, val: string, x: number, rowY: number) => {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, x, rowY);
    doc.setFont('helvetica', 'normal');
    doc.text(val || '—', x + 34, rowY);
  };

  writeMeta('Student Name', payload.profile.name, leftX, y + 7);
  writeMeta('Register No.', payload.profile.registerNumber, rightX, y + 7);
  writeMeta('Department', payload.profile.department, leftX, y + 14);
  writeMeta('Date of Exp.', payload.dateOfExperiment, rightX, y + 14);
  writeMeta('Experiment No.', payload.experimentNumber, leftX, y + 21);
  writeMeta('Semester', payload.profile.semester, rightX, y + 21);

  y += 34;

  // Experiment Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 58, 138);
  const titleLines = doc.splitTextToSize(
    `Experiment ${payload.experimentNumber}: ${payload.experimentTitle}`,
    maxWidth
  );
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6 + 4;

  const writeSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 2;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, margin + maxWidth, y);
    y += 5;
  };

  const writeBodyText = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      ensureSpace(6);
      doc.text(line, margin, y);
      y += 5;
    }
    y += 4;
  };

  const writeCodeBlock = (code: string) => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.2);
    const rawLines = (code || '').split('\n');
    const wrappedLines: string[] = [];
    for (const raw of rawLines) {
      const chunks = doc.splitTextToSize(raw || ' ', maxWidth - 8);
      wrappedLines.push(...chunks);
    }

    const lineHeight = 4.2;
    let idx = 0;
    while (idx < wrappedLines.length) {
      const availableLines = Math.max(
        3,
        Math.floor((pageHeight - 22 - y) / lineHeight)
      );
      const slice = wrappedLines.slice(idx, idx + availableLines);
      const boxHeight = slice.length * lineHeight + 6;
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, maxWidth, boxHeight, 'FD');

      doc.setTextColor(15, 23, 42);
      let lineY = y + 4.8;
      for (const l of slice) {
        doc.text(l, margin + 4, lineY);
        lineY += lineHeight;
      }
      y += boxHeight + 4;
      idx += slice.length;
      if (idx < wrappedLines.length) {
        doc.addPage();
        y = 18;
      }
    }
  };

  // Sections
  writeSectionHeading('1. AIM');
  writeBodyText(payload.aim);

  writeSectionHeading('2. PROGRAM');
  writeCodeBlock(payload.program);

  writeSectionHeading('3. OUTPUT');
  writeCodeBlock(payload.output || 'No output captured.');

  writeSectionHeading('4. RESULT');
  writeBodyText(payload.result);

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Foundations of Data Science Virtual Lab  |  ${payload.profile.registerNumber || 'CSE'}  |  Page ${p} of ${totalPages}`,
      margin,
      pageHeight - 9
    );
  }

  const safeReg = (payload.profile.registerNumber || 'Student').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`FDS_Lab_Exp${payload.experimentNumber}_${safeReg}.pdf`);
}
