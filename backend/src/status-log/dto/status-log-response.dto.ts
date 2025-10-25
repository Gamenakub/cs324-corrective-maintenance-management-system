export class StatusLogResponseDto {
  logNo: number;
  taskNo: number;
  status: string;
  datetime: Date;
  note?: string | null;
}