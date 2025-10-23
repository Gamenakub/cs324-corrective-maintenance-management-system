import { UserRole } from "../enum/user-role.enum";
import { UserStatus } from "../enum/user-status.enum";

export class UpdateUserDto {
  name?: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
  signPath?: string | null;
}