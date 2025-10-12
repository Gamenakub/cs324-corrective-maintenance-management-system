import { UserStatus } from "../enum/user-status.enum";

export interface User {
  user_id: string;
  password: string;
  name: string;
  role: "producction-manager" | "maintenance-manager" | "maintenance-technician" | "storage";
  sign_path?: string | null;
  status: UserStatus ;
}