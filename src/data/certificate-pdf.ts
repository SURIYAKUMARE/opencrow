import { toCanvas } from 'qrcode';
import type { PublishedCertificate } from '../types/certificate';
import { certificateVerificationUrl } from './certificate-links';

export async function downloadCertificate(certificate: PublishedCertificate) {
  const { PDFDocument } = await import('pdf-lib');
  const canvas = document.createElement('canvas');
  canvas.width = 1684;
  canvas.height = 1190;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not prepare the PDF.');
  const ctx = context;
  const verification = certificateVerificationUrl(certificate.code);
  const learning = certificate.kind === 'learning-path';
  const title = learning ? 'Certificate of completion' : 'Certificate of participation';
  const documentName = learning ? 'Technology Learning Path' : 'Hackathon Participation';
  const qr = document.createElement('canvas');
  await toCanvas(qr, verification, {
    width: 252, margin: 4, errorCorrectionLevel: 'M',
  });
  const ink = '#18121b';
  const muted = '#564b58';
  const accent = '#9e193f';
  const certificateDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(certificate.issuedAt));
  const font = 'system-ui, "Noto Sans Tamil", "Noto Sans", sans-serif';

  function text(value: string, x: number, y: number, size: number, weight: number, color: string, width = 1200) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    while (size > 12 && ctx.measureText(value).width > width) {
      size -= 1;
      ctx.font = `${weight} ${size}px ${font}`;
    }
    ctx.fillText(value, x, y);
  }

  ctx.fillStyle = '#fffafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ead4de';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, 1604, 1110);
  ctx.fillStyle = accent;
  ctx.fillRect(40, 40, 13, 1110);
  text('OPENCROW', 118, 158, 35, 750, accent);
  text(title, 118, 256, 80, 750, ink, 1410);
  text(documentName.toUpperCase(), 120, 322, 28, 700, accent);
  text('Awarded to', 120, 415, 27, 500, muted);
  text(certificate.name, 118, 506, 74, 750, ink, 1410);

  ctx.fillStyle = '#ead4de';
  ctx.fillRect(120, 556, 1444, 2);
  if (learning) {
    const count = certificate.hubs.length;
    text(`${count} technology ${count === 1 ? 'hub' : 'hubs'} completed`, 120, 622, 31, 700, ink);
    certificate.hubs.forEach((hub, index) => {
      const x = index < 8 ? 120 : 675;
      const y = 680 + (index % 8) * 39;
      text(hub, x, y, 25, 550, muted, 505);
    });
  } else {
    text('For participating in', 120, 622, 31, 650, muted);
    text(certificate.event, 120, 701, 48, 750, ink, 1050);
  }

  ctx.drawImage(qr, 1236, 598);
  text('Scan to verify', 1273, 882, 25, 650, ink, 252);
  text('Issued by OpenCrow • ' + certificateDate, 120, 1029, 23, 650, ink);
  text(verification, 120, 1080, 22, 500, muted, 1444);

  const pdf = await PDFDocument.create();
  pdf.setTitle('OpenCrow ' + documentName + ' Certificate');
  pdf.setAuthor('OpenCrow');
  pdf.setSubject(certificate.name + ' · ' + (learning ? certificate.hubs.join(', ') : certificate.event));
  const page = pdf.addPage([842, 595]);
  const picture = await pdf.embedPng(canvas.toDataURL('image/png'));
  page.drawImage(picture, { x: 0, y: 0, width: 842, height: 595 });
  const bytes = await pdf.save();
  const buffer = new Uint8Array(bytes).buffer;
  const file = URL.createObjectURL(new Blob([buffer], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = file;
  link.download = 'OpenCrow-' + documentName.replace(/ /g, '-') + '.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(file), 60000);
}
