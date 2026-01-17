import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "characters.json");

// GET — получить всех персонажей
export async function GET() {
    let data: any[] = [];
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf-8").trim();
        if (content) data = JSON.parse(content);
    }
    return NextResponse.json(data);
}

// POST — добавить или обновить персонажа
export async function POST(req: NextRequest) {
    const body = await req.json();
    let data: any[] = [];
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf-8").trim();
        if (content) data = JSON.parse(content);
    }

    const index = data.findIndex((c) => c.id === body.id);
    if (index >= 0) {
        // Обновляем существующего персонажа
        data[index] = body;
    } else {
        // Добавляем нового
        data.push(body);
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return NextResponse.json(body);
}

// DELETE — удалить персонажа
export async function DELETE(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "No id provided" }, { status: 400 });

    let data: any[] = [];
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf-8").trim();
        if (content) data = JSON.parse(content);
    }

    const filtered = data.filter((c) => c.id !== Number(id));
    fs.writeFileSync(filePath, JSON.stringify(filtered, null, 2));
    return NextResponse.json({ success: true });
}
