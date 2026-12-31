import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';

import { Empresa } from '@features/administracion/empresas/empresasInterface';
import { IAtencion } from './atencion.interface';

@Injectable({ providedIn: 'root' })
export class RecetaIndicacionesPdfService {
  generar(atencion: IAtencion, empresa: Empresa | null): Blob {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const pageHeight = 297;
    const left = 14;
    const right = pageWidth - 14;
    const contentWidth = right - left;
    const top = 14;
    const lineColor = 90;
    const bodyBottomMargin = 44;

    const formatDateTime = (value?: string): string => {
      if (!value) return '-';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '-';
      return date.toLocaleString('es-CL');
    };

    const clinicName =
      empresa?.nombreFantasia?.trim() || empresa?.razonSocial?.trim() || 'Clínica Veterinaria';
    const companyAddress = empresa?.direccion?.trim() ?? '';
    const companyComuna = empresa?.comuna?.trim() ?? '';
    const companyCity = (empresa as Empresa & { ciudad?: string })?.ciudad?.trim() || companyComuna;
    const companyRegion = empresa?.region?.trim() ?? '';
    const addressLine = [companyAddress, companyComuna].filter(Boolean).join(', ');
    const patientName = atencion.snapshotClinico?.mascota?.nombre ?? atencion.fichaNombre ?? '-';
    const tutorName = atencion.snapshotClinico?.tutor?.nombre ?? atencion.fichaTutorNombre ?? '-';
    const tutorRun = atencion.snapshotClinico?.tutor?.rut?.trim() || '-';
    const professionalName = atencion.snapshotClinico?.profesional?.nombre ?? '-';
    const hasRecetas = (atencion.recetas ?? []).length > 0;
    const ensureSpace = (height: number) => {
      if (height + bodyBottomMargin + top < pageHeight) return;
      if (y + height > pageHeight - bodyBottomMargin) {
        doc.addPage();
        y = top + 8;
      }
    };

    doc.setDrawColor(170);
    doc.setLineWidth(0.6);
    doc.circle(left + 15, top + 11, 10, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(50);
    doc.text('LOGO', left + 10.6, top + 12.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(clinicName, left + 32, top + 6.3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.text('Veterinaria', left + 32, top + 10.8);
    if (addressLine) doc.text(addressLine, left + 32, top + 16.5);
    if (companyCity) doc.text(companyCity, left + 32, top + 20.3);
    if (companyRegion) doc.text(companyRegion, left + 32, top + 24.1);
    let headerInfoBottomY = top + 24.1;
    if (empresa?.telefono) {
      const locationLines = [addressLine, companyCity, companyRegion].filter(Boolean).length;
      const phoneY = top + 16.5 + locationLines * 3.8 + 1.1;
      doc.text(`Teléfono: ${empresa.telefono}`, left + 32, phoneY);
      headerInfoBottomY = phoneY;
    }
    if (empresa?.emailEmpresa?.trim()) {
      const emailY = headerInfoBottomY + 3.8;
      doc.text(`Correo: ${empresa.emailEmpresa.trim()}`, left + 32, emailY);
      headerInfoBottomY = emailY;
    }

    const metaLines = [
      `Fecha: ${formatDateTime(atencion.fechaAtencion)}`,
      `Tutor: ${tutorName}`,
      `Run Tutor: ${tutorRun}`,
      `Paciente: ${patientName}`,
      `Profesional: ${professionalName}`,
    ];
    const boxW = 70;
    const boxX = right - boxW;
    const boxY = top + 1.2;
    const boxTextWidth = boxW - 6;
    const boxLineHeight = 3.5;
    const boxLineGap = 0.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    const wrappedMetaLines = metaLines.map((metaLine) =>
      doc.splitTextToSize(metaLine, boxTextWidth),
    );
    const textHeight = wrappedMetaLines.reduce(
      (acc, lines) => acc + lines.length * boxLineHeight + boxLineGap,
      0,
    );
    const boxH = Math.max(34, textHeight + 5.5);
    doc.setDrawColor(225);
    doc.setLineWidth(1);
    doc.line(boxX + boxW + 0.9, boxY + 1.5, boxX + boxW + 0.9, boxY + boxH + 1.4);
    doc.line(boxX + boxW + 1.6, boxY + 2.2, boxX + boxW + 1.6, boxY + boxH + 2.1);
    doc.line(boxX + 1.6, boxY + boxH + 0.8, boxX + boxW + 1.6, boxY + boxH + 0.8);
    doc.line(boxX + 2.2, boxY + boxH + 1.5, boxX + boxW + 2.2, boxY + boxH + 1.5);
    doc.setLineWidth(0.6);
    doc.setDrawColor(165);
    doc.rect(boxX, boxY, boxW, boxH);
    let boxTextY = boxY + 4.1;
    wrappedMetaLines.forEach((lines) => {
      doc.text(lines, boxX + 3, boxTextY);
      boxTextY += lines.length * boxLineHeight + boxLineGap;
    });

    const dividerY = Math.max(top + 38, headerInfoBottomY + 5, boxY + boxH + 3);
    doc.setDrawColor(lineColor);
    doc.line(left, dividerY, right, dividerY);

    let y = dividerY + 8;
    const bodyTitle = hasRecetas ? 'RECETA' : 'INDICACIONES';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(0);
    doc.text(bodyTitle, pageWidth / 2, y, { align: 'center' });
    y += 7;

    const printParagraph = (text: string) => {
      ensureSpace(14);
      const lines = doc.splitTextToSize(text.trim() || 'No informado.', contentWidth);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(lines, left, y);
      y += lines.length * 4.6 + 2.2;
    };

    const motivoTexto = (atencion.motivo ?? '').trim() || 'No informado';
    const diagnosticoTexto = (atencion.diagnostico ?? '').trim() || 'No informado';
    const detalleWidth = contentWidth - 34;
    const motivoLines = doc.splitTextToSize(motivoTexto, detalleWidth);
    const diagnosticoLines = doc.splitTextToSize(diagnosticoTexto, detalleWidth);
    const resumenLineHeight = 4;
    const resumenGap = 1.4;
    const resumenHeight = Math.max(
      20,
      6 + motivoLines.length * resumenLineHeight + diagnosticoLines.length * resumenLineHeight + 5.2,
    );
    ensureSpace(resumenHeight + 4);
    doc.setFillColor(250, 250, 250);
    doc.setDrawColor(225);
    doc.roundedRect(left, y - 4.8, contentWidth, resumenHeight, 1.6, 1.6, 'FD');
    let resumenY = y;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(95);
    doc.setFontSize(8);
    doc.text('MOTIVO', left + 4, resumenY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(25);
    doc.setFontSize(9);
    doc.text(motivoLines, left + 30, resumenY);
    resumenY += Math.max(4.4, motivoLines.length * resumenLineHeight + resumenGap);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(95);
    doc.setFontSize(8);
    doc.text('DIAGNÓSTICO', left + 4, resumenY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(25);
    doc.setFontSize(9);
    doc.text(diagnosticoLines, left + 30, resumenY);
    y = y - 4.8 + resumenHeight + 6.8;
    doc.setTextColor(0);

    const recetas = atencion.recetas ?? [];
    if (recetas.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('Detalle de receta:', left, y);
      y += 5.2;

      recetas.forEach((item, index) => {
        const medicamento = item.medicamento?.trim() || 'Medicamento';
        const dosis = item.dosis?.trim() || '-';
        const frecuencia = item.frecuencia?.trim() || '-';
        const duracion = `${item.duracionDias ?? 0} día(s)`;
        const plan = `Dosis: ${dosis}   |   Frecuencia: ${frecuencia}   |   Duración: ${duracion}`;
        const planLines = doc.splitTextToSize(plan, contentWidth - 8);

        ensureSpace(10 + planLines.length * 4.4);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.2);
        doc.text(`${index + 1}. ${medicamento}`, left, y);
        y += 4.8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.4);
        doc.text(planLines, left + 4, y);
        y += planLines.length * 4.4 + 3.2;
      });
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('Sin medicamentos prescritos.', left, y);
      y += 6;
    }

    y += 2.8;
    doc.setFont('helvetica', 'bold');
    doc.text('Indicaciones:', left, y);
    y += 5;
    printParagraph(atencion.tratamiento ?? '');

    const signLineY = Math.max(y + 24, pageHeight - 43);
    const signCenterX = pageWidth / 2;
    const signLineWidth = 82;
    doc.setDrawColor(150);
    doc.line(signCenterX - signLineWidth / 2, signLineY, signCenterX + signLineWidth / 2, signLineY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(85);
    doc.text('Firma y timbre profesional', signCenterX, signLineY + 4.2, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.9);
    doc.text(professionalName, signCenterX, signLineY + 8.6, { align: 'center' });

    const footerY = pageHeight - 20;
    doc.setDrawColor(170);
    doc.line(left, footerY - 5.2, right, footerY - 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.setFontSize(8.2);
    doc.text(
      'NO OLVIDE RESERVAR HORA PARA CONSULTAS Y CONTROLES CON ANTICIPACIÓN',
      pageWidth / 2,
      footerY,
      { align: 'center' },
    );

    return doc.output('blob');
  }
}
