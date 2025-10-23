    // src/components/ui/DataTable.tsx
    "use client";

    import React from "react";
    import Link from "next/link";
    import { Button } from "./button";
    import { tableConfigs } from "@/app/utils/table-config";

    type DataTableProps<T> = {
    type: keyof typeof tableConfigs;
    data: T[];
    actionHref?: (row: T) => string;
    };

    export function DataTable<T extends { id: string | number }>({
    type,
    data,
    actionHref,
    }: DataTableProps<T>) {
    const columns = tableConfigs[type];

    return (
        <div className="bg-white rounded-lg border overflow-hidden m-6">
        {data.length === 0 ? (
            <p className="p-8 text-center text-gray-500">No records found</p>
        ) : (
            <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gray-50">
                <tr>
                    {columns.map((col) => (
                    <th key={col.key as string} className="text-left p-4">
                        {col.label}
                    </th>
                    ))}
                    {actionHref && <th className="text-left p-4">Actions</th>}
                </tr>
                </thead>
                <tbody className="divide-y">
                {data.map((row) => (
                    <tr key={String(row.id)} className="hover:bg-gray-50">
                    {columns.map((col) => (
                        <td key={`${row.id}-${String(col.key)}`} className="p-4">
                        {col.render ? col.render(row) : (row as any)[col.key]}
                        </td>
                    ))}
                    {actionHref && (
                        <td key={`${row.id}-action`} className="p-4">
                        <Link href={actionHref(row)}>
                            <Button className="bg-white border border-gray hover:border-blue-500 hover:text-blue-500">
                            ดูรายละเอียด
                            </Button>
                        </Link>
                        </td>
                    )}
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        )}
        </div>
    );
    }
