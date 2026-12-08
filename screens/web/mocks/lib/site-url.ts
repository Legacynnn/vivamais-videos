export function siteUrl(path = '/'): string {
  return new URL(path, 'https://vivamais.ai').toString();
}
