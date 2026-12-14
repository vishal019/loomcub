import { NextResponse } from "next/server";
import { checkPincodeServiceability } from "@/lib/shiprocket";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code") || "";
  const result = await checkPincodeServiceability(code);
  return NextResponse.json(result);
}
