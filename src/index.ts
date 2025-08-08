import { Hono } from "hono";
import { PrismaClient } from "@prisma/client";

const app = new Hono();
const prisma = new PrismaClient();

// POST /diary
app.post("/diary", async (c) => {
  const { content } = await c.req.json();

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const existing = await prisma.diaryEntry.findFirst({
    where: {
      createdAt: {
        gte: new Date(`${today}T00:00:00.000Z`),
        lt: new Date(`${today}T23:59:59.999Z`),
      },
    },
  });

  if (existing) {
    return c.json({ message: "すでに今日の投稿があります。" }, 400);
  }

  const entry = await prisma.diaryEntry.create({
    data: { content },
  });

  return c.json(entry);
});

// GET /diary（今日の分）
app.get("/diary", async (c) => {
  const today = new Date().toISOString().slice(0, 10);

  const entry = await prisma.diaryEntry.findFirst({
    where: {
      createdAt: {
        gte: new Date(`${today}T00:00:00.000Z`),
        lt: new Date(`${today}T23:59:59.999Z`),
      },
    },
  });

  return c.json(entry ?? { message: "今日の投稿はまだありません。" });
});

// GET /diary/all（過去すべて）
app.get("/diary/all", async (c) => {
  const entries = await prisma.diaryEntry.findMany({
    orderBy: { createdAt: "desc" },
  });
  return c.json(entries);
});

export default app;
