export function certificatePath(code: string) {
  return '/verify/' + encodeURIComponent(code);
}

export function certificateVerificationUrl(code: string) {
  return new URL(certificatePath(code), window.location.origin).href;
}

export function linkedInCertificateShareUrl(code: string) {
  const share = new URL('https://www.linkedin.com/sharing/share-offsite/');
  share.searchParams.set('url', certificateVerificationUrl(code));
  return share.href;
}
