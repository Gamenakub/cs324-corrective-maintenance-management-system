export interface StatusLog {
    log_no: string;
    repair_id: string;
    task_no: string;
    status: string;
    timestamp: string;
    note: string | null;
}