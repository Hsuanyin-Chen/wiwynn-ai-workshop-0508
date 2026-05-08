import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { VehicleFormDialog } from "@/components/vehicles/VehicleFormDialog";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { apiFetch } from "@/lib/api";

const STATUS_LABEL = {
  available: { label: "可用", variant: "success" },
  in_use: { label: "使用中", variant: "default" },
  maintenance: { label: "維修中", variant: "warning" },
};

export function VehiclesPage() {
  const qc = useQueryClient();
  const [formState, setFormState] = useState({ open: false, mode: "create", initial: null });
  const [deleteState, setDeleteState] = useState({ open: false, target: null });

  const vehiclesQuery = useQuery({
    queryKey: ["vehicles"],
    queryFn: () => apiFetch("/api/vehicles"),
  });

  const createMutation = useMutation({
    mutationFn: (values) =>
      apiFetch("/api/vehicles", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("新增成功");
      setFormState({ open: false, mode: "create", initial: null });
    },
    onError: (err) => toast.error(err?.message || "新增失敗"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }) =>
      apiFetch(`/api/vehicles/${id}`, { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("更新成功");
      setFormState({ open: false, mode: "create", initial: null });
    },
    onError: (err) => toast.error(err?.message || "更新失敗"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetch(`/api/vehicles/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("刪除成功");
      setDeleteState({ open: false, target: null });
    },
    onError: (err) => toast.error(err?.message || "刪除失敗"),
  });

  const handleSubmit = async (values) => {
    if (formState.mode === "edit") {
      await updateMutation.mutateAsync({ id: formState.initial.id, values });
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteState.target) deleteMutation.mutate(deleteState.target.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">車輛管理</h1>
          <p className="text-muted-foreground">檢視並維護車輛資料</p>
        </div>
        <Button onClick={() => setFormState({ open: true, mode: "create", initial: null })}>
          <Plus className="mr-2 h-4 w-4" />
          新增車輛
        </Button>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>車牌號碼</TableHead>
              <TableHead>型號</TableHead>
              <TableHead>年份</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead className="w-32 text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehiclesQuery.isLoading && (
              <>
                {[1, 2, 3].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
            {vehiclesQuery.isSuccess && vehiclesQuery.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  目前無車輛資料
                </TableCell>
              </TableRow>
            )}
            {vehiclesQuery.isSuccess &&
              vehiclesQuery.data.map((v) => {
                const status = STATUS_LABEL[v.status] || { label: v.status, variant: "secondary" };
                return (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.plate}</TableCell>
                    <TableCell>{v.model}</TableCell>
                    <TableCell>{v.year}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setFormState({ open: true, mode: "edit", initial: v })
                        }
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteState({ open: true, target: v })}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>

      <VehicleFormDialog
        open={formState.open}
        onOpenChange={(open) =>
          setFormState((s) => ({ ...s, open }))
        }
        mode={formState.mode}
        initialValues={formState.initial}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <DeleteConfirmDialog
        open={deleteState.open}
        onOpenChange={(open) => setDeleteState((s) => ({ ...s, open }))}
        title="刪除車輛"
        description={
          deleteState.target
            ? `確定要刪除車輛「${deleteState.target.plate}」嗎？`
            : ""
        }
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
