import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoleGuard } from "@/components/RoleGuard";
import { apiFetch } from "@/lib/api";
import { ACTION_LABELS, ACTION_OPTIONS } from "@/lib/activity-log-labels";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

const ACTOR_OPTIONS = [
  { value: "u-1", label: "系統管理員 (admin)" },
  { value: "u-2", label: "一般使用者 (user)" },
];

const selectClass = cn(
  "flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
);

function formatTimestamp(iso) {
  const d = new Date(iso);
  const pad = (n) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function ActivityLogsContent() {
  const [type, setType] = useState("");
  const [actorId, setActorId] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  if (type) params.set("type", type);
  if (actorId) params.set("actorId", actorId);

  const logsQuery = useQuery({
    queryKey: ["activity-logs", { type, actorId, page }],
    queryFn: () => apiFetch(`/api/activity-logs?${params.toString()}`),
    placeholderData: keepPreviousData,
  });

  const total = logsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const items = logsQuery.data?.items ?? [];

  const handleTypeChange = (e) => {
    setType(e.target.value);
    setPage(1);
  };
  const handleActorChange = (e) => {
    setActorId(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">使用者紀錄</h1>
        <p className="text-muted-foreground">
          檢視登入登出與資料異動歷程，僅管理者可見
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground" htmlFor="filter-type">
            事件類型
          </label>
          <select
            id="filter-type"
            value={type}
            onChange={handleTypeChange}
            className={selectClass}
          >
            <option value="">全部</option>
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground" htmlFor="filter-actor">
            使用者
          </label>
          <select
            id="filter-actor"
            value={actorId}
            onChange={handleActorChange}
            className={selectClass}
          >
            <option value="">全部</option>
            {ACTOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-48">時間</TableHead>
              <TableHead>使用者</TableHead>
              <TableHead>動作</TableHead>
              <TableHead>目標</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logsQuery.isLoading && (
              <>
                {[1, 2, 3, 4, 5].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
            {logsQuery.isSuccess && items.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground py-8"
                >
                  目前無活動紀錄
                </TableCell>
              </TableRow>
            )}
            {logsQuery.isSuccess &&
              items.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs">
                    {formatTimestamp(log.timestamp)}
                  </TableCell>
                  <TableCell>
                    <span className="mr-2">{log.actorName}</span>
                    <Badge
                      variant={log.actorRole === "admin" ? "default" : "secondary"}
                    >
                      {log.actorRole === "admin" ? "管理者" : "使用者"}
                    </Badge>
                  </TableCell>
                  <TableCell>{ACTION_LABELS[log.action] ?? log.action}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {log.targetLabel ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">共 {total} 筆</span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || logsQuery.isLoading}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            上一頁
          </Button>
          <span className="text-muted-foreground">
            第 {page} 頁 / 共 {totalPages} 頁
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || logsQuery.isLoading}
          >
            下一頁
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ActivityLogsPage() {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <ActivityLogsContent />
    </RoleGuard>
  );
}
