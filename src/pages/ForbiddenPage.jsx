import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ForbiddenPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <ShieldAlert className="h-16 w-16 text-destructive" />
      <h1 className="text-3xl font-bold">403 權限不足</h1>
      <p className="text-muted-foreground">
        您目前的角色無法存取此頁面。請聯繫系統管理員。
      </p>
      <Button asChild>
        <Link to="/dashboard">返回儀表板</Link>
      </Button>
    </div>
  );
}
