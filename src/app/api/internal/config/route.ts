import { sectionsConfig } from "@config/sections";
import { isInternalRequest } from "@/lib/internal-auth";

const NO_STORE = { "Cache-Control": "no-store" };

// Sections config for n8n. Protected by the X-Internal-Secret header.
export async function GET(request: Request) {
  if (!isInternalRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }
  return Response.json(
    { home: sectionsConfig.home, sections: sectionsConfig.sections },
    { headers: NO_STORE },
  );
}
