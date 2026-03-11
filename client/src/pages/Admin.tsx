import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Terminal, Users, DollarSign, Send, LogOut, Check, X, ShieldAlert, Plus, Clock, FolderGit2, Trash2, MessageSquare, Video, Phone, ExternalLink, CheckCircle, AlertCircle, Eye, Mail, ArrowLeft, Timer, Lock, Hash, Settings, ImageIcon, Reply, Copy } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useUpload } from "@/hooks/use-upload";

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

  const [activeTab, setActiveTab] = useState<"users" | "finance" | "content" | "channels" | "chat" | "comms" | "dm">(() => {
    return (localStorage.getItem("admin_last_tab") as any) || "users";
  });

  useEffect(() => {
    localStorage.setItem("admin_last_tab", activeTab);
  }, [activeTab]);
  const [dmTargetUser, setDmTargetUser] = useState<any>(null);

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

  const unrejectMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/admin/applicants/${id}/unreject`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-applicants"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Applicant Unrejected", description: "Status set back to pending" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/admin/applicants/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-applicants"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "User Deleted", description: "Account removed successfully" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const confirmPaymentMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/admin/applicants/${id}/confirm-payment`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-applicants"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Payment Confirmed", description: "Student is now active for 7 days" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleAction = (id: string, action: "accept" | "deny" | "payment") => {
    statusMutation.mutate({ id, status: action === "accept" ? "payment" : action === "deny" ? "rejected" : "payment" });
  };

  const handleDropStudent = (id: string) => {
    statusMutation.mutate({ id, status: "payment" });
  };

  const openDm = (targetUser: any) => {
    setDmTargetUser(targetUser);
    setActiveTab("dm");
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
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-green-500/30 p-1.5 md:p-4 flex flex-row md:flex-col gap-0.5 sm:gap-2 overflow-x-auto md:overflow-x-hidden shrink-0 no-scrollbar">
          {[
            { key: "users" as const, icon: Users, label: "USERS" },
            { key: "finance" as const, icon: DollarSign, label: "FINANCE" },
            { key: "content" as const, icon: FolderGit2, label: "CONTENT" },
            { key: "channels" as const, icon: Video, label: "CHANNEL" },
            { key: "chat" as const, icon: MessageSquare, label: "CHAT" },
            { key: "comms" as const, icon: Send, label: "COMMS" },
          ].map(({ key, icon: Icon, label }) => (
            <Button
              key={key}
              variant="ghost"
              className={`justify-center md:justify-start hover:bg-green-500/10 hover:text-green-400 shrink-0 h-8 md:h-10 px-1.5 sm:px-3 md:px-4 text-[9px] sm:text-xs md:text-sm ${activeTab === key ? 'bg-green-500/20 text-green-400' : 'text-green-500/70'}`}
              onClick={() => { setActiveTab(key); setDmTargetUser(null); }}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:mr-2" /> <span className="hidden sm:inline-block">{label}</span>
            </Button>
          ))}
        </aside>

        <main className={`flex-1 bg-green-950/5 relative min-h-0 ${activeTab === "chat" || activeTab === "dm" ? "overflow-hidden p-0" : "overflow-auto p-4"}`}>
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20"></div>

          {activeTab === "users" && <ApplicantsTab applicants={applicants} onAction={handleAction} onDrop={handleDropStudent} onConfirmPayment={(id) => confirmPaymentMutation.mutate(id)} onDm={openDm} unrejectMutation={unrejectMutation} deleteUserMutation={deleteUserMutation} />}
          {activeTab === "finance" && <FinanceTab stats={stats} applicants={applicants} onConfirmPayment={(id) => confirmPaymentMutation.mutate(id)} deleteUserMutation={deleteUserMutation} />}
          {activeTab === "content" && <ContentTab />}
          {activeTab === "channels" && <ChannelsTab />}
          {activeTab === "chat" && <AdminChatTab />}
          {activeTab === "comms" && <CommsTab />}
          {activeTab === "dm" && dmTargetUser && <PrivateChatTab targetUser={dmTargetUser} onBack={() => setActiveTab("users")} />}
        </main>
      </div>
    </div>
  );
}

function formatTimeLeft(activeUntil: string | null) {
  if (!activeUntil) return null;
  const until = new Date(activeUntil);
  const now = new Date();
  const diff = until.getTime() - now.getTime();
  if (diff <= 0) return "EXPIRED";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days}d ${hours}h left`;
}

function ApplicantsTab({ applicants, onAction, onDrop, onConfirmPayment, onDm, unrejectMutation, deleteUserMutation }: { applicants: any[]; onAction: (id: string, action: "accept" | "deny" | "payment") => void; onDrop: (id: string) => void; onConfirmPayment: (id: string) => void; onDm: (user: any) => void; unrejectMutation: any; deleteUserMutation: any }) {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const pending = applicants.filter((u: any) => u.status === "pending");
  const paymentWaiting = applicants.filter((u: any) => u.status === "payment");
  const active = applicants.filter((u: any) => u.status === "active");
  const others = applicants.filter((u: any) => !["pending", "setup", "payment", "active"].includes(u.status));

  return (
    <div className="space-y-4 md:space-y-6 max-w-full overflow-x-hidden">
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-black border border-green-500/50 p-4 sm:p-6 max-w-md w-full space-y-3 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-green-500/30 pb-2">
              <h3 className="font-bold text-base sm:text-lg">STUDENT_PROFILE</h3>
              <Button variant="ghost" size="sm" onClick={() => setSelectedUser(null)} className="text-green-500">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2 text-xs sm:text-sm break-words">
              <div><span className="text-green-500/70">USERNAME:</span> {selectedUser.username}</div>
              <div><span className="text-green-500/70">ACCOUNT FOR:</span> <span className="text-yellow-400">{selectedUser.accountFor === "child" ? "CHILD (Parent Account)" : "SELF"}</span></div>
              {selectedUser.accountFor === "child" && (
                <>
                  <div><span className="text-green-500/70">CHILD NAME:</span> {selectedUser.childName || selectedUser.name || "N/A"}</div>
                  <div><span className="text-green-500/70">CHILD AGE:</span> {selectedUser.childAge || selectedUser.age || "N/A"}</div>
                  <div><span className="text-green-500/70">PARENT NAME:</span> {selectedUser.parentName || "N/A"}</div>
                  <div className="break-all"><span className="text-green-500/70">PARENT CONTACT:</span> {selectedUser.parentContact || "N/A"}</div>
                </>
              )}
              {selectedUser.accountFor !== "child" && (
                <>
                  <div><span className="text-green-500/70">NAME:</span> {selectedUser.name || "N/A"}</div>
                  <div><span className="text-green-500/70">AGE:</span> {selectedUser.age || "N/A"}</div>
                </>
              )}
              <div className="break-words"><span className="text-green-500/70">INTEREST:</span> {selectedUser.interest || "N/A"}</div>
              <div className="break-words"><span className="text-green-500/70">REASON:</span> {selectedUser.reason || "N/A"}</div>
              <div><span className="text-green-500/70">STATUS:</span> <span className={selectedUser.status === "active" ? "text-green-400" : selectedUser.status === "rejected" ? "text-red-400" : "text-yellow-400"}>{selectedUser.status?.toUpperCase()}</span></div>
              <div><span className="text-green-500/70">APPLIED:</span> {selectedUser.appliedAt ? new Date(selectedUser.appliedAt).toLocaleDateString() : "N/A"}</div>
              <div className="break-all"><span className="text-green-500/70">PAYMENT CODE:</span> {selectedUser.paymentCode || "N/A"}</div>
              <div><span className="text-green-500/70">PAYMENT CONFIRMED:</span> {selectedUser.paymentConfirmed ? <span className="text-green-400">YES</span> : <span className="text-red-400">NO</span>}</div>
              {selectedUser.activeUntil && (
                <div><span className="text-green-500/70">ACTIVE UNTIL:</span> <span className="text-cyan-400 text-xs sm:text-sm">{new Date(selectedUser.activeUntil).toLocaleString()} ({formatTimeLeft(selectedUser.activeUntil)})</span></div>
              )}
            </div>
            <div className="flex gap-2 pt-2 border-t border-green-500/30">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-500 text-white font-bold flex-1 h-9 text-xs" onClick={() => { setSelectedUser(null); onDm(selectedUser); }}>
                <Mail className="w-3.5 h-3.5 mr-1" /> PRIVATE MSG
              </Button>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xs sm:text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4">PENDING_APPROVAL_QUEUE ({pending.length})</h2>
      <div className="grid gap-4">
        {pending.length === 0 && (
          <div className="text-green-500/50 text-center py-8 text-xs sm:text-sm">NO PENDING APPLICATIONS</div>
        )}
        {pending.map((user: any) => (
          <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 sm:p-4 border border-green-500/30 bg-black/40 hover:bg-green-500/5 transition-colors gap-3 sm:gap-4">
            <div className="flex-1 min-w-0 w-full">
              <div className="font-bold text-sm sm:text-base md:text-lg truncate">
                {user.name || user.username}
                {user.accountFor === "child" && <span className="text-[10px] sm:text-xs text-yellow-400 ml-2 whitespace-nowrap">[CHILD ACCT]</span>}
                <span className="text-[10px] sm:text-xs opacity-50 ml-2 whitespace-nowrap">[{user.appliedAt ? new Date(user.appliedAt).toLocaleDateString() : "N/A"}]</span>
              </div>
              <div className="text-[10px] sm:text-xs md:text-sm opacity-70 truncate">
                Focus: {user.interest || "N/A"} | Age: {user.age || "N/A"}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <Button size="sm" variant="ghost" className="text-green-500/50 hover:text-green-400 h-8 w-8 p-0" onClick={() => setSelectedUser(user)}>
                <Eye className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" className="text-blue-400/70 hover:text-blue-400 h-8 w-8 p-0" onClick={() => onDm(user)} data-testid={`button-dm-${user.id}`}>
                <Mail className="w-4 h-4" />
              </Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold flex-1 md:flex-auto h-8 text-[10px] sm:text-xs" onClick={() => onAction(user.id, "accept")}>
                <Check className="w-3.5 h-3.5 mr-1" /> ACCEPT
              </Button>
              <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-950/50 flex-1 md:flex-auto h-8 text-[10px] sm:text-xs" onClick={() => onAction(user.id, "deny")}>
                <X className="w-3.5 h-3.5 mr-1" /> DENY
              </Button>
            </div>
          </div>
        ))}
      </div>

      {paymentWaiting.length > 0 && (
        <>
          <h2 className="text-sm md:text-lg border-b border-yellow-500/30 pb-2 mb-4 mt-8 text-yellow-400">AWAITING_PAYMENT_VERIFICATION ({paymentWaiting.length})</h2>
          <div className="grid gap-4">
            {paymentWaiting.map((user: any) => (
              <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border border-yellow-500/30 bg-yellow-900/5 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-yellow-400 truncate">{user.name || user.username}</div>
                  <div className="text-xs opacity-70 truncate">
                    {user.paymentCode ? (
                      <span>Code: <span className="text-yellow-300 font-bold">{user.paymentCode}</span></span>
                    ) : (
                      <span className="text-red-400">No code yet</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  <Button size="sm" variant="ghost" className="text-green-500/50 hover:text-green-400" onClick={() => setSelectedUser(user)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-blue-400/70 hover:text-blue-400" onClick={() => onDm(user)}>
                    <Mail className="w-4 h-4" />
                  </Button>
                  {user.paymentCode && (
                    <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold flex-1 md:flex-auto" onClick={() => onConfirmPayment(user.id)}>
                      <CheckCircle className="w-4 h-4 mr-1" /> VERIFY
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-950/50 flex-1 md:flex-auto" onClick={() => onAction(user.id, "deny")}>
                    <X className="w-4 h-4 mr-1" /> DENY
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {active.length > 0 && (
        <>
          <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4 mt-8">ACTIVE_STUDENTS ({active.length})</h2>
          <div className="grid gap-2">
            {active.map((user: any) => (
              <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 border border-green-500/20 bg-black/20 gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate inline-block max-w-[150px] align-bottom">{user.name || user.username}</div>
                  <span className="text-[10px] opacity-50 ml-2 hidden sm:inline">{user.interest || ""}</span>
                  {user.paymentConfirmed && <span className="text-[10px] text-green-400 ml-2">[PAID]</span>}
                  {user.activeUntil && (
                    <span className="text-[10px] text-cyan-400 ml-2 inline-flex items-center gap-1">
                      <Timer className="w-3 h-3" /> {formatTimeLeft(user.activeUntil)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  <Button size="sm" variant="ghost" className="text-green-500/50 hover:text-green-400" onClick={() => setSelectedUser(user)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-blue-400/70 hover:text-blue-400" onClick={() => onDm(user)} data-testid={`button-dm-active-${user.id}`}>
                    <Mail className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" className="border-red-500/50 text-red-500 hover:bg-red-950/50 text-[10px] flex-1 md:flex-auto" onClick={() => onAction(user.id, "payment")}>
                    DROP
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {others.length > 0 && (
        <>
          <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4 mt-8">OTHER_APPLICANTS ({others.length})</h2>
          <div className="grid gap-2">
            {others.map((user: any) => (
              <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 border border-green-500/20 bg-black/20 gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate">{user.name || user.username}</div>
                  <div className="text-[10px] opacity-50 truncate hidden sm:block">{user.interest || ""}</div>
                </div>
                <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
                  <Button size="sm" variant="ghost" className="text-blue-400/70 hover:text-blue-400" onClick={() => onDm(user)}>
                    <Mail className="w-4 h-4" />
                  </Button>
                  {user.status === "rejected" && (
                    <div className="flex gap-2 flex-1 md:flex-auto">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-green-500/50 text-green-400 hover:bg-green-500/10 text-[10px] h-7 px-2 flex-1 md:flex-auto"
                        onClick={() => unrejectMutation.mutate(user.id)}
                      >
                        UNREJECT
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-red-500/50 text-red-400 hover:bg-red-500/10 text-[10px] h-7 px-2 flex-1 md:flex-auto"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this account? This cannot be undone.")) {
                            deleteUserMutation.mutate(user.id);
                          }
                        }}
                      >
                        DELETE
                      </Button>
                    </div>
                  )}
                  <span className={`text-[10px] px-2 py-1 border flex-none ${user.status === "rejected" ? "border-red-500/50 text-red-400" : "border-yellow-500/50 text-yellow-400"}`}>
                    {user.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function PrivateChatTab({ targetUser, onBack }: { targetUser: any; onBack: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const { getUploadParameters, uploadFile } = useUpload();
  const [replyTo, setReplyTo] = useState<{ id: string; username: string; message: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: messages = [] } = useQuery({
    queryKey: ["private-messages", targetUser.id],
    queryFn: () => apiRequest(`/api/private-messages/${targetUser.id}`),
    refetchInterval: 3000,
  });

  const sendMessage = useMutation({
    mutationFn: (data: { message: string; imageUrl?: string; replyToId?: string; replyToUsername?: string }) => apiRequest("/api/private-messages", {
      method: "POST",
      body: JSON.stringify({ ...data, receiverId: targetUser.id }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["private-messages", targetUser.id] });
      setMessage("");
      setReplyTo(null);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (imageUrl?: string) => {
    if (!message.trim() && !imageUrl) return;
    const replyData = replyTo ? { replyToId: replyTo.id, replyToUsername: replyTo.username } : {};
    sendMessage.mutate({ message: message.trim() || "Sent an image", imageUrl, ...replyData });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === "Escape" && replyTo) {
      setReplyTo(null);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (!file) return;
        const result = await uploadFile(file);
        if (result?.objectPath) {
          handleSend(result.objectPath);
        }
        return;
      }
    }
  };

  const handleReply = (msg: any) => {
    setReplyTo({ id: msg.id, username: msg.senderUsername, message: msg.message });
    inputRef.current?.focus();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copied", description: "Message copied to clipboard" });
    });
  };

  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();

  const shouldShowHeader = (index: number) => {
    if (index === 0) return true;
    const prev = messages[index - 1];
    const curr = messages[index];
    if (prev.senderId !== curr.senderId) return true;
    return new Date(curr.createdAt).getTime() - new Date(prev.createdAt).getTime() > 5 * 60 * 1000;
  };

  return (
    <div className="flex flex-col absolute inset-0 m-0 p-0">
      <div className="h-10 px-4 flex items-center gap-3 border-b border-green-500/30 bg-black/40 shrink-0">
        <button onClick={onBack} className="text-green-500/60 hover:text-green-400 transition-colors mr-1">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <Mail className="w-4 h-4 text-blue-400" />
        <span className="text-blue-400 font-bold text-sm tracking-wide">
          {targetUser.name || targetUser.username}
        </span>
        {targetUser.accountFor === "child" && <span className="text-[9px] px-1.5 py-0.5 rounded border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 font-bold">CHILD</span>}
        <div className="w-px h-5 bg-green-500/20 mx-1" />
        <span className="text-green-500/40 text-xs truncate">Private conversation</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 min-h-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-green-500/30">
            <Mail className="w-10 h-10 mb-3 opacity-40" />
            <p className="text-sm">NO MESSAGES YET</p>
            <p className="text-xs mt-1">Start a private conversation with {targetUser.name || targetUser.username}</p>
          </div>
        ) : (
          <>
            <div className="mb-4 pt-2 pb-3 border-b border-green-500/10">
              <p className="text-[11px] text-green-500/30 text-center">— PRIVATE CHANNEL WITH {(targetUser.name || targetUser.username).toUpperCase()} —</p>
            </div>
            {messages.map((msg: any, index: number) => {
              const isMe = msg.senderId === user?.id;
              const isAdmin = msg.senderRole === "admin";
              const showHeader = shouldShowHeader(index);
              return (
                <div
                  key={msg.id}
                  className={`group/msg flex gap-3 px-2 py-0.5 hover:bg-green-500/5 rounded relative ${showHeader ? "mt-3 pt-1" : "mt-0"}`}
                  data-testid={`dm-msg-${msg.id}`}
                >
                  {showHeader ? (
                    <div className={`w-9 h-9 rounded-full border ${isAdmin ? "border-yellow-500/40 bg-yellow-500/10" : "border-green-500/30 bg-green-500/10"} flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${isAdmin ? "text-yellow-400" : "text-green-400"}`}>
                      {getInitials(msg.senderUsername)}
                    </div>
                  ) : (
                    <div className="w-9 shrink-0" />
                  )}
                        <div className="flex-1 min-w-0">
                          {showHeader && (
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className={`font-bold text-sm ${isAdmin ? "text-yellow-400" : "text-green-400"}`}>
                                {msg.senderUsername}
                              </span>
                              {isAdmin && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 font-bold uppercase tracking-wider">ADMIN</span>
                              )}
                              <span className="text-[11px] text-green-500/30">
                                {new Date(msg.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })} {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                          )}
                          {msg.replyToUsername && (
                            <div className="flex items-center gap-1.5 mb-1 text-xs text-green-500/50">
                              <Reply className="w-3 h-3 rotate-180" />
                              <span className="text-green-400/70 font-medium">@{msg.replyToUsername}</span>
                            </div>
                          )}
                          <p className="text-green-100/80 text-sm leading-relaxed break-words">{msg.message}</p>
                          {msg.imageUrl && (
                            <div className="mt-2 rounded-lg overflow-hidden border border-green-500/10 max-w-sm">
                              <img src={msg.imageUrl} alt="Uploaded" className="w-full h-auto object-cover" />
                            </div>
                          )}
                        </div>
                  <div className="absolute top-0 right-1 opacity-0 group-hover/msg:opacity-100 flex items-center gap-0.5 bg-black/80 border border-green-500/20 rounded-md px-0.5 py-0.5 shadow-lg transition-opacity">
                    <button onClick={() => handleReply(msg)} className="p-1 text-green-500/50 hover:text-green-400 rounded transition-colors" data-testid={`dm-reply-${msg.id}`} title="Reply">
                      <Reply className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleCopy(msg.message)} className="p-1 text-green-500/50 hover:text-green-400 rounded transition-colors" data-testid={`dm-copy-${msg.id}`} title="Copy">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 pb-3 pt-2 border-t border-green-500/20 shrink-0">
        {replyTo && (
          <div className="flex items-center gap-2 mb-1 px-3 py-1.5 bg-green-500/5 border border-green-500/15 rounded-t text-xs">
            <Reply className="w-3 h-3 text-green-500/60" />
            <span className="text-green-500/60">Replying to</span>
            <span className="text-green-400 font-medium">@{replyTo.username}</span>
            <span className="text-green-500/30 truncate flex-1">{replyTo.message.slice(0, 60)}{replyTo.message.length > 60 ? "..." : ""}</span>
            <button onClick={() => setReplyTo(null)} className="text-green-500/40 hover:text-green-400 p-0.5 transition-colors" data-testid="dm-cancel-reply">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        <div className={`flex items-center bg-black/60 border border-green-500/30 ${replyTo ? "rounded-b" : "rounded"} px-3`}>
          <span className="text-green-500/30 text-sm mr-1 shrink-0">{'>'}</span>
          <input
            ref={inputRef}
            data-testid="input-dm-message"
            placeholder={`Message ${targetUser.name || targetUser.username}...`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            className="flex-1 bg-transparent border-0 outline-none text-green-400 text-sm py-2.5 px-1 placeholder:text-green-500/25 font-mono"
            maxLength={1000}
          />
          <ObjectUploader
            onGetUploadParameters={getUploadParameters}
            onComplete={(result) => {
              if (result.successful?.[0]) {
                const uploadResponse = result.successful[0].response?.body as any;
                if (uploadResponse?.objectPath) {
                  handleSend(uploadResponse.objectPath);
                }
              }
            }}
            buttonClassName="p-1.5 text-green-500/30 hover:text-green-400 transition-colors bg-transparent border-0 shadow-none"
          >
            <ImageIcon className="w-4 h-4" />
          </ObjectUploader>
          <button
            data-testid="button-send-dm"
            onClick={() => handleSend()}
            disabled={(!message.trim()) || sendMessage.isPending}
            className="text-green-500/50 hover:text-green-400 p-1.5 disabled:opacity-20 shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function FinanceTab({ stats, applicants, onConfirmPayment, deleteUserMutation }: { stats: any; applicants: any[]; onConfirmPayment: (id: string) => void; deleteUserMutation: any }) {
  const paymentPending = applicants.filter((u: any) => u.status === "payment");
  const paid = applicants.filter((u: any) => u.paymentConfirmed);

  return (
    <div className="space-y-4 md:space-y-6">
      <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4">REVENUE_STREAM_ANALYSIS</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-3 sm:p-4 md:p-6 border border-green-500/30 bg-green-500/5 text-center">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2">${stats?.weeklyRevenue?.toLocaleString() || 0}</div>
          <div className="text-[10px] sm:text-xs opacity-70">WEEKLY REVENUE</div>
        </div>
        <div className="p-3 sm:p-4 md:p-6 border border-green-500/30 bg-green-500/5 text-center">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2">{stats?.activeStudents || 0}</div>
          <div className="text-[10px] sm:text-xs opacity-70">ACTIVE STUDENTS</div>
        </div>
        <div className="p-3 sm:p-4 md:p-6 border border-red-500/30 bg-red-950/10 text-center text-red-400">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2 text-red-500">{stats?.paymentPending || 0}</div>
          <div className="text-[10px] sm:text-xs opacity-70">PAYMENTS PENDING</div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-4">
        <div className="p-3 sm:p-4 border border-green-500/20 bg-black/20 text-center">
          <div className="text-lg sm:text-xl font-bold mb-1">{stats?.totalStudents || 0}</div>
          <div className="text-[10px] sm:text-xs opacity-70 uppercase">Total</div>
        </div>
        <div className="p-3 sm:p-4 border border-yellow-500/20 bg-black/20 text-center text-yellow-400">
          <div className="text-lg sm:text-xl font-bold mb-1">{stats?.pendingApplicants || 0}</div>
          <div className="text-[10px] sm:text-xs opacity-70 uppercase">Pending</div>
        </div>
        <div className="p-3 sm:p-4 border border-green-500/20 bg-black/20 text-center">
          <div className="text-lg sm:text-xl font-bold mb-1">${stats?.totalRevenue?.toLocaleString() || 0}</div>
          <div className="text-[10px] sm:text-xs opacity-70 uppercase">Revenue</div>
        </div>
      </div>

      {paymentPending.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm border-b border-yellow-500/30 pb-2 mb-3 text-yellow-400">PENDING_PAYMENT_VERIFICATIONS</h3>
          <div className="space-y-2">
            {paymentPending.map((u: any) => (
              <div key={u.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 border border-yellow-500/20 bg-yellow-900/5 gap-2">
                <div>
                  <span className="font-bold text-yellow-400">{u.name || u.username}</span>
                  {u.paymentCode ? (
                    <span className="text-xs ml-2">Code: <span className="text-yellow-300 font-bold">{u.paymentCode}</span></span>
                  ) : (
                    <span className="text-xs text-red-400 ml-2">No code submitted</span>
                  )}
                </div>
                {u.paymentCode && (
                  <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold" onClick={() => onConfirmPayment(u.id)}>
                    <CheckCircle className="w-4 h-4 mr-1" /> VERIFY
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {paid.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm border-b border-green-500/30 pb-2 mb-3">CONFIRMED_PAYMENTS ({paid.length})</h3>
          <div className="space-y-2">
            {paid.map((u: any) => (
              <div key={u.id} className="flex items-center justify-between p-3 border border-green-500/20 bg-green-900/5">
                <div>
                  <span className="font-bold">{u.name || u.username}</span>
                  <span className="text-xs text-green-400 ml-2">[VERIFIED]</span>
                  <span className="text-xs opacity-50 ml-2">Code: {u.paymentCode}</span>
                  {u.activeUntil && (
                    <span className="text-xs text-cyan-400 ml-2">
                      <Timer className="w-3 h-3 inline mr-1" />{formatTimeLeft(u.activeUntil)}
                    </span>
                  )}
                </div>
                <span className="text-green-400 text-sm font-bold">$800</span>
              </div>
            ))}
          </div>
        </div>
      )}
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

function ChannelsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [type, setType] = useState<"video" | "voice">("video");
  const [url, setUrl] = useState("");

  const { data: channelsList = [] } = useQuery({
    queryKey: ["channels"],
    queryFn: () => apiRequest("/api/channels"),
  });

  const addChannel = useMutation({
    mutationFn: () => apiRequest("/api/channels", { method: "POST", body: JSON.stringify({ name, type, url }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["channels"] });
      setName("");
      setUrl("");
      toast({ title: "Channel Created", description: "Students can now access this channel" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const toggleChannel = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      apiRequest(`/api/channels/${id}`, { method: "PATCH", body: JSON.stringify({ active }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["channels"] }),
  });

  const deleteChannel = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/channels/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["channels"] }),
  });

  return (
    <div className="space-y-6">
      <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4 flex items-center gap-2">
        <Video className="w-4 h-4" /> CHANNEL_MANAGER
      </h2>

      <div className="p-4 border border-green-500/20 bg-black/40 space-y-3">
        <div className="text-xs text-green-500/70 mb-2">CREATE NEW CHANNEL</div>
        <div className="flex flex-col md:flex-row gap-2">
          <Input placeholder="Channel name" value={name} onChange={e => setName(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30 flex-1" />
          <select value={type} onChange={e => setType(e.target.value as "video" | "voice")} className="bg-black border border-green-500/30 text-green-500 px-3 py-2 text-sm rounded">
            <option value="video">Video</option>
            <option value="voice">Voice</option>
          </select>
          <Input placeholder="URL (e.g. https://zoom.us/j/...)" value={url} onChange={e => setUrl(e.target.value)} className="bg-black border-green-500/30 text-green-500 placeholder:text-green-500/30 flex-1" />
          <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold" onClick={() => addChannel.mutate()} disabled={!name.trim() || !url.trim()}>
            <Plus className="w-4 h-4 mr-1" /> ADD
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {channelsList.map((ch: any) => (
          <div key={ch.id} className={`flex flex-col md:flex-row items-start md:items-center justify-between p-3 border bg-black/40 gap-2 ${ch.active ? "border-green-500/30" : "border-red-500/20 opacity-50"}`}>
            <div className="flex items-center gap-3 flex-1">
              {ch.type === "video" ? <Video className="w-4 h-4 text-blue-400" /> : <Phone className="w-4 h-4 text-green-400" />}
              <div>
                <div className="font-bold">{ch.name}</div>
                <div className="text-xs opacity-50 truncate max-w-[300px]">{ch.url}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <span className={`text-xs px-2 py-1 border ${ch.active ? "border-green-500/50 text-green-400" : "border-red-500/50 text-red-400"}`}>
                {ch.active ? "ACTIVE" : "DISABLED"}
              </span>
              <Button variant="ghost" size="sm" className={ch.active ? "text-yellow-500 hover:text-yellow-400" : "text-green-500 hover:text-green-400"} onClick={() => toggleChannel.mutate({ id: ch.id, active: !ch.active })}>
                {ch.active ? "DISABLE" : "ENABLE"}
              </Button>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => deleteChannel.mutate(ch.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
        {channelsList.length === 0 && (
          <div className="text-green-500/30 text-center py-8">
            NO CHANNELS CONFIGURED<br />
            <span className="text-xs">Add a Zoom, Google Meet, or Discord link above</span>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminChatTab() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const { getUploadParameters, uploadFile } = useUpload();
  const [showMembers, setShowMembers] = useState(true);
  const [roleEditId, setRoleEditId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<{ id: string; username: string; message: string } | null>(null);
  const [activeTextChannel, setActiveTextChannel] = useState<string | null>(() => {
    return localStorage.getItem("admin_last_chat_channel");
  });

  useEffect(() => {
    if (activeTextChannel) {
      localStorage.setItem("admin_last_chat_channel", activeTextChannel);
    } else {
      localStorage.removeItem("admin_last_chat_channel");
    }
  }, [activeTextChannel]);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelVisibility, setNewChannelVisibility] = useState<"public" | "private">("public");
  const [newChannelRoles, setNewChannelRoles] = useState<string[]>([]);
  const [newChannelUserIds, setNewChannelUserIds] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: messages = [] } = useQuery({
    queryKey: ["chat-messages", activeTextChannel],
    queryFn: () => apiRequest(`/api/chat${activeTextChannel ? `?channelId=${activeTextChannel}` : ""}`),
    refetchInterval: 3000,
  });

  const { data: channelsList = [] } = useQuery({
    queryKey: ["channels"],
    queryFn: () => apiRequest("/api/channels"),
  });

  const { data: textChannels = [] } = useQuery({
    queryKey: ["text-channels"],
    queryFn: () => apiRequest("/api/text-channels"),
  });

  const activeChannelName = activeTextChannel
    ? (textChannels as any[]).find((c: any) => c.id === activeTextChannel)?.name || "channel"
    : "general";

  const { data: members = [] } = useQuery({
    queryKey: ["chat-members"],
    queryFn: () => apiRequest("/api/chat-members"),
    refetchInterval: 10000,
  });

  const activeChannels = (channelsList || []).filter((c: any) => c.active);
  const videoChannels = activeChannels.filter((c: any) => c.type === "video");
  const voiceChannels = activeChannels.filter((c: any) => c.type === "voice");

  const sendMessage = useMutation({
    mutationFn: (data: { message: string; imageUrl?: string; replyToId?: string; replyToUsername?: string }) => apiRequest("/api/chat", {
      method: "POST",
      body: JSON.stringify({ ...data, channelId: activeTextChannel }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", activeTextChannel] });
      setMessage("");
      setReplyTo(null);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteMessage = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/chat/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["chat-messages", activeTextChannel] }),
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const createTextChannel = useMutation({
    mutationFn: (data: any) => apiRequest("/api/text-channels", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["text-channels"] });
      setShowCreateChannel(false);
      setNewChannelName("");
      setNewChannelVisibility("public");
      setNewChannelRoles([]);
      setNewChannelUserIds([]);
      toast({ title: "Channel Created" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteTextChannel = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/text-channels/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["text-channels"] });
      if (activeTextChannel) setActiveTextChannel(null);
      toast({ title: "Channel Deleted" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const updateRole = useMutation({
    mutationFn: ({ id, chatRole }: { id: string; chatRole: string }) =>
      apiRequest(`/api/admin/users/${id}/chat-role`, { method: "PATCH", body: JSON.stringify({ chatRole }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat-members"] });
      setRoleEditId(null);
      toast({ title: "Role Updated", description: "Member role has been changed" });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (imageUrl?: string) => {
    if (!message.trim() && !imageUrl) return;
    const replyData = replyTo ? { replyToId: replyTo.id, replyToUsername: replyTo.username } : {};
    sendMessage.mutate({ message: message.trim() || "Sent an image", imageUrl, ...replyData });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === "Escape" && replyTo) {
      setReplyTo(null);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (!file) return;
        const result = await uploadFile(file);
        if (result?.objectPath) {
          handleSend(result.objectPath);
        }
        return;
      }
    }
  };

  const handleReply = (msg: any) => {
    setReplyTo({ id: msg.id, username: msg.username, message: msg.message });
    inputRef.current?.focus();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copied", description: "Message copied to clipboard" });
    });
  };

  const handleCreateChannel = () => {
    if (!newChannelName.trim()) return;
    createTextChannel.mutate({
      name: newChannelName.trim().toLowerCase().replace(/\s+/g, "-"),
      visibility: newChannelVisibility,
      allowedRoles: newChannelVisibility === "private" ? newChannelRoles : [],
      allowedUserIds: newChannelVisibility === "private" ? newChannelUserIds : [],
    });
  };

  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();

  const shouldShowHeader = (index: number) => {
    if (index === 0) return true;
    const prev = messages[index - 1];
    const curr = messages[index];
    if (prev.userId !== curr.userId) return true;
    return new Date(curr.createdAt).getTime() - new Date(prev.createdAt).getTime() > 5 * 60 * 1000;
  };

  const roleColors: Record<string, string> = {
    "Instructor": "text-yellow-400",
    "Senior Cadet": "text-purple-400",
    "Mentor": "text-blue-400",
    "Moderator": "text-red-400",
    "VIP": "text-amber-400",
    "Cadet": "text-green-400",
  };

  const validRoles = ["Cadet", "Senior Cadet", "Instructor", "Mentor", "Moderator", "VIP"];
  const adminMembers = members.filter((m: any) => m.role === "admin");
  const membersByRole: Record<string, any[]> = {};
  members.filter((m: any) => m.role !== "admin").forEach((m: any) => {
    const role = m.chatRole || "Cadet";
    if (!membersByRole[role]) membersByRole[role] = [];
    membersByRole[role].push(m);
  });
  const roleOrder = ["Instructor", "Senior Cadet", "Mentor", "Moderator", "VIP", "Cadet"];

  return (
    <div className="flex absolute inset-0 m-0 p-0">
      <div className="w-[180px] shrink-0 bg-black/40 border-r border-green-500/20 flex-col overflow-hidden hidden md:flex">
        <div className="h-10 px-3 flex items-center gap-2 border-b border-green-500/20 bg-black/60 shrink-0">
          <Terminal className="w-3.5 h-3.5 text-green-500/60" />
          <span className="text-green-400 font-bold text-xs tracking-wider truncate">TCA_COMMS</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-3">
          <div>
            <div className="flex items-center justify-between px-1 mb-1">
              <p className="text-[9px] font-bold text-green-500/40 uppercase tracking-widest">TEXT CHANNELS</p>
              <button onClick={() => setShowCreateChannel(!showCreateChannel)} className="text-green-500/40 hover:text-green-400 transition-colors" data-testid="button-create-text-channel">
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <button
              onClick={() => setActiveTextChannel(null)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${!activeTextChannel ? "bg-green-500/15 text-green-400" : "text-green-500/60 hover:text-green-400 hover:bg-green-500/10"}`}
              data-testid="admin-channel-general"
            >
              <Hash className="w-3.5 h-3.5 opacity-60" />
              <span className="truncate">general</span>
            </button>
            {(textChannels as any[]).map((ch: any) => (
              <div key={ch.id} className="group flex items-center">
                <button
                  onClick={() => setActiveTextChannel(ch.id)}
                  className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${activeTextChannel === ch.id ? "bg-green-500/15 text-green-400" : "text-green-500/60 hover:text-green-400 hover:bg-green-500/10"}`}
                  data-testid={`admin-text-channel-${ch.id}`}
                >
                  {ch.visibility === "private" ? <Lock className="w-3.5 h-3.5 opacity-60" /> : <Hash className="w-3.5 h-3.5 opacity-60" />}
                  <span className="truncate">{ch.name}</span>
                </button>
                <button
                  onClick={() => deleteTextChannel.mutate(ch.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-500/60 hover:text-red-400 p-1 transition-opacity"
                  data-testid={`delete-text-channel-${ch.id}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {showCreateChannel && (
              <div className="mt-2 p-2 bg-black/60 border border-green-500/20 rounded space-y-2">
                <input
                  data-testid="input-new-channel-name"
                  placeholder="channel-name"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  className="w-full bg-black border border-green-500/30 text-green-400 text-xs px-2 py-1.5 rounded outline-none focus:border-green-400 placeholder:text-green-500/25 font-mono"
                />
                <div className="flex gap-1">
                  <button
                    onClick={() => setNewChannelVisibility("public")}
                    className={`flex-1 text-[9px] px-2 py-1 rounded border ${newChannelVisibility === "public" ? "border-green-500/40 bg-green-500/15 text-green-400" : "border-green-500/20 text-green-500/40"}`}
                    data-testid="channel-visibility-public"
                  >
                    PUBLIC
                  </button>
                  <button
                    onClick={() => setNewChannelVisibility("private")}
                    className={`flex-1 text-[9px] px-2 py-1 rounded border ${newChannelVisibility === "private" ? "border-yellow-500/40 bg-yellow-500/15 text-yellow-400" : "border-green-500/20 text-green-500/40"}`}
                    data-testid="channel-visibility-private"
                  >
                    PRIVATE
                  </button>
                </div>
                {newChannelVisibility === "private" && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <p className="text-[9px] text-green-500/40 uppercase tracking-wider">ALLOWED ROLES</p>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                        {["Cadet", "Senior Cadet", "Instructor", "Mentor", "Moderator", "VIP"].map(r => (
                          <label key={r} className="flex items-center gap-1.5 text-[10px] text-green-500/60 cursor-pointer hover:text-green-400">
                            <input
                              type="checkbox"
                              checked={newChannelRoles.includes(r)}
                              onChange={(e) => setNewChannelRoles(e.target.checked ? [...newChannelRoles, r] : newChannelRoles.filter(x => x !== r))}
                              className="accent-green-500 w-3 h-3"
                            />
                            {r}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[9px] text-green-500/40 uppercase tracking-wider">ALLOWED USERS</p>
                      <div className="max-h-32 overflow-y-auto border border-green-500/10 rounded p-1 space-y-1 bg-black/40 no-scrollbar">
                        {members.filter((m: any) => m.role !== "admin").length === 0 && (
                          <p className="text-[9px] text-green-500/30 text-center py-1 italic">No students found</p>
                        )}
                        {members.filter((m: any) => m.role !== "admin").map((m: any) => (
                          <label key={m.id} className="flex items-center gap-1.5 text-[10px] text-green-500/60 cursor-pointer hover:text-green-400 px-1 py-0.5 rounded hover:bg-green-500/5 transition-colors">
                            <input
                              type="checkbox"
                              checked={newChannelUserIds.includes(m.id)}
                              onChange={(e) => setNewChannelUserIds(e.target.checked ? [...newChannelUserIds, m.id] : newChannelUserIds.filter(x => x !== m.id))}
                              className="accent-green-500 w-3 h-3"
                            />
                            <span className="truncate">{m.username}</span>
                            <span className="text-[8px] opacity-40 ml-auto">({m.chatRole || "Cadet"})</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <button
                  onClick={handleCreateChannel}
                  disabled={!newChannelName.trim()}
                  className="w-full text-[10px] py-1.5 rounded bg-green-500/20 text-green-400 hover:bg-green-500/30 disabled:opacity-30 transition-colors"
                  data-testid="button-confirm-create-channel"
                >
                  CREATE
                </button>
              </div>
            )}
          </div>

          {videoChannels.length > 0 && (
            <div>
              <p className="text-[9px] font-bold text-green-500/40 uppercase tracking-widest px-1 mb-1">VIDEO</p>
              {videoChannels.map((ch: any) => (
                <a key={ch.id} href={ch.url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-green-500/60 hover:text-green-400 hover:bg-green-500/10 transition-colors">
                  <Video className="w-3.5 h-3.5 opacity-60" />
                  <span className="truncate">{ch.name}</span>
                  <ExternalLink className="w-3 h-3 ml-auto opacity-30" />
                </a>
              ))}
            </div>
          )}

          {voiceChannels.length > 0 && (
            <div>
              <p className="text-[9px] font-bold text-green-500/40 uppercase tracking-widest px-1 mb-1">VOICE</p>
              {voiceChannels.map((ch: any) => (
                <a key={ch.id} href={ch.url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-green-500/60 hover:text-green-400 hover:bg-green-500/10 transition-colors">
                  <Phone className="w-3.5 h-3.5 opacity-60" />
                  <span className="truncate">{ch.name}</span>
                  <ExternalLink className="w-3 h-3 ml-auto opacity-30" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="p-2 border-t border-green-500/15 shrink-0">
          <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-black/40">
            <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center text-[9px] font-bold text-yellow-400 relative">
              {getInitials(user?.username || "A")}
              <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500 border border-black" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-yellow-400 truncate">{user?.username}</p>
              <p className="text-[9px] text-green-500/40">ADMIN</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-10 px-4 flex items-center gap-3 border-b border-green-500/30 bg-black/40 shrink-0">
          {activeTextChannel && (textChannels as any[]).find((c: any) => c.id === activeTextChannel)?.visibility === "private" ? (
            <Lock className="w-4 h-4 text-yellow-500/60" />
          ) : (
            <span className="text-green-500/60 text-lg font-bold">#</span>
          )}
          <span className="text-green-400 font-bold text-sm tracking-wide uppercase">{activeChannelName}</span>
          <div className="w-px h-5 bg-green-500/20 mx-1 hidden sm:block" />
          <span className="text-green-500/40 text-xs truncate hidden sm:block">
            {activeTextChannel ? ((textChannels as any[]).find((c: any) => c.id === activeTextChannel)?.visibility === "private" ? "Restricted channel" : "Public channel") : "Group chat monitor — all academy members"}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] text-green-500/30 hidden sm:block">{messages.length} MSG{messages.length !== 1 ? "S" : ""}</span>
            <button
              onClick={() => setShowMembers(!showMembers)}
              className={`p-1 rounded transition-colors ${showMembers ? "text-green-400 bg-green-500/15" : "text-green-500/40 hover:text-green-400"}`}
              data-testid="button-toggle-admin-members"
            >
              <Users className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 overflow-y-auto px-4 py-2 min-h-0">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-green-500/30">
                  <MessageSquare className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-sm">NO MESSAGES IN CHANNEL</p>
                  <p className="text-xs mt-1">Waiting for transmissions...</p>
                </div>
              ) : (
                <>
                  <div className="mb-4 pt-2 pb-3 border-b border-green-500/10">
                    <p className="text-[11px] text-green-500/30 text-center">— BEGINNING OF #{activeChannelName.toUpperCase()} —</p>
                  </div>
                  {messages.map((msg: any, index: number) => {
                    const isAdmin = msg.role === "admin";
                    const showHeader = shouldShowHeader(index);
                    return (
                      <div
                        key={msg.id}
                        className={`group/msg flex gap-3 px-2 py-0.5 hover:bg-green-500/5 rounded relative ${showHeader ? "mt-3 pt-1" : "mt-0"}`}
                        data-testid={`admin-chat-msg-${msg.id}`}
                      >
                        {showHeader ? (
                          <div className={`w-9 h-9 rounded-full border ${isAdmin ? "border-yellow-500/40 bg-yellow-500/10" : "border-green-500/30 bg-green-500/10"} flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${isAdmin ? "text-yellow-400" : "text-green-400"}`}>
                            {getInitials(msg.username)}
                          </div>
                        ) : (
                          <div className="w-9 shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          {showHeader && (
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className={`font-bold text-sm ${isAdmin ? "text-yellow-400" : "text-green-400"}`}>
                                {msg.username}
                              </span>
                              {isAdmin && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 font-bold uppercase tracking-wider">ADMIN</span>
                              )}
                              <span className="text-[11px] text-green-500/30">
                                {new Date(msg.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })} {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                          )}
                          {msg.replyToUsername && (
                            <div className="flex items-center gap-1.5 mb-1 text-xs text-green-500/50">
                              <Reply className="w-3 h-3 rotate-180" />
                              <span className="text-green-400/70 font-medium">@{msg.replyToUsername}</span>
                            </div>
                          )}
                            <p className="text-green-100/80 text-sm leading-relaxed break-words">{msg.message}</p>
                            {msg.imageUrl && (
                              <div className="mt-2 rounded-lg overflow-hidden border border-green-500/10 max-w-sm">
                                <img src={msg.imageUrl} alt="Uploaded" className="w-full h-auto object-cover" />
                              </div>
                            )}
                        </div>
                        <div className="absolute top-0 right-1 opacity-0 group-hover/msg:opacity-100 flex items-center gap-0.5 bg-black/80 border border-green-500/20 rounded-md px-0.5 py-0.5 shadow-lg transition-opacity">
                          <button
                            onClick={() => handleReply(msg)}
                            className="p-1 text-green-500/50 hover:text-green-400 rounded transition-colors"
                            data-testid={`reply-msg-${msg.id}`}
                            title="Reply"
                          >
                            <Reply className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleCopy(msg.message)}
                            className="p-1 text-green-500/50 hover:text-green-400 rounded transition-colors"
                            data-testid={`copy-msg-${msg.id}`}
                            title="Copy"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteMessage.mutate(msg.id)}
                            className="p-1 text-red-500/50 hover:text-red-400 rounded transition-colors"
                            data-testid={`delete-msg-${msg.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-4 pb-3 pt-2 border-t border-green-500/20 shrink-0">
              {replyTo && (
                <div className="flex items-center gap-2 mb-1 px-3 py-1.5 bg-green-500/5 border border-green-500/15 rounded-t text-xs">
                  <Reply className="w-3 h-3 text-green-500/60" />
                  <span className="text-green-500/60">Replying to</span>
                  <span className="text-green-400 font-medium">@{replyTo.username}</span>
                  <span className="text-green-500/30 truncate flex-1">{replyTo.message.slice(0, 60)}{replyTo.message.length > 60 ? "..." : ""}</span>
                  <button onClick={() => setReplyTo(null)} className="text-green-500/40 hover:text-green-400 p-0.5 transition-colors" data-testid="admin-cancel-reply">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              <div className={`flex items-center bg-black/60 border border-green-500/30 ${replyTo ? "rounded-b" : "rounded"} px-3`}>
                <span className="text-green-500/30 text-sm mr-1 shrink-0">{'>'}</span>
                <input
                  ref={inputRef}
                  data-testid="input-admin-chat"
                  placeholder={`Message #${activeChannelName} as admin...`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  className="flex-1 bg-transparent border-0 outline-none text-green-400 text-sm py-2.5 px-1 placeholder:text-green-500/25 font-mono"
                  maxLength={1000}
                />
                <ObjectUploader
                  onGetUploadParameters={getUploadParameters}
                  onComplete={(result) => {
                    if (result.successful?.[0]) {
                      const uploadResponse = result.successful[0].response?.body as any;
                      if (uploadResponse?.objectPath) {
                        handleSend(uploadResponse.objectPath);
                      }
                    }
                  }}
                  buttonClassName="p-1.5 text-green-500/30 hover:text-green-400 transition-colors bg-transparent border-0 shadow-none"
                >
                  <ImageIcon className="w-4 h-4" />
                </ObjectUploader>
                <button
                  data-testid="button-admin-send"
                  onClick={() => handleSend()}
                  disabled={(!message.trim() && !sendMessage.isPending)}
                  className="text-green-500/50 hover:text-green-400 p-1.5 disabled:opacity-20 shrink-0 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {showMembers && (
            <div className="w-[200px] shrink-0 border-l border-green-500/15 bg-black/30 overflow-y-auto p-3 hidden sm:block" data-testid="admin-members-sidebar">
              {adminMembers.length > 0 && (
                <div className="mb-4">
                  <p className="text-[9px] font-bold text-green-500/40 uppercase tracking-widest mb-2">ADMIN — {adminMembers.length}</p>
                  {adminMembers.map((m: any) => (
                    <div key={m.id} className="flex items-center gap-2 px-1 py-1.5 rounded hover:bg-green-500/10 transition-colors" data-testid={`admin-member-${m.id}`}>
                      <div className="w-7 h-7 rounded-full bg-yellow-500/20 flex items-center justify-center text-[10px] font-bold text-yellow-400 relative">
                        {getInitials(m.username)}
                        <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-black" />
                      </div>
                      <span className="text-sm text-yellow-400 font-medium truncate">{m.username}</span>
                    </div>
                  ))}
                </div>
              )}

              {roleOrder.map(role => {
                const roleMembers = membersByRole[role];
                if (!roleMembers || roleMembers.length === 0) return null;
                return (
                  <div key={role} className="mb-4">
                    <p className="text-[9px] font-bold text-green-500/40 uppercase tracking-widest mb-2">{role} — {roleMembers.length}</p>
                    {roleMembers.map((m: any) => (
                      <div key={m.id} className="group" data-testid={`admin-member-${m.id}`}>
                        <div
                          className="flex items-center gap-2 px-1 py-1.5 rounded hover:bg-green-500/10 transition-colors cursor-pointer"
                          onClick={() => setRoleEditId(roleEditId === m.id ? null : m.id)}
                        >
                          <div className="w-7 h-7 rounded-full bg-green-500/15 flex items-center justify-center text-[10px] font-bold text-green-400 relative">
                            {getInitials(m.username)}
                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-black" />
                          </div>
                          <span className={`text-sm font-medium truncate ${roleColors[role] || "text-green-400"}`}>{m.username}</span>
                        </div>
                        {roleEditId === m.id && (
                          <div className="ml-9 mt-1 mb-2 p-2 bg-black/60 border border-green-500/20 rounded space-y-1">
                            <p className="text-[9px] text-green-500/50 uppercase tracking-wider mb-1">ASSIGN ROLE</p>
                            {validRoles.map(r => (
                              <button
                                key={r}
                                onClick={() => updateRole.mutate({ id: m.id, chatRole: r })}
                                className={`w-full text-left text-xs px-2 py-1 rounded transition-colors ${m.chatRole === r ? "bg-green-500/20 text-green-400" : "text-green-500/60 hover:bg-green-500/10 hover:text-green-400"}`}
                                data-testid={`role-option-${r}-${m.id}`}
                              >
                                {r}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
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
