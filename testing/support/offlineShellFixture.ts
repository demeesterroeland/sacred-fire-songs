/** What the server has for the offline shell (Story 4.3.5, #361): the page and, one after the other, what it needs. */
export const SHELL_FILES: Record<string, string> = {
  '/offline-shell':
    '<html><head><link rel="stylesheet" href="/_next/static/chunks/style.css"/></head>' +
    '<body><script src="/_next/static/chunks/main.js"></script>' +
    '<script>self.__next_f.push([1,"I[1,[\\"/_next/static/chunks/main.js\\"],\\"default\\"]"])</script></body></html>',
  '/_next/static/chunks/main.js': 'load(["static/chunks/lazy.js"])',
  '/_next/static/chunks/lazy.js': 'export default 1',
  '/_next/static/chunks/style.css': '@font-face{src:url(../media/font.woff2)format("woff2")}',
  '/_next/static/media/font.woff2': 'font',
};
