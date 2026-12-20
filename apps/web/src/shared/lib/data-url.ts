export function dataUrlToBlob(url: string) {
  const [header = '', data = ''] = url.split(',');
  const type = /^data:([^;,]+)/.exec(header)?.[1] ?? 'application/octet-stream';
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type });
}
