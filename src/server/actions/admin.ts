"use server";

import { z } from "zod";
import { moderateResource } from "@/server/actions/resource";
import { ResourceStatus } from "@prisma/client";

export async function approveResource(formData: FormData) {
  const id = z.string().parse(formData.get("id"));
  await moderateResource(id, ResourceStatus.APPROVED);
}

export async function rejectResource(formData: FormData) {
  const id = z.string().parse(formData.get("id"));
  await moderateResource(id, ResourceStatus.REJECTED);
}
