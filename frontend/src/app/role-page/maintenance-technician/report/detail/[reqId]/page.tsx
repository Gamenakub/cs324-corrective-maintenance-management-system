'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import MaintenanceReport, { RepairRequest } from '@/app/components/papers/maintenancereport';

import { useRepairRequestDetail } from '@/app/hooks/repair-requests/useRepairRequestDetail';
import { useRepairTaskList } from '@/app/hooks/repair-tasks/useRepairTaskList';
import { useStatusLogList } from '@/app/hooks/status-logs/useStatusLogList';
import { PageHeader } from '@/app/components/ui/page-header';

export default function Page() {
  const { reqId } = useParams<{ reqId: string }>();

  // ✅ Fetch repair request details
  const { request: requestDetail, loading: detailLoading } = useRepairRequestDetail(reqId);

  // ✅ Fetch task list for this request
  const { tasks: taskList, loading: taskLoading } = useRepairTaskList(reqId);

  // ✅ Fetch all logs for this requestId
  const { logs: allLogs, loading: logLoading, error: logError } = useStatusLogList(undefined, Number(reqId));

  console.log("TaskList:", taskList);
  // ✅ Group logs by taskNo
  const logsByTask = useMemo(() => {
    const map: Record<number, any[]> = {};
    if (Array.isArray(allLogs)) {
      allLogs.forEach((log) => {
        if (!map[log.taskNo]) map[log.taskNo] = [];
        map[log.taskNo].push(log);
      });
    }
    return map;
  }, [allLogs]);

  // ✅ Combined loading state
  if (detailLoading || taskLoading || logLoading) return <div>Loading...</div>;
  if (logError) return <div>Error loading logs: {logError}</div>;

  console.log("Request:", requestDetail, "Tasks:", taskList, "Logs grouped:", logsByTask);

  return (
    <>
        <PageHeader/> 
            <MaintenanceReport
                repairRequest={requestDetail as RepairRequest}
                tasks={taskList.map(t => ({
                ...t,
                logs: logsByTask[t.taskNo] || [],
                }))}
        />
    </>
);

}
