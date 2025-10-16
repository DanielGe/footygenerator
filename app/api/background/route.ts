import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const rembgUrl = process.env.REM_BGF_SERVICE_URL;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 });
  }

  if (!rembgUrl) {
    const buffer = await file.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": file.type || "image/png"
      }
    });
  }

  const response = await fetch(rembgUrl, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Background removal failed" }, { status: 502 });
  }

  const arrayBuffer = await response.arrayBuffer();

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/png"
    }
  });
}
