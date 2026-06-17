import type { RequestHandler } from "./$types";
import { parseCsvBuffer } from "$lib/server/csv";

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
  const records = await parseCsvBuffer(buffer);

  return new Response(JSON.stringify(records), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
