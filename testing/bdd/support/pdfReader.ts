/**
 * Reads a PDF as jsPDF writes it (uncompressed streams, raw RGB images, a ToUnicode map per embedded font): per page
 * the printed text, the placed images and the link areas. So a test can assert on the downloaded file itself.
 * Positions are in points from the bottom-left corner of the page.
 */
export interface PdfText {
  text: string;
  x: number;
  y: number;
}

export interface PdfImage {
  /** Resource name, e.g. `I0`: the same name on two pages is the same image object. */
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pixels: { width: number; height: number; rgb: Buffer };
}

export interface PdfLink {
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PdfPage {
  width: number;
  texts: PdfText[];
  images: PdfImage[];
  links: PdfLink[];
}

const ref = (source: string, pattern: RegExp) => Number(pattern.exec(source)?.[1]);

export async function readPdf(blob: Blob): Promise<PdfPage[]> {
  const file = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  const objects = new Map<number, string>();
  for (const match of file.matchAll(/^(\d+) 0 obj\n([\s\S]*?)\nendobj/gm)) objects.set(Number(match[1]), match[2]);
  const stream = (id: number) => /stream\r?\n([\s\S]*?)\r?\n?endstream/.exec(objects.get(id) ?? '')?.[1] ?? '';

  const all = [...objects.values()];
  const resources = all.find((o) => o.includes('/Font <<'))!;
  const named = (prefix: string) =>
    new Map([...resources.matchAll(new RegExp(`/(${prefix}\\d+) (\\d+) 0 R`, 'g'))].map((m) => [m[1], Number(m[2])]));

  const glyphs = new Map(
    [...named('F')].map(([name, id]) => {
      const toUnicode = ref(objects.get(id)!, /\/ToUnicode (\d+) 0 R/);
      const table = new Map(
        [...stream(toUnicode).matchAll(/^<([0-9a-f]{4})><([0-9a-f]{4})>$/gim)].map((m) => [m[1].toLowerCase(), String.fromCharCode(parseInt(m[2], 16))])
      );
      return [name, table] as const;
    })
  );
  const xobjects = named('I');

  const kids = /\/Kids \[([^\]]*)\]/.exec(all.find((o) => o.includes('/Type /Pages'))!)![1];
  return [...kids.matchAll(/(\d+) 0 R/g)].map(([, pageId]) => {
    const page = objects.get(Number(pageId))!;
    const content = stream(ref(page, /\/Contents (\d+) 0 R/));

    const texts: PdfText[] = [];
    let font = '';
    let at = { x: 0, y: 0 };
    for (const line of content.split('\n')) {
      let m: RegExpExecArray | null;
      if ((m = /^\/(F\d+) [\d.]+ Tf$/.exec(line))) font = m[1];
      else if ((m = /^(-?[\d.]+) (-?[\d.]+) Td$/.exec(line))) at = { x: Number(m[1]), y: Number(m[2]) };
      else if ((m = /^<([0-9a-f]*)> Tj$/i.exec(line))) {
        const codes = m[1].toLowerCase().match(/.{4}/g) ?? [];
        texts.push({ text: codes.map((code) => glyphs.get(font)!.get(code) ?? '�').join(''), ...at });
      }
    }

    const images = [...content.matchAll(/^([\d.]+) 0 0 ([\d.]+) ([\d.]+) ([\d.]+) cm\n\/(I\d+) Do$/gm)].map((m) => {
      const id = xobjects.get(m[5])!;
      return {
        name: m[5],
        width: Number(m[1]),
        height: Number(m[2]),
        x: Number(m[3]),
        y: Number(m[4]),
        pixels: {
          width: ref(objects.get(id)!, /\/Width (\d+)/),
          height: ref(objects.get(id)!, /\/Height (\d+)/),
          rgb: Buffer.from(stream(id), 'latin1'),
        },
      };
    });

    const links = [...page.matchAll(/\/Subtype \/Link \/Rect \[([^\]]*)\].*?\/URI \((.*?)\) >>/g)].map((m) => {
      const [x1, y1, x2, y2] = m[1].trim().split(/\s+/).map(Number);
      return { url: m[2], x: Math.min(x1, x2), y: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) };
    });

    return { width: Number(/\/MediaBox \[0 0 ([\d.]+)/.exec(page)![1]), texts, images, links };
  });
}
