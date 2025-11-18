import { ViewType } from "@/types/enums/view-type";

export interface UserPreferences {
  layouts?: Record<string, ViewType>;
  theme?: "light" | "dark" | "system";
  [key: string]: unknown;
}
