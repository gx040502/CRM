import { TaskStatus } from "@/types/enums/task-status";
import { usersData } from "./usersData";

export const dealsData = [
  {
    id: 1,
    name: "ASPL Web Revamp",
    stage: TaskStatus.IN_PROGRESS,
    expectedValue: 20000,
    actualValue: null,
    closeDate: new Date("2025-12-15"),
    users: [usersData[0]],
  },
  {
    id: 2,
    name: "PixeVision App Design",
    stage: TaskStatus.PLANNING,
    expectedValue: 15000,
    actualValue: null,
    closeDate: new Date("2025-11-30"),
    users: [usersData[1]],
  },
  {
    id: 3,
    name: "OpenRE Integration",
    stage: TaskStatus.COMPLETED,
    expectedValue: 30000,
    actualValue: 30000,
    closeDate: new Date("2025-09-15"),
    users: [usersData[0], usersData[1]],
  },
  {
    id: 4,
    name: "NextGen Consultancy",
    stage: TaskStatus.CANCELLED,
    expectedValue: 12000,
    actualValue: 0,
    closeDate: new Date("2025-08-20"),
    users: [usersData[1]],
  },
];
