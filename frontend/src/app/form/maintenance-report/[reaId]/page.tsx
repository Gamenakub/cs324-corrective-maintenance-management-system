'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
// import MaintenanceReport from '@/app/components/papers/maintenancereport';

import { useRepairRequestDetail } from '@/app/hooks/repair-requests/useRepairRequestDetail';
import { useRepairTaskList } from '@/app/hooks/repair-tasks/useRepairTaskList';
import { useStatusLogList } from '@/app/hooks/status-logs/useStatusLogList';

export default function Page() {
  const { reqId } = useParams<{ reqId: string }>();
  const { request: requestDetail, machines, loading: detailLoading } = useRepairRequestDetail(reqId);
  const { tasks: taskList, loading: taskLoading } = useRepairTaskList(reqId);
  const [logsByTask, setLogsByTask] = useState<Record<number, any[]>>({});
  console.log("Request:",requestDetail, "Tasks:", taskList, "Logs:", logsByTask)
  useEffect(() => {
    if (!taskList.length) return;
    Promise.all(
      taskList.map(async (task) => {
        const { logs } = await useStatusLogList(task.taskNo);
        return { taskNo: task.taskNo, logs };
      })
    ).then((results) => {
      const map: Record<number, any[]> = {};
      results.forEach(({ taskNo, logs }) => (map[taskNo] = logs));
      setLogsByTask(map);
    });
  }, [taskList]);
  console.log("Request:",requestDetail, "Tasks:", taskList, "Logs:", logsByTask)
  if (detailLoading || taskLoading) return <div>Loading...</div>;
  const reportData = {
    id: requestDetail?.repairRequestId,
    requester: requestDetail?.requestedBy,
    operator: requestDetail?.requestTo,
    department: requestDetail?.status,
    date: requestDetail?.requestDate,
    description: requestDetail?.machine,
    requestDocs: requestDetail?.machine || [],
    tasks: taskList.map((task) => ({
      ...task,
      logs: logsByTask[task.taskNo] || [],
    })),
  };

// return <MaintenanceReport repairRequest={reportData} />;
}
