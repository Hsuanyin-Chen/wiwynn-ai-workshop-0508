import { ForbiddenPage } from "@/pages/ForbiddenPage";
import { useAuth } from "@/contexts/AuthContext";

export function RoleGuard({ allowedRoles, children }) {
  const { user } = useAuth();
  if (!user || !allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }
  return children;
}
