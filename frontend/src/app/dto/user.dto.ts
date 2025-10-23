import { UserStatus } from "../enum/user-status.enum";

export interface User {
  user_id: string;
  password: string;
  name: string;
  role: "PM" | "MM" | "MT" | "ST";
  sign_path?: string | null;
  status: UserStatus ;
}