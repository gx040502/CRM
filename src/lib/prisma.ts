import { NodeEnvEnum } from "@/types/enums/node-env";
import { PrismaClient } from "@prisma/client";
import { withAccelerate } from "@prisma/extension-accelerate";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient;
};

const prisma = globalForPrisma.prisma || new PrismaClient().$extends(withAccelerate());

if (process.env.NODE_ENV !== NodeEnvEnum.PRODUCTION) globalForPrisma.prisma = prisma;

export default prisma;
