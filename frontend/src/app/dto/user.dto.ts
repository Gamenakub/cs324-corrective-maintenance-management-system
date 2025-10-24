import { UserRole } from "../enum/user-role.enum";
import { UserStatus } from "../enum/user-status.enum";

export interface User {
  user_id: string;
  password: string;
  name: string;
  role: UserRole;
  sign_path?: string | null;
  status: UserStatus ;
}