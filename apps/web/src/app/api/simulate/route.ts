import { NextResponse } from "next/server";
import { simulateTx } from "@/server/simulator";

export async function POST(req: Request) {
  try {
    const { to, value, data, from, gasLimit } = await req.json();

    if (!to || !from) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await simulateTx(
      { to, value: value || "0", data: data || "0x", gasLimit: gasLimit || "150000", humanReadable: {} },
      from
    );

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Simulation failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
