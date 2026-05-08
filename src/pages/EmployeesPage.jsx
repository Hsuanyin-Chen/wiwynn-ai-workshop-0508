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
import { EmployeeFormDialog } from "@/components/employees/EmployeeFormDialog";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { RoleGuard } from "@/components/RoleGuard";
import { apiFetch } from "@/lib/api";

function EmployeesContent() {
  const qc = useQueryClient();
  const [formState, setFormState] = useState({ open: false, mode: "create", initial: null });
  const [deleteState, setDeleteState] = useState({ open: false, target: null });

  const employeesQuery = useQuery({
    queryKey: ["employees"],
    queryFn: () => apiFetch("/api/employees"),
  });

  const createMutation = useMutation({
    mutationFn: (values) =>
      apiFetch("/api/employees", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("新增成功");
      setFormState({ open: false, mode: "create", initial: null });
    },
    onError: (err) => toast.error(err?.message || "新增失敗"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }) =>
      apiFetch(`/api/employees/${id}`, { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
      toast.success("更新成功");
      setFormState({ open: false, mode: "create", initial: null });
    },
    onError: (err) => toast.error(err?.message || "更新失敗"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetch(`/api/employees/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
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
          <h1 className="text-3xl font-bold tracking-tight">員工管理</h1>
          <p className="text-muted-foreground">僅管理者可進行員工資料維護</p>
        </div>
        <Button onClick={() => setFormState({ open: true, mode: "create", initial: null })}>
          <Plus className="mr-2 h-4 w-4" />
          新增員工
        </Button>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>員工編號</TableHead>
              <TableHead>姓名</TableHead>
              <TableHead>部門</TableHead>
              <TableHead>職稱</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="w-32 text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employeesQuery.isLoading && (
              <>
                {[1, 2, 3].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
            {employeesQuery.isSuccess && employeesQuery.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  目前無員工資料
                </TableCell>
              </TableRow>
            )}
            {employeesQuery.isSuccess &&
              employeesQuery.data.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.empNo}</TableCell>
                  <TableCell>{e.name}</TableCell>
                  <TableCell>{e.department}</TableCell>
                  <TableCell>{e.title}</TableCell>
                  <TableCell>{e.email}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setFormState({ open: true, mode: "edit", initial: e })
                      }
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteState({ open: true, target: e })}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      <EmployeeFormDialog
        open={formState.open}
        onOpenChange={(open) => setFormState((s) => ({ ...s, open }))}
        mode={formState.mode}
        initialValues={formState.initial}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <DeleteConfirmDialog
        open={deleteState.open}
        onOpenChange={(open) => setDeleteState((s) => ({ ...s, open }))}
        title="刪除員工"
        description={
          deleteState.target
            ? `確定要刪除員工「${deleteState.target.name}」嗎？`
            : ""
        }
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export function EmployeesPage() {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <EmployeesContent />
    </RoleGuard>
  );
}
