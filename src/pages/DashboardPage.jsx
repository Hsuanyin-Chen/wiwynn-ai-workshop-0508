import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  Car,
  CheckCircle2,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MagicCard } from "@/components/ui/magic-card";
import { BorderBeam } from "@/components/ui/border-beam";
import { NumberTicker } from "@/components/ui/number-ticker";
import { DotPattern } from "@/components/ui/dot-pattern";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

const STATUS_COLORS = {
  available: "#10b981",
  in_use: "#6366f1",
  maintenance: "#f59e0b",
};

const STAT_THEMES = {
  total: {
    gradient: "from-indigo-500 to-blue-500",
    spotlight: "rgba(99, 102, 241, 0.22)",
    beamFrom: "#6366f1",
    beamTo: "#22d3ee",
  },
  available: {
    gradient: "from-emerald-500 to-teal-500",
    spotlight: "rgba(16, 185, 129, 0.22)",
    beamFrom: "#10b981",
    beamTo: "#34d399",
  },
  maintenance: {
    gradient: "from-amber-500 to-orange-500",
    spotlight: "rgba(245, 158, 11, 0.22)",
    beamFrom: "#f59e0b",
    beamTo: "#fb923c",
  },
  employees: {
    gradient: "from-fuchsia-500 to-pink-500",
    spotlight: "rgba(217, 70, 239, 0.22)",
    beamFrom: "#d946ef",
    beamTo: "#ec4899",
  },
};

function StatCard({ title, value, icon: Icon, isLoading, theme, beam = false, delay = 0 }) {
  return (
    <MagicCard
      gradientColor={theme.spotlight}
      className="animate-blur-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ring-1 ring-white/30",
              theme.gradient,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-5">
          {isLoading ? (
            <Skeleton className="h-10 w-24" />
          ) : (
            <span
              className={cn(
                "inline-block bg-gradient-to-br bg-clip-text text-4xl font-bold tracking-tight text-transparent",
                theme.gradient,
              )}
            >
              <NumberTicker value={value ?? 0} />
            </span>
          )}
        </div>
      </div>
      {beam && (
        <BorderBeam
          size={140}
          duration={9}
          colorFrom={theme.beamFrom}
          colorTo={theme.beamTo}
        />
      )}
    </MagicCard>
  );
}

function ChartErrorState({ onRetry }) {
  return (
    <div className="flex h-72 flex-col items-center justify-center gap-3 text-muted-foreground">
      <AlertCircle className="h-8 w-8" />
      <div>圖表資料載入失敗</div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        重試
      </Button>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-background/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
      {label && <div className="mb-1 font-medium text-foreground">{label}</div>}
      {payload.map((entry) => (
        <div key={entry.dataKey ?? entry.name} className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: entry.color || entry.payload?.fill }}
          />
          <span className="text-muted-foreground">{entry.name}</span>
          <span className="ml-auto font-semibold text-foreground">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: () => apiFetch("/api/dashboard/stats"),
  });

  const chartsQuery = useQuery({
    queryKey: ["dashboard", "charts"],
    queryFn: () => apiFetch("/api/dashboard/charts"),
  });

  const stats = statsQuery.data;
  const charts = chartsQuery.data;

  return (
    <div className="relative">
      {/* Decorative background — confined to the page area */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      >
        <DotPattern className="[mask-image:radial-gradient(ellipse_at_center,white,transparent_70%)] fill-neutral-400/30" />
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl animate-aurora" />
        <div
          className="absolute -right-24 top-40 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl animate-aurora"
          style={{ animationDelay: "-4s" }}
        />
        <div
          className="absolute left-1/3 bottom-0 h-80 w-80 rounded-full bg-fuchsia-300/20 blur-3xl animate-aurora"
          style={{ animationDelay: "-8s" }}
        />
      </div>

      <div className="relative space-y-8">

      {/* Hero header */}
      <div className="animate-blur-fade-in">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              即時車隊洞察
            </div>
            <h1
              className="bg-[linear-gradient(110deg,#1e293b,45%,#6366f1,55%,#1e293b)] bg-[length:200%_100%] bg-clip-text text-4xl font-bold tracking-tight text-transparent animate-gradient-shift"
            >
              儀表板
            </h1>
            <p className="mt-2 text-muted-foreground">
              車隊與人員概況
            </p>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="總車輛數"
          value={stats?.totalVehicles}
          icon={Car}
          isLoading={statsQuery.isLoading}
          theme={STAT_THEMES.total}
          beam
          delay={0}
        />
        <StatCard
          title="可用車輛"
          value={stats?.available}
          icon={CheckCircle2}
          isLoading={statsQuery.isLoading}
          theme={STAT_THEMES.available}
          delay={80}
        />
        <StatCard
          title="維修中車輛"
          value={stats?.inMaintenance}
          icon={Wrench}
          isLoading={statsQuery.isLoading}
          theme={STAT_THEMES.maintenance}
          delay={160}
        />
        <StatCard
          title="員工總數"
          value={stats?.totalEmployees}
          icon={Users}
          isLoading={statsQuery.isLoading}
          theme={STAT_THEMES.employees}
          delay={240}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <MagicCard
          gradientColor="rgba(99, 102, 241, 0.18)"
          gradientSize={280}
          className="animate-blur-fade-in"
          style={{ animationDelay: "320ms" }}
        >
          <div className="flex items-center justify-between p-6 pb-2">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                每月新增車輛
              </h3>
              <p className="text-xs text-muted-foreground">
                近期車隊擴編趨勢
              </p>
            </div>
            <div className="rounded-md bg-indigo-500/10 px-2 py-1 text-xs font-medium text-indigo-600">
              Trend
            </div>
          </div>
          <div className="px-6 pb-6">
            {chartsQuery.isLoading && <Skeleton className="h-72 w-full" />}
            {chartsQuery.isError && (
              <ChartErrorState onRetry={() => chartsQuery.refetch()} />
            )}
            {chartsQuery.isSuccess && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={charts.monthlyAdded}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
                  />
                  <Bar
                    dataKey="count"
                    name="新增"
                    fill="url(#barFill)"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </MagicCard>

        <MagicCard
          gradientColor="rgba(16, 185, 129, 0.18)"
          gradientSize={280}
          className="animate-blur-fade-in"
          style={{ animationDelay: "400ms" }}
        >
          <div className="flex items-center justify-between p-6 pb-2">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                車輛狀態分布
              </h3>
              <p className="text-xs text-muted-foreground">
                目前車輛使用情況一覽
              </p>
            </div>
            <div className="rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-600">
              Status
            </div>
          </div>
          <div className="px-6 pb-6">
            {chartsQuery.isLoading && <Skeleton className="h-72 w-full" />}
            {chartsQuery.isError && (
              <ChartErrorState onRetry={() => chartsQuery.refetch()} />
            )}
            {chartsQuery.isSuccess && (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={charts.statusDistribution}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  >
                    {charts.statusDistribution.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || "#888"}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </MagicCard>
      </div>
      </div>
    </div>
  );
}
