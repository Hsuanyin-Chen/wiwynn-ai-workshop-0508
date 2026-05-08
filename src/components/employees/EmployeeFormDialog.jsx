import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const employeeSchema = z.object({
  empNo: z.string().min(1, "請輸入員工編號"),
  name: z.string().min(1, "請輸入姓名"),
  department: z.string().min(1, "請輸入部門"),
  title: z.string().min(1, "請輸入職稱"),
  email: z.string().email("Email 格式不正確"),
});

const DEFAULTS = {
  empNo: "",
  name: "",
  department: "",
  title: "",
  email: "",
};

export function EmployeeFormDialog({
  open,
  onOpenChange,
  mode = "create",
  initialValues,
  onSubmit,
  loading = false,
}) {
  const form = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (open) form.reset(initialValues || DEFAULTS);
  }, [open, initialValues, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "編輯員工" : "新增員工"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              control={form.control}
              name="empNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>員工編號</FormLabel>
                  <FormControl>
                    <Input placeholder="例如 EMP006" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>姓名</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>部門</FormLabel>
                  <FormControl>
                    <Input placeholder="例如 資訊部" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>職稱</FormLabel>
                  <FormControl>
                    <Input placeholder="例如 工程師" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="user@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                {mode === "edit" ? "儲存" : "新增"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
