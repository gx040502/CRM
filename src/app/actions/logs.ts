import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BusinessUnit, LogAction } from "@/lib/types/prisma";
import { buildLogMessage } from "@/lib/utils";

export async function getLogList(businessUnit: BusinessUnit) {
  try {
    const logs = await prisma.log.findMany({
      where: { user: { businessUnit } },
    });

    return logs;
  } catch (error) {
    console.error("Error fetching logs:", error);
    return [];
  }
}
export type LogList = NonNullable<Awaited<ReturnType<typeof getLogList>>>;

export async function logEvent(
  action: LogAction,
  entityType: string,
  entityId: string,
  message?: string,
) {
  const user = await requireAuth();

  const logMessage = message ?? buildLogMessage(action, entityType, user.username);

  try {
    await prisma.log.create({
      data: {
        action,
        entityType,
        entityId,
        message: logMessage,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error fetching companies:", error);
  }
}
