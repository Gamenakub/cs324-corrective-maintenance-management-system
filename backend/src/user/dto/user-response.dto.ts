import { UserRole } from '../enum/user-role.enum';
import { UserStatus } from '../enum/user-status.enum';

export type UserResponseDto = {
  userId: string;
  name: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  signPath?: string | null;
}
