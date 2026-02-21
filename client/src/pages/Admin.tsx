import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Terminal, Users, DollarSign, Send, LogOut, Check, X, ShieldAlert, Plus, Clock, FolderGit2, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";

async function apiRequest(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(data.message || "Request failed");
  }
  return res.json();
}

export default function AdminPage() {
  const { user, logout, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  const [activeTab, setActiveTab] = useState<"users" | "finance" | "content" | "comms">("users");

  const { data: applicants = [] } = useQuery({
    queryKey: ["admin-applicants"],
    queryFn: () => apiRequest("/api/admin/applicants"),
    enabled: !!user && user.role === "admin",
  });

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiRequest("/api/admin/stats"),
    enabled: !!user && user.role === "admin",
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/api/admin/applicants/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-applicants"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleAction = (id: string, action: "accept" | "deny") => {
    statusMutation.mutate({ id, status: action === "accept" ? "payment" : "rejected" });
  };

  if (isLoading || !user) return null;

  return (
    <div className="h-screen bg-black text-green-500 font-mono flex flex-col overflow-hidden">
      <header className="flex flex-col md:flex-row items-center justify-between border-b border-green-500/30 p-4 gap-4 md:gap-0 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 md:w-6 md:h-6 animate-pulse" />
          <h1 className="text-lg md:text-xl font-bold tracking-widest">TCA_ADMIN_CONSOLE v2.0</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-xs text-green-500/50">LOGGED IN: {user.username}</div>
          <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400 hover:bg-red-950/20" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" /> DISCONNECT
          </Button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0">
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-green-500/30 p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-hidden shrink-0 no-scrollbar">
          {[
            { key: "users" as const, icon: Users, label: "APPLICANTS" },
            { key: "finance" as const, icon: DollarSign, label: "FINANCES" },
            { key: "content" as const, icon: FolderGit2, label: "CONTENT" },
            { key: "comms" as const, icon: Send, label: "COMMS_LINK" },
          ].map(({ key, icon: Icon, label }) => (
            <Button
              key={key}
              variant="ghost"
              className={`justify-start hover:bg-green-500/10 hover:text-green-400 shrink-0 ${activeTab === key ? 'bg-green-500/20 text-green-400' : 'text-green-500/70'}`}
              onClick={() => setActiveTab(key)}
            >
              <Icon className="w-4 h-4 mr-2" /> {label}
            </Button>
          ))}
        </aside>

        <main className="flex-1 overflow-auto bg-green-950/5 p-4 relative min-h-0">
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20"></div>

          {activeTab === "users" && <ApplicantsTab applicants={applicants} onAction={handleAction} />}
          {activeTab === "finance" && <FinanceTab stats={stats} />}
          {activeTab === "content" && <ContentTab />}
          {activeTab === "comms" && <CommsTab />}
        </main>
      </div>
    </div>
  );
}

function ApplicantsTab({ applicants, onAction }: { applicants: any[]; onAction: (id: string, action: "accept" | "deny") => void }) {
  const pending = applicants.filter((u: any) => u.status === "pending");
  const others = applicants.filter((u: any) => u.status !== "pending" && u.status !== "setup");

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4">PENDING_APPROVAL_QUEUE ({pending.length})</h2>
      <div className="grid gap-4">
        {pending.length === 0 && (
          <div className="text-green-500/50 text-center py-8">NO PENDING APPLICATIONS</div>
        )}
        {pending.map((user: any) => (
          <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border border-green-500/30 bg-black/40 hover:bg-green-500/5 transition-colors gap-4 md:gap-0">
            <div>
              <div className="font-bold text-base md:text-lg">{user.name || user.username} <span className="text-xs opacity-50">[{user.appliedAt ? new Date(user.appliedAt).toLocaleDateString() : "N/A"}]</span></div>
              <div className="text-xs md:text-sm opacity-70">
                Focus: {user.interest || "N/A"} | Age: {user.age || "N/A"}
                {user.reason && <> | Reason: {user.reason}</>}
              </div>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold flex-1 md:flex-auto" onClick={() => onAction(user.id, "accept")}>
                <Check className="w-4 h-4 mr-1" /> ACCEPT
              </Button>
              <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-950/50 flex-1 md:flex-auto" onClick={() => onAction(user.id, "deny")}>
                <X className="w-4 h-4 mr-1" /> DENY
              </Button>
            </div>
          </div>
        ))}
      </div>

      {others.length > 0 && (
        <>
          <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4 mt-8">PROCESSED_APPLICATIONS ({others.length})</h2>
          <div className="grid gap-2">
            {others.map((user: any) => (
              <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 border border-green-500/20 bg-black/20 gap-2">
                <div>
                  <span className="font-bold">{user.name || user.username}</span>
                  <span className="text-xs opacity-50 ml-2">{user.interest || ""}</span>
                </div>
                <span className={`text-xs px-3 py-1 border ${user.status === "active" ? "border-green-500/50 text-green-400" : user.status === "rejected" ? "border-red-500/50 text-red-400" : "border-yellow-500/50 text-yellow-400"}`}>
                  {user.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FinanceTab({ stats }: { stats: any }) {
  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4">REVENUE_STREAM_ANALYSIS</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 md:p-6 border border-green-500/30 bg-green-500/5 text-center">
          <div className="text-2xl md:text-3xl font-bold mb-2">${stats?.weeklyRevenue?.toLocaleString() || 0}</div>
          <div className="text-xs opacity-70">WEEKLY REVENUE</div>
        </div>
        <div className="p-4 md:p-6 border border-green-500/30 bg-green-500/5 text-center">
          <div className="text-2xl md:text-3xl font-bold mb-2">{stats?.activeStudents || 0}</div>
          <div className="text-xs opacity-70">ACTIVE STUDENTS</div>
        </div>
        <div className="p-4 md:p-6 border border-red-500/30 bg-red-950/10 text-center text-red-400">
          <div className="text-2xl md:text-3xl font-bold mb-2 text-red-500">{stats?.paymentPending || 0}</div>
          <div className="text-xs opacity-70">PAYMENTS PENDING</div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <div className="p-4 border border-green-500/20 bg-black/20 text-center">
          <div className="text-xl font-bold mb-1">{stats?.totalStudents || 0}</div>
          <div className="text-xs opacity-70">TOTAL REGISTERED</div>
        </div>
        <div className="p-4 border border-yellow-500/20 bg-black/20 text-center text-yellow-400">
          <div className="text-xl font-bold mb-1">{stats?.pendingApplicants || 0}</div>
          <div className="text-xs opacity-70">PENDING REVIEW</div>
        </div>
      </div>
    </div>
  );
}

function ContentTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: schedule = [] } = useQuery({
    queryKey: ["schedule"],
    queryFn: () => apiRequest("/api/schedule"),
  });
  const { data: assignmentsList = [] } = useQuery({
    queryKey: ["assignments"],
    queryFn: () => apiRequest("/api/assignments"),
  });

  const [schedTime, setSchedTime] = useState("");
  const [schedEvent, setSchedEvent] = useState("");
  const [schedType, setSchedType] = useState("");
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDue, setAssignDue] = useState("");

  const addSchedule = useMutation({
    mutationFn: () => apiRequest("/api/schedule", { method: "POST", body: JSON.stringify({ time: schedTime, event: schedEvent, type: schedType }) }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["schedule"] }); setSchedTime(""); setSchedEvent(""); setSchedType(""); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteSchedule = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/schedule/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["schedule"] }),
  });

  const addAssignment = useMutation({
    mutationFn: () => apiRequest("/api/assignments", { method: "POST", body: JSON.stringify({ title: assignTitle, dueDate: assignDue, progress: 0 }) }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["assignments"] }); setAssignTitle(""); setAssignDue(""); },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteAssignment = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/assignments/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assignments"] }),
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4 flex items-center gap-2"><Clock className="w-4 h-4" /> SCHEDULE_MANAGER</h2>
        <div className="flex flex-col md:flex-row gap-2 mb-4">
          <Input placeholder="Time (e.g. 09:00)" value={schedTime} onChange={e => setSchedTime(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30" />
          <Input placeholder="Event name" value={schedEvent} onChange={e => setSchedEvent(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30 flex-1" />
          <Input placeholder="Type (code/voice/hardware)" value={schedType} onChange={e => setSchedType(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30" />
          <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold" onClick={() => addSchedule.mutate()} disabled={!schedTime || !schedEvent || !schedType}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="space-y-2">
          {schedule.map((item: any) => (
            <div key={item.id} className="flex items-center justify-between p-2 border border-green-500/20 bg-black/40">
              <span><span className="text-green-400">{item.time}</span> - {item.event} <span className="text-xs opacity-50">[{item.type}]</span></span>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => deleteSchedule.mutate(item.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
          {schedule.length === 0 && <div className="text-green-500/30 text-center py-4">NO SCHEDULE ITEMS</div>}
        </div>
      </div>

      <div>
        <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4 flex items-center gap-2"><FolderGit2 className="w-4 h-4" /> ASSIGNMENT_MANAGER</h2>
        <div className="flex flex-col md:flex-row gap-2 mb-4">
          <Input placeholder="Assignment title" value={assignTitle} onChange={e => setAssignTitle(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30 flex-1" />
          <Input placeholder="Due date" value={assignDue} onChange={e => setAssignDue(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30" />
          <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold" onClick={() => addAssignment.mutate()} disabled={!assignTitle || !assignDue}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="space-y-2">
          {assignmentsList.map((a: any) => (
            <div key={a.id} className="flex items-center justify-between p-2 border border-green-500/20 bg-black/40">
              <span>{a.title} <span className="text-xs opacity-50">Due: {a.dueDate}</span></span>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => deleteAssignment.mutate(a.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
          {assignmentsList.length === 0 && <div className="text-green-500/30 text-center py-4">NO ASSIGNMENTS</div>}
        </div>
      </div>
    </div>
  );
}

function CommsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [message, setMessage] = useState("");

  const { data: noticesList = [] } = useQuery({
    queryKey: ["notices"],
    queryFn: () => apiRequest("/api/notices"),
  });

  const sendNotice = useMutation({
    mutationFn: () => apiRequest("/api/notices", { method: "POST", body: JSON.stringify({ message }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notices"] });
      setMessage("");
      toast({ title: "Transmitted", description: "Notice sent to all students" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteNotice = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/notices/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notices"] }),
  });

  return (
    <div className="space-y-6">
      <h2 className="text-lg border-b border-green-500/30 pb-2 mb-4">GLOBAL_BROADCAST_SYSTEM</h2>
      <div className="space-y-4 max-w-2xl">
        <div className="p-4 border border-yellow-500/30 bg-yellow-900/10 text-yellow-500 mb-4 flex items-center gap-4">
          <ShieldAlert className="w-8 h-8 shrink-0" />
          <div className="text-sm">WARNING: This will send a notification visible to ALL connected students.</div>
        </div>
        <div className="space-y-2">
          <label className="text-xs opacity-70">MESSAGE CONTENT</label>
          <textarea
            data-testid="textarea-notice"
            className="w-full h-32 bg-black border border-green-500/50 p-2 focus:outline-none focus:border-green-400 text-green-500 font-mono"
            placeholder="TYPE SYSTEM MESSAGE..."
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
        </div>
        <Button
          data-testid="button-transmit"
          className="w-full bg-green-600 hover:bg-green-500 text-black font-bold"
          onClick={() => sendNotice.mutate()}
          disabled={!message.trim() || sendNotice.isPending}
        >
          {sendNotice.isPending ? "TRANSMITTING..." : "TRANSMIT DATA"}
        </Button>
      </div>

      {noticesList.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm border-b border-green-500/20 pb-2 mb-3">SENT_NOTICES ({noticesList.length})</h3>
          <div className="space-y-2">
            {noticesList.map((n: any) => (
              <div key={n.id} className="flex items-center justify-between p-2 border border-green-500/20 bg-black/40">
                <span className="text-sm">{n.message}</span>
                <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => deleteNotice.mutate(n.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
