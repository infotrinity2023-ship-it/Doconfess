import { categoryCounts, countryCounts } from "@/lib/queries";
import { errorResponse, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, countries] = await Promise.all([categoryCounts(), countryCounts()]);
    return json({ categories, countries });
  } catch (error) {
    return errorResponse(error);
  }
}
