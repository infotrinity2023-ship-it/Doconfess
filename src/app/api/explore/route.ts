import { categoryCounts, countryCounts, typeCounts } from "@/lib/queries";
import { errorResponse, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, countries, types] = await Promise.all([categoryCounts(), countryCounts(), typeCounts()]);
    return json({ categories, countries, types });
  } catch (error) {
    return errorResponse(error);
  }
}
