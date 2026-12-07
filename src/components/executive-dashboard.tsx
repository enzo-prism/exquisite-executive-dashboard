"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  FileCode2,
  Globe2,
  LineChart,
  MousePointerClick,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  DashboardSnapshot,
  Kpi,
  LandingPageRow,
  SearchRow,
  TimelineItem,
  WindowKey,
} from "@/types/dashboard";

const chartColors = ["#0f766e", "#2563eb", "#d97706", "#7c3aed", "#be123c"];

type ExecutiveDashboardProps = {
  snapshot: DashboardSnapshot;
};

export function ExecutiveDashboard({ snapshot }: ExecutiveDashboardProps) {
  const availableWindows = snapshot.source.availableWindowDays
    .map((days) => String(days))
    .filter(isWindowKey);
  const windowOptions =
    availableWindows.length > 0 ? availableWindows : (["30", "60", "90"] satisfies WindowKey[]);
  const configuredDefaultWindow = String(snapshot.source.defaultWindowDays);
  const defaultWindow = isWindowKey(configuredDefaultWindow) ? configuredDefaultWindow : "30";
  const [selectedWindow, setSelectedWindow] = useState<WindowKey>(
    snapshot.windows[defaultWindow] ? defaultWindow : "30",
  );
  const activeWindow = snapshot.windows[selectedWindow] ?? snapshot.windows["30"];
  const [snapshotStale, setSnapshotStale] = useState(false);
  useEffect(() => {
    const check = () => setSnapshotStale(Date.now() - Date.parse(snapshot.generatedAt) > 48 * 60 * 60 * 1000);
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [snapshot.generatedAt]);

  return (
    <main className="min-h-screen bg-[#f6f7f5] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-950 p-2">
                <Image
                  src="/brand/exquisite-logo.webp"
                  alt="Exquisite Dentistry logo"
                  width={96}
                  height={96}
                  className="h-auto w-full"
                  priority
                />
              </div>
              <div className="min-w-0">
                <Badge variant="outline" className="rounded-sm border-teal-200 bg-teal-50 text-teal-800">
                  Michael Churchill
                </Badge>
                <h1 className="mt-2 text-xl font-semibold tracking-normal text-slate-950 sm:text-2xl">
                  Exquisite Executive Dashboard
                </h1>
                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
                  Demand, search performance, and recent website work in one view.
                </p>
              </div>
            </div>
            <DateWindowFilter
              onChange={setSelectedWindow}
              options={windowOptions}
              selectedWindow={selectedWindow}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section aria-label="Data freshness" className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-600">
          <p>Snapshot refreshed {pacificDate(snapshot.generatedAt)}. GA4: {activeWindow.range.start}–{activeWindow.range.end} (Pacific).
            {activeWindow.searchRange ? ` Search Console final data: ${activeWindow.searchRange.start}–${activeWindow.searchRange.end}.` : ""}</p>
          {snapshotStale ? <p role="status" className="font-medium text-amber-800">This snapshot is over 48 hours old. The figures below have not refreshed automatically.</p> : null}
          <details className="mt-1"><summary className="cursor-pointer font-medium text-slate-800">Sources and measurement limits</summary>
            {[...(activeWindow.qualityNotes ?? []), ...(snapshot.source.validationNotes ?? [])].map(note => <p key={note} className="mt-2">{note}</p>)}
            <p className="mt-2">GA4: {snapshot.source.ga4Name}. Search Console: {snapshot.source.gscSite}. Website updates reflect repository commits, not a guarantee that each change is deployed.</p>
          </details>
        </section>
        {snapshot.organicCoverage && <section className="rounded-md border border-slate-200 bg-white p-4" aria-label="Organic search coverage">
          <h2 className="font-semibold">U.S. organic search coverage</h2>
          <p className="mb-3 text-sm text-slate-600">{snapshot.organicCoverage.start} through {snapshot.organicCoverage.end}. Compare finalized Google Search clicks with GA4 Google organic landing sessions. Consent, early exits and differences between the two systems can affect the counts.</p>
          {snapshot.organicCoverage.pages.map(page => <details key={page.page} className="border-t py-2 text-sm"><summary className="cursor-pointer break-words">{page.page} · {page.clicks} clicks · {page.sessions} sessions</summary>
            <table className="mt-2 w-full text-left"><thead><tr>{["Pacific date", "Device", "Search clicks", "GA4 sessions"].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
              <tbody>{page.rows.map(row => <tr key={row.date + row.device}><td>{row.date}</td><td>{row.device}</td><td>{row.clicks}</td><td>{row.sessions}</td></tr>)}</tbody></table></details>)}
        </section>}
        {snapshot.monthlyActions && <section aria-label="Monthly website actions" className="rounded-md border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">Monthly website actions</h2>
          <p className="mb-3 text-sm text-slate-600">GA4 events for the last two complete Pacific calendar months. The practice confirms bookings and attendance in its private records.</p>
          <table className="w-full text-left text-sm"><thead><tr><th scope="col">Action</th><th scope="col">{snapshot.monthlyActions.start.slice(0, 7)}</th><th scope="col">{snapshot.monthlyActions.previousStart.slice(0, 7)}</th></tr></thead>
            <tbody>{snapshot.monthlyActions.rows.map(row => <tr key={row.label} className="border-t"><th scope="row" className="py-1 font-normal">{row.label}</th><td>{row.current}</td><td>{row.previous}</td></tr>)}</tbody></table>
        </section>}
        {snapshot.campaignStatus ? <section aria-label="Paid campaign status" className="rounded-md border border-teal-200 bg-teal-50 px-4 py-4 text-sm leading-6 text-slate-700">
          <h2 className="font-semibold text-slate-950">ChatGPT veneer campaign</h2>
          <p>{snapshot.campaignStatus.chatgpt} · verified {pacificDate(snapshot.campaignStatus.verifiedAt)}.</p>
          <p>${snapshot.campaignStatus.totalBudgetUsd} total budget · ${snapshot.campaignStatus.maximumCpcUsd.toFixed(2)} maximum CPC · ends {pacificDate(snapshot.campaignStatus.endsAt)} · automatic creative enhancements {snapshot.campaignStatus.creativeEnhancements.toLowerCase()}.</p>
          <p>{snapshot.campaignStatus.note}</p>
        </section> : null}
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {activeWindow.kpis.map((kpi) => (
            <KpiCard key={kpi.label} kpi={kpi} />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.9fr)]">
          <Card className="rounded-md border-slate-200 shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <LineChart className="h-4 w-4 text-teal-700" />
                    Traffic and Search Trend
                  </CardTitle>
                  <CardDescription>
                    Daily GA4 users, sessions, key events, and Search Console clicks. Unpublished search days remain blank.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="rounded-sm">
                  Last {activeWindow.days} days
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[330px] w-full min-w-0">
                <MountedChart>
                  <ResponsiveContainer
                    initialDimension={{ width: 700, height: 330 }}
                    minWidth={0}
                  >
                    <AreaChart data={activeWindow.trafficTrend} margin={{ left: 0, right: 10 }}>
                      <defs>
                        <linearGradient id="users" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#0f766e" stopOpacity={0.04} />
                        </linearGradient>
                        <linearGradient id="sessions" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis fontSize={11} tickLine={false} axisLine={false} width={36} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Area
                        type="monotone"
                        dataKey="activeUsers"
                        name="Active users"
                        stroke="#0f766e"
                        fill="url(#users)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="sessions"
                        name="Sessions"
                        stroke="#2563eb"
                        fill="url(#sessions)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="clicks"
                        name="Search clicks"
                        stroke="#d97706"
                        fill="transparent"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="conversions"
                        name="Key events"
                        stroke="#be123c"
                        fill="transparent"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </MountedChart>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-md border-slate-200 shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4 text-blue-700" />
                Channel Mix
              </CardTitle>
              <CardDescription>Sessions by GA4 default channel group.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[235px] min-w-0">
                <MountedChart>
                  <ResponsiveContainer
                    initialDimension={{ width: 420, height: 235 }}
                    minWidth={0}
                  >
                    <PieChart>
                      <Pie
                        data={activeWindow.channelMix.slice(0, 5)}
                        dataKey="sessions"
                        nameKey="channel"
                        innerRadius={54}
                        outerRadius={84}
                        paddingAngle={2}
                      >
                        {activeWindow.channelMix.slice(0, 5).map((row, index) => (
                          <Cell key={row.channel} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </MountedChart>
              </div>
              <div className="grid gap-2">
                {activeWindow.channelMix.slice(0, 5).map((row, index) => (
                  <div key={row.channel} className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: chartColors[index % chartColors.length] }}
                      />
                      <span className="truncate text-slate-700">{row.channel}</span>
                    </div>
                    <span className="font-medium tabular-nums text-slate-950">
                      {formatValue(row.sessions, "number")}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <RankingCard
            icon={<Globe2 className="h-4 w-4 text-teal-700" />}
            title="Top Landing Pages"
            description="GA4 landing pages ranked by sessions."
            rows={activeWindow.landingPages}
          />
          <SearchPerformanceCard
            queries={activeWindow.gscQueries}
            pages={activeWindow.gscPages}
            queryPages={activeWindow.gscQueryPages}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
          <Card className="rounded-md border-slate-200 shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-amber-700" />
                Search Demand by Page
              </CardTitle>
              <CardDescription>Top Search Console pages by impressions.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] min-w-0">
                <MountedChart>
                  <ResponsiveContainer
                    initialDimension={{ width: 620, height: 300 }}
                    minWidth={0}
                  >
                    <BarChart
                      data={activeWindow.gscPages.slice(0, 8).map((row) => ({
                        page: compactPath(row.page ?? "/"),
                        impressions: row.impressions,
                        clicks: row.clicks,
                      }))}
                      layout="vertical"
                      margin={{ left: 16, right: 18 }}
                    >
                      <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis
                        dataKey="page"
                        type="category"
                        width={116}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="impressions" name="Impressions" fill="#2563eb" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="clicks" name="Clicks" fill="#0f766e" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </MountedChart>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden rounded-md border-slate-200 shadow-none">
            <div className="relative h-full min-h-[300px] bg-slate-950">
              <Image
                src="/brand/patient-care.avif"
                alt="Exquisite Dentistry patient consultation"
                fill
                loading="eager"
                sizes="(min-width: 1280px) 420px, 100vw"
                className="object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/10" />
              <div className="relative flex h-full min-h-[300px] flex-col justify-end p-6 text-white">
                <Badge className="mb-4 w-fit rounded-sm bg-white/15 text-white hover:bg-white/15">
                  Executive readout
                </Badge>
                <h2 className="text-2xl font-semibold tracking-normal">
                  The current snapshot connects acquisition, search demand, and site iteration in one place.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-white/78">
                  A concise operating view for conversations about patient demand, website performance, and recent improvements.
                </p>
              </div>
            </div>
          </Card>
        </section>

        <TimelineSection days={activeWindow.days} timeline={activeWindow.timeline} />
      </div>
    </main>
  );
}

function DateWindowFilter({
  selectedWindow,
  options,
  onChange,
}: {
  selectedWindow: WindowKey;
  options: WindowKey[];
  onChange: (window: WindowKey) => void;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-1.5 sm:w-fit">
      <div className="flex items-center gap-1.5 px-2 text-xs font-medium text-slate-500">
        <CalendarDays className="h-3.5 w-3.5" />
        Window
      </div>
      {options.map((option) => (
        <Button
          className="h-8 rounded-sm px-3 text-xs"
          key={option}
          onClick={() => onChange(option)}
          size="sm"
          type="button"
          variant={selectedWindow === option ? "default" : "ghost"}
        >
          Last {option} days
        </Button>
      ))}
    </div>
  );
}

function pacificDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(value));
}

function isWindowKey(value: string): value is WindowKey {
  return value === "30" || value === "60" || value === "90";
}

function MountedChart({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!mounted) {
    return <Skeleton className="h-full w-full rounded-md bg-slate-100" />;
  }

  return children;
}

function KpiCard({ kpi }: { kpi: Kpi }) {
  const positive = kpi.direction === "up";
  const negative = kpi.direction === "down";
  return (
    <Card className="rounded-md border-slate-200 shadow-none">
      <CardHeader className="space-y-0 pb-2">
        <CardDescription className="text-xs">{kpi.note}</CardDescription>
        <CardTitle className="text-sm font-medium text-slate-700">{kpi.label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tabular-nums text-slate-950">
          {formatValue(kpi.value, kpi.format)}
        </div>
        <div
          className={[
            "mt-2 flex items-center gap-1 text-xs font-medium",
            positive ? "text-teal-700" : "",
            negative ? "text-rose-700" : "",
            !positive && !negative ? "text-slate-500" : "",
          ].join(" ")}
        >
          {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
          {negative ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}
          {kpi.deltaPercent === null ? "New baseline" : `${Math.abs(kpi.deltaPercent).toFixed(1)}%`}
        </div>
      </CardContent>
    </Card>
  );
}

function RankingCard({
  icon,
  title,
  description,
  rows,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  rows: LandingPageRow[];
}) {
  return (
    <Card className="rounded-md border-slate-200 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Page</TableHead>
              <TableHead className="text-right">Users</TableHead>
              <TableHead className="text-right">Sessions</TableHead>
              <TableHead className="text-right">Key events</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(0, 8).map((row) => (
              <TableRow key={row.path}>
                <TableCell className="max-w-[280px] truncate font-medium">{row.path}</TableCell>
                <TableCell className="text-right tabular-nums">{formatValue(row.activeUsers, "number")}</TableCell>
                <TableCell className="text-right tabular-nums">{formatValue(row.sessions, "number")}</TableCell>
                <TableCell className="text-right tabular-nums">{formatValue(row.conversions, "number")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function SearchPerformanceCard({
  queries,
  pages,
  queryPages,
}: {
  queries: SearchRow[];
  pages: SearchRow[];
  queryPages: SearchRow[];
}) {
  return (
    <Card className="rounded-md border-slate-200 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MousePointerClick className="h-4 w-4 text-blue-700" />
          GSC Performance
        </CardTitle>
        <CardDescription>Queries, pages, and query-page pairs from Search Console.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="queries">
          <TabsList className="grid w-full grid-cols-3 rounded-md">
            <TabsTrigger value="queries">Queries</TabsTrigger>
            <TabsTrigger value="pages">Pages</TabsTrigger>
            <TabsTrigger value="pairs">Pairs</TabsTrigger>
          </TabsList>
          <TabsContent value="queries" className="mt-3">
            <SearchTable rows={queries} primary="query" />
          </TabsContent>
          <TabsContent value="pages" className="mt-3">
            <SearchTable rows={pages} primary="page" />
          </TabsContent>
          <TabsContent value="pairs" className="mt-3">
            <SearchTable rows={queryPages} primary="pair" />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function SearchTable({
  rows,
  primary,
}: {
  rows: SearchRow[];
  primary: "query" | "page" | "pair";
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{primary === "pair" ? "Query + page" : primary}</TableHead>
          <TableHead className="text-right">Clicks</TableHead>
          <TableHead className="text-right">Impr.</TableHead>
          <TableHead className="text-right">Pos.</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.slice(0, 8).map((row, index) => (
          <TableRow key={`${row.query ?? ""}-${row.page ?? ""}-${index}`}>
            <TableCell className="max-w-[330px]">
              <div className="truncate font-medium">
                {primary === "pair" ? row.query : row[primary]}
              </div>
              {primary === "pair" ? (
                <div className="truncate text-xs text-slate-500">{row.page}</div>
              ) : null}
            </TableCell>
            <TableCell className="text-right tabular-nums">{formatValue(row.clicks, "number")}</TableCell>
            <TableCell className="text-right tabular-nums">{formatValue(row.impressions, "number")}</TableCell>
            <TableCell className="text-right tabular-nums">{formatValue(row.position, "decimal")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function TimelineSection({ timeline, days }: { timeline: TimelineItem[]; days: number }) {
  const [selectedItem, setSelectedItem] = useState<TimelineItem | null>(null);

  return (
    <section className="grid gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-normal text-slate-950">
            Website Updates
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Most recent changes for the selected window appear first.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="w-fit rounded-sm">
            Last {days} days
          </Badge>
          <Badge variant="secondary" className="w-fit rounded-sm">
            {timeline.length} updates reviewed
          </Badge>
        </div>
      </div>

      <div className="grid gap-3">
        {timeline.map((item) => (
          <TimelineCard
            item={item}
            key={item.id}
            onSelect={() => setSelectedItem(item)}
          />
        ))}
      </div>

      <Dialog
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        {selectedItem ? <TimelineDialogContent item={selectedItem} /> : null}
      </Dialog>
    </section>
  );
}

function TimelineCard({
  item,
  onSelect,
}: {
  item: TimelineItem;
  onSelect: () => void;
}) {
  return (
    <button
      className="group grid w-full gap-3 rounded-md border border-slate-200 bg-white p-4 text-left shadow-none transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
      onClick={onSelect}
      type="button"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-sm bg-slate-950 text-white hover:bg-slate-950">
            {item.category}
          </Badge>
          <Badge variant="secondary" className="rounded-sm">
            {item.impactArea}
          </Badge>
          <Badge variant="outline" className="rounded-sm font-mono">
            {item.sha}
          </Badge>
        </div>
        <h3 className="mt-3 text-base font-semibold leading-6 text-slate-950">
          {item.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
          {item.impact}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500 sm:flex-col sm:items-end sm:justify-center">
        <span>{item.filesChanged} files reviewed</span>
        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
          Full details
          <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}

function TimelineDialogContent({ item }: { item: TimelineItem }) {
  return (
    <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-sm bg-slate-950 text-white hover:bg-slate-950">
            {item.category}
          </Badge>
          <Badge variant="secondary" className="rounded-sm">
            {item.impactArea}
          </Badge>
          <Badge variant="outline" className="rounded-sm font-mono">
            {item.sha}
          </Badge>
        </div>
        <DialogTitle className="pt-2 text-xl">{item.title}</DialogTitle>
        <DialogDescription>{item.impact}</DialogDescription>
      </DialogHeader>

      <div className="grid gap-5">
        <div className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <DetailStat label="Files" value={item.filesChanged} />
          <DetailStat label="Additions" value={item.additions} />
          <DetailStat label="Deletions" value={item.deletions} />
        </div>

        <div>
          <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-amber-700" />
            What changed
          </h4>
          <ul className="grid gap-2 text-sm leading-6 text-slate-700">
            {item.bullets.map((bullet) => (
              <li className="rounded-md border border-slate-200 bg-white px-3 py-2" key={bullet}>
                {bullet}
              </li>
            ))}
          </ul>
        </div>

        <Separator />

        <div>
          <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <FileCode2 className="h-4 w-4 text-blue-700" />
            Affected files
          </h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Changes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {item.fileDetails.map((file) => (
                <TableRow key={`${item.id}-${file.filename}`}>
                  <TableCell className="max-w-[360px] truncate font-mono text-xs">
                    {file.filename}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="rounded-sm">
                      {file.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-xs tabular-nums">
                    +{file.additions} / -{file.deletions}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </DialogContent>
  );
}

function DetailStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-2xl font-semibold tabular-nums">{formatValue(value, "number")}</div>
      <div className="text-xs uppercase tracking-[0.16em] text-slate-500">{label}</div>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
      {label ? <div className="mb-1 font-medium text-slate-950">{label}</div> : null}
      <div className="grid gap-1">
        {payload.map((entry) => (
          <div key={`${entry.name}-${entry.value}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="font-medium tabular-nums text-slate-950">
              {typeof entry.value === "number" ? formatValue(entry.value, "number") : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatValue(value: number, format: "number" | "percent" | "decimal") {
  if (format === "percent") {
    return new Intl.NumberFormat("en-US", {
      style: "percent",
      maximumFractionDigits: 1,
    }).format(value);
  }
  if (format === "decimal") {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

function compactPath(value: string) {
  if (value === "/") return "/";
  const clean = value.replace(/^https:\/\/exquisitedentistryla\.com/, "");
  if (clean.length <= 22) return clean;
  return `${clean.slice(0, 19)}...`;
}
