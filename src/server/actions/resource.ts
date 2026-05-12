"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { ResourceStatus, ResourceType } from "@prisma/client";
import { getAppSession } from "@/server/auth/get-session";

const meta = z.object({
  title: z.string().min(2),
  semester: z.string(),
  subject: z.string(),
  type: z.nativeEnum(ResourceType),
  year: z.string().optional(),
  tags: z.string().optional(),
});

export async function submitResource(_p: unknown, formData: FormData) {
  const session = await getAppSession();
  if (!session) return { error: "Unauthorized" };
  const parsed = meta.safeParse({
    title: formData.get("title"),
    semester: formData.get("semester"),
    subject: formData.get("subject"),
    type: formData.get("type"),
    year: formData.get("year"),
    tags: formData.get("tags"),
  });
  if (!parsed.success) return { error: "Invalid metadata" };
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "PDF required" };
  const buf = Buffer.from(await file.arrayBuffer());
  void buf;
  const key = `uploads/${Date.now()}-${parsed.data.title.replace(/\s+/g, "-")}.pdf`;
  await prisma.resource.create({
    data: {
      title: parsed.data.title,
      semester: parsed.data.semester,
      subject: parsed.data.subject,
      type: parsed.data.type,
      year: parsed.data.year,
      tags: parsed.data.tags ? parsed.data.tags.split(",").map((t) => t.trim()) : [],
      fileKey: key,
      uploadedById: session.userId,
      status: ResourceStatus.PENDING,
    },
  });
  revalidatePath("/resources");
  revalidatePath("/admin");
  return { ok: true };
}

export async function moderateResource(id: string, status: ResourceStatus) {
  await prisma.resource.update({ where: { id }, data: { status } });
  revalidatePath("/resources");
  revalidatePath("/admin");
}
