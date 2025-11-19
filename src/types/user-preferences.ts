import { ViewTypeEnum } from "@/types/enums/view-type";

export interface UserPreferences {
  layouts?: Record<string, ViewTypeEnum>;
  theme?: "light" | "dark" | "system";
  [key: string]: unknown;
}
