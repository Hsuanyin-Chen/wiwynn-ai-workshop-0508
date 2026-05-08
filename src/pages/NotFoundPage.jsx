import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <Compass className="h-16 w-16 text-muted-foreground" />
      <h1 className="text-3xl font-bold">404 找不到頁面</h1>
      <p className="text-muted-foreground">
        您要找的頁面不存在或已被移除。
      </p>
      <Button asChild>
        <Link to="/dashboard">回到首頁</Link>
      </Button>
    </div>
  );
}
