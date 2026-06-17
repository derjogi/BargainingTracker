import csvParser from "csv-parser";
import { Readable } from "node:stream";

export async function parseCsvBuffer(
  buffer: Buffer | Uint8Array,
): Promise<Record<string, string>[]> {
  const records: Record<string, string>[] = [];

  await new Promise<void>((resolve, reject) => {
    const stream = csvParser({
      mapHeaders: ({ header }) => header.trim(),
      mapValues: ({ value }) => String(value ?? "").trim(),
    });

    Readable.from([buffer])
      .pipe(stream)
      .on("data", (data) => {
        records.push(data);
      })
      .on("end", resolve)
      .on("error", reject);
  });

  return records;
}
