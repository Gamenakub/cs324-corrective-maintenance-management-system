import { UserRole } from "../enum/user-role.enum";
import { UserStatus } from "../enum/user-status.enum";

export interface User {
  userId: string;
  password: string;
  name: string;
  role: UserRole;
  signPath?: string | null;
  status?: UserStatus ;
}