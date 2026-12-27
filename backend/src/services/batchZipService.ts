import { PassThrough } from 'stream';
import { ZipArchive } from 'archiver';
import { deduplicateFilename } from './namingService';

export interface ZipEntryInput {
  filename: string;
  buffer: Buffer;
}

export async function createZipBuffer(entries: ZipEntryInput[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const archive = new ZipArchive({ zlib: { level: 6 } });
    const stream = new PassThrough();
    const chunks: Buffer[] = [];

    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
    archive.on('error', reject);

    archive.pipe(stream);

    const seen = new Map<string, number>();
    for (const entry of entries) {
      const name = deduplicateFilename(entry.filename, seen);
      archive.append(entry.buffer, { name });
    }

    void archive.finalize();
  });
}
