import archiver from 'archiver';
import { PassThrough } from 'stream';

export interface ZipEntryInput {
  filename: string;
  buffer: Buffer;
}

export async function createZipBuffer(entries: ZipEntryInput[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 6 } });
    const stream = new PassThrough();
    const chunks: Buffer[] = [];

    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
    archive.on('error', reject);

    archive.pipe(stream);

    const seen = new Map<string, number>();
    for (const entry of entries) {
      let name = entry.filename;
      const count = seen.get(name) || 0;
      if (count > 0) {
        const dotIdx = name.lastIndexOf('.');
        name =
          dotIdx > 0
            ? `${name.slice(0, dotIdx)}_${count}${name.slice(dotIdx)}`
            : `${name}_${count}`;
      }
      seen.set(entry.filename, count + 1);
      archive.append(entry.buffer, { name });
    }

    void archive.finalize();
  });
}
