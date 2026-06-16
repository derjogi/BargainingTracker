import csvParser from "csv-parser";
import type { RequestHandler } from "./$types";
import { Readable } from "node:stream";

export const POST: RequestHandler = async ({ request }) => {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return new Response(
      JSON.stringify({ error: "No CSV file was uploaded." }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const records: Record<string, string>[] = [];

  await new Promise<void>((resolve, reject) => {
    const stream = csvParser({
      mapHeaders: ({ header }) => header.trim(),
      mapValues: ({ value }) => String(value ?? "").trim(),
    });

    Readable.from([buffer])
      .pipe(stream)
      .on("data", (data) => {records.push(data)})
      .on("end", resolve)
      .on("error", reject);
  });

  return new Response(JSON.stringify(records), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
