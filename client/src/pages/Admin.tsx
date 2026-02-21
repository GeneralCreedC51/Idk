import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal, Users, DollarSign, Send, LogOut, Check, X, ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

// Mock Data for Admin
const MOCK_APPLICANTS = [
  { id: 1, name: "Alex Chen", age: 19, interest: "Game Dev", status: "pending", date: "2026-02-10" },
  { id: 2, name: "Sarah Connor", age: 22, interest: "Robotics", status: "pending", date: "2026-02-09" },
  { id: 3, name: "Neo Anderson", age: 25, interest: "Coding", status: "payment_pending", date: "2026-02-08" },
];

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      setLocation("/");
    }
  }, [user, setLocation]);

  const [activeTab, setActiveTab] = useState<"users" | "finance" | "comms">("users");
  const [applicants, setApplicants] = useState(MOCK_APPLICANTS);
  const [logs, setLogs] = useState<string[]>([
    "> SYSTEM INITIALIZED...",
    "> ADMIN PRIVILEGES GRANTED",
    "> CONNECTED TO SECURE DATABASE",
    "> WAITING FOR INPUT..."
  ]);

  const addLog = (msg: string) => setLogs(prev => [...prev, `> ${msg}`]);

  const handleAction = (id: number, action: "accept" | "deny" | "drop") => {
    addLog(`EXECUTING ACTION: ${action.toUpperCase()} ON USER ID ${id}`);
    setApplicants(prev => prev.map(u => 
      u.id === id ? { ...u, status: action === 'accept' ? 'accepted' : 'rejected' } : u
    ));
  };

  return (
    <div className="h-screen bg-black text-green-500 font-mono flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex flex-col md:flex-row items-center justify-between border-b border-green-500/30 p-4 gap-4 md:gap-0 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 md:w-6 md:h-6 animate-pulse" />
          <h1 className="text-lg md:text-xl font-bold tracking-widest">TCA_ADMIN_CONSOLE v2.0</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-xs text-green-500/50">UPTIME: 42h 12m 33s</div>
          <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400 hover:bg-red-950/20" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" /> DISCONNECT
          </Button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0">
        {/* Sidebar */}
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-green-500/30 p-2 md:p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-hidden shrink-0 no-scrollbar">
          <Button 
            variant="ghost" 
            className={`justify-start hover:bg-green-500/10 hover:text-green-400 shrink-0 ${activeTab === 'users' ? 'bg-green-500/20 text-green-400' : 'text-green-500/70'}`}
            onClick={() => setActiveTab('users')}
          >
            <Users className="w-4 h-4 mr-2" /> APPLICANTS
          </Button>
          <Button 
            variant="ghost" 
            className={`justify-start hover:bg-green-500/10 hover:text-green-400 ${activeTab === 'finance' ? 'bg-green-500/20 text-green-400' : 'text-green-500/70'}`}
            onClick={() => setActiveTab('finance')}
          >
            <DollarSign className="w-4 h-4 mr-2" /> FINANCES
          </Button>
          <Button 
            variant="ghost" 
            className={`justify-start hover:bg-green-500/10 hover:text-green-400 ${activeTab === 'comms' ? 'bg-green-500/20 text-green-400' : 'text-green-500/70'}`}
            onClick={() => setActiveTab('comms')}
          >
            <Send className="w-4 h-4 mr-2" /> COMMS_LINK
          </Button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-green-950/5 p-4 relative min-h-0">
          {/* CRT Scanline Effect Overlay */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20"></div>

          {activeTab === "users" && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4">PENDING_APPROVAL_QUEUE</h2>
              <div className="grid gap-4">
                {applicants.map(user => (
                  <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border border-green-500/30 bg-black/40 hover:bg-green-500/5 transition-colors gap-4 md:gap-0">
                    <div>
                      <div className="font-bold text-base md:text-lg">{user.name} <span className="text-xs opacity-50">[{user.date}]</span></div>
                      <div className="text-xs md:text-sm opacity-70">Focus: {user.interest} | Status: {user.status.toUpperCase()}</div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      {user.status === "pending" && (
                        <>
                          <Button size="sm" className="bg-green-600 hover:bg-green-500 text-black font-bold flex-1 md:flex-auto" onClick={() => handleAction(user.id, "accept")}>
                            <Check className="w-4 h-4 mr-1" /> ACCEPT
                          </Button>
                          <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-950/50 flex-1 md:flex-auto" onClick={() => handleAction(user.id, "deny")}>
                            <X className="w-4 h-4 mr-1" /> DENY
                          </Button>
                        </>
                      )}
                      {user.status !== "pending" && <span className="text-xs md:text-sm px-3 py-1 border border-green-500/30 w-full text-center md:w-auto">{user.status}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "finance" && (
             <div className="space-y-4 md:space-y-6">
               <h2 className="text-sm md:text-lg border-b border-green-500/30 pb-2 mb-4">REVENUE_STREAM_ANALYSIS</h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="p-4 md:p-6 border border-green-500/30 bg-green-500/5 text-center">
                   <div className="text-2xl md:text-3xl font-bold mb-2">$24,800</div>
                   <div className="text-xs opacity-70">MONTHLY REVENUE</div>
                 </div>
                 <div className="p-4 md:p-6 border border-green-500/30 bg-green-500/5 text-center">
                   <div className="text-2xl md:text-3xl font-bold mb-2">31</div>
                   <div className="text-xs opacity-70">ACTIVE STUDENTS</div>
                 </div>
                 <div className="p-4 md:p-6 border border-red-500/30 bg-red-950/10 text-center text-red-400">
                   <div className="text-2xl md:text-3xl font-bold mb-2 text-red-500">3</div>
                   <div className="text-xs opacity-70">PAYMENTS OVERDUE</div>
                 </div>
               </div>
             </div>
          )}

           {activeTab === "comms" && (
             <div className="space-y-6">
               <h2 className="text-lg border-b border-green-500/30 pb-2 mb-4">GLOBAL_BROADCAST_SYSTEM</h2>
               <div className="space-y-4 max-w-2xl">
                 <div className="p-4 border border-yellow-500/30 bg-yellow-900/10 text-yellow-500 mb-4 flex items-center gap-4">
                    <ShieldAlert className="w-8 h-8" />
                    <div className="text-sm">WARNING: This will send a notification to ALL connected clients.</div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs opacity-70">MESSAGE CONTENT</label>
                    <textarea className="w-full h-32 bg-black border border-green-500/50 p-2 focus:outline-none focus:border-green-400 text-green-500 font-mono" placeholder="TYPE SYSTEM MESSAGE..."></textarea>
                 </div>
                 <Button className="w-full bg-green-600 hover:bg-green-500 text-black font-bold">TRANSMIT DATA</Button>
               </div>
             </div>
          )}
        </main>
      </div>

      {/* Terminal Logs */}
      <div className="h-24 md:h-32 border-t border-green-500/30 p-2 font-mono text-[10px] md:text-xs overflow-auto opacity-70 shrink-0 bg-black z-20">
         {logs.map((log, i) => <div key={i}>{log}</div>)}
         <div className="animate-pulse">_</div>
      </div>
    </div>
  );
}
