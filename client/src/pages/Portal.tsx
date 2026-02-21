import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Lock, CreditCard, CheckCircle, Clock, User, ShieldCheck, Video, MessageSquare, FolderGit2, LogOut } from "lucide-react";
import Navbar from "@/components/Navbar";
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

export default function Portal() {
  const { user, isLoading, refetchUser, logout } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return null;
  if (!user) {
    setLocation("/auth");
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="container mx-auto px-6 py-24">
        {user.status === "setup" && <SetupStep onComplete={refetchUser} />}
        {user.status === "pending" && <PendingStep />}
        {user.status === "payment" && <PaymentStep onComplete={refetchUser} />}
        {user.status === "active" && <StudentDashboard />}
        {user.status === "rejected" && <RejectedStep />}
      </div>
    </div>
  );
}

function SetupStep({ onComplete }: { onComplete: () => void }) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [interest, setInterest] = useState("Coding (Python/JS)");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !age.trim()) {
      toast({ title: "Error", description: "Please fill in your name and age", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      await apiRequest("/api/profile", {
        method: "POST",
        body: JSON.stringify({ name, age: parseInt(age), interest, reason }),
      });
      onComplete();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto border-primary/20 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl font-display">INITIAL SETUP</CardTitle>
        <CardDescription className="font-mono">Complete your student profile to request access.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="font-mono text-xs uppercase text-primary">Full Name</Label>
            <Input data-testid="input-name" placeholder="John Doe" className="bg-background/50 border-primary/20" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="font-mono text-xs uppercase text-primary">Age</Label>
            <Input data-testid="input-age" type="number" placeholder="16" className="bg-background/50 border-primary/20" value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="font-mono text-xs uppercase text-primary">Primary Interest</Label>
          <select data-testid="select-interest" className="flex h-10 w-full rounded-md border border-primary/20 bg-background/50 px-3 py-2 text-sm" value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option>Coding (Python/JS)</option>
            <option>Robotics & Hardware</option>
            <option>Game Development</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label className="font-mono text-xs uppercase text-primary">Why do you want to join?</Label>
          <Input data-testid="input-reason" className="bg-background/50 border-primary/20 h-20" value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter>
        <Button data-testid="button-submit-profile" onClick={handleSubmit} disabled={loading} className="w-full bg-primary text-background font-bold">
          {loading ? "SUBMITTING..." : "SUBMIT PROFILE"}
        </Button>
      </CardFooter>
    </Card>
  );
}

function PendingStep() {
  return (
    <Card className="max-w-md mx-auto border-dashed border-yellow-500/50 bg-yellow-500/5 backdrop-blur text-center">
      <CardContent className="pt-6 space-y-4">
        <div className="mx-auto w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center animate-pulse">
          <Clock className="w-8 h-8 text-yellow-500" />
        </div>
        <h2 className="text-2xl font-display text-yellow-500">PENDING REVIEW</h2>
        <p className="font-mono text-muted-foreground">
          Your application is currently under review by TheCodingAcademy Console.
          You will be notified once accepted.
        </p>
      </CardContent>
    </Card>
  );
}

function RejectedStep() {
  return (
    <Card className="max-w-md mx-auto border-dashed border-red-500/50 bg-red-500/5 backdrop-blur text-center">
      <CardContent className="pt-6 space-y-4">
        <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
          <Lock className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-display text-red-500">APPLICATION DENIED</h2>
        <p className="font-mono text-muted-foreground">
          Unfortunately, your application was not accepted at this time.
          Please contact support for more information.
        </p>
      </CardContent>
    </Card>
  );
}

function PaymentStep({ onComplete }: { onComplete: () => void }) {
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const handlePay = async () => {
    setProcessing(true);
    try {
      await apiRequest("/api/confirm-payment", { method: "POST" });
      onComplete();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto border-primary/20 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl font-display">TUITION PAYMENT</CardTitle>
        <CardDescription className="font-mono">Secure your spot in the upcoming cohort.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 p-4 border border-primary/20 rounded bg-primary/5">
          <span className="font-mono text-sm">Weekly Tuition</span>
          <span className="font-display font-bold text-xl">$800.00</span>
        </div>
        
        <div className="space-y-2 opacity-75 pointer-events-none">
          <Label className="font-mono text-xs uppercase">Card Number</Label>
          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <Input value="4242 4242 4242 4242" readOnly className="font-mono bg-background/50 border-primary/20 w-full sm:w-auto flex-1" />
            <Input value="12/26" className="w-24 font-mono bg-background/50 border-primary/20" readOnly />
            <Input value="123" className="w-20 font-mono bg-background/50 border-primary/20" readOnly />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
           <Button variant="outline" className="flex-1 border-primary/20">Google Pay</Button>
           <Button variant="outline" className="flex-1 border-primary/20">Apple Pay</Button>
        </div>
      </CardContent>
      <CardFooter>
        <Button data-testid="button-confirm-payment" onClick={handlePay} className="w-full bg-primary text-background font-bold" disabled={processing}>
          {processing ? "PROCESSING TRANSACTION..." : "CONFIRM PAYMENT"}
        </Button>
      </CardFooter>
    </Card>
  );
}

function StudentDashboard() {
  const { logout } = useAuth();
  const { data: schedule } = useQuery({
    queryKey: ["schedule"],
    queryFn: () => apiRequest("/api/schedule"),
  });
  const { data: assignmentsList } = useQuery({
    queryKey: ["assignments"],
    queryFn: () => apiRequest("/api/assignments"),
  });
  const { data: noticesList } = useQuery({
    queryKey: ["notices"],
    queryFn: () => apiRequest("/api/notices"),
  });

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-white leading-tight">
            STUDENT<span className="text-primary">.DASHBOARD</span>
          </h1>
          <p className="font-mono text-xs sm:text-sm md:text-base text-muted-foreground">
            Welcome back, Cadet. System Status: <span className="text-primary">OPTIMAL</span>.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
           <Button className="bg-secondary text-white hover:bg-secondary/90 w-full sm:w-auto h-11">
             <Video className="mr-2 w-4 h-4"/> Join Voice
           </Button>
           <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 w-full sm:w-auto h-11">
             <MessageSquare className="mr-2 w-4 h-4"/> Group Chat
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-primary/20 bg-card/50 overflow-hidden">
          <CardHeader className="p-4 sm:p-6">
             <CardTitle className="font-display text-primary flex items-center gap-2 text-lg sm:text-xl">
               <Clock className="w-5 h-5"/> ACTIVE SCHEDULE
             </CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
             <div className="font-mono text-sm">
               {schedule && schedule.length > 0 ? schedule.map((item: any) => (
                 <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <span className="text-primary font-bold min-w-[3rem]">{item.time}</span>
                      <span className="sm:hidden text-[10px] px-2 py-0.5 rounded bg-white/10 uppercase border border-white/5">
                        {item.type}
                      </span>
                    </div>
                    <span className="flex-1 text-sm text-white/90">{item.event}</span>
                    <span className="hidden sm:inline-block text-[10px] px-2 py-1 rounded bg-white/10 uppercase border border-white/5">
                      {item.type}
                    </span>
                 </div>
               )) : (
                 <div className="text-muted-foreground text-center py-8">No schedule items yet.</div>
               )}
             </div>
          </CardContent>
        </Card>

        <Card className="border-secondary/20 bg-card/50">
          <CardHeader className="p-4 sm:p-6">
             <CardTitle className="font-display text-secondary flex items-center gap-2 text-lg sm:text-xl">
               <FolderGit2 className="w-5 h-5"/> ASSIGNMENTS
             </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="space-y-4">
              {assignmentsList && assignmentsList.length > 0 ? assignmentsList.map((a: any) => (
                <div key={a.id} className="p-4 bg-secondary/10 border border-secondary/30 rounded-lg space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="text-sm font-bold text-white">{a.title}</div>
                  </div>
                  <div className="text-[10px] font-mono text-secondary-foreground uppercase tracking-wider">Due: {a.dueDate}</div>
                  {a.progress > 0 && (
                    <div className="w-full bg-black/50 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-secondary h-full transition-all duration-500" style={{ width: `${a.progress}%` }}></div>
                    </div>
                  )}
                </div>
              )) : (
                <div className="text-muted-foreground text-center py-4 text-sm">No assignments yet.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-accent/20 bg-card/50 overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
           <CardTitle className="font-display text-accent flex items-center gap-2 text-lg sm:text-xl">
             <ShieldCheck className="w-5 h-5"/> SYSTEM NOTICES
           </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="space-y-3">
            {noticesList && noticesList.length > 0 ? noticesList.map((n: any) => (
              <div key={n.id} className="font-mono text-xs sm:text-sm text-muted-foreground flex gap-2 items-start bg-accent/5 p-3 rounded border border-accent/10">
                <span className="text-accent shrink-0">[ADMIN]</span> 
                <span className="leading-relaxed">{n.message}</span>
              </div>
            )) : (
              <div className="font-mono text-xs sm:text-sm text-muted-foreground text-center py-4 border border-white/5 rounded italic">
                No notices at this time.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center pt-4 pb-8">
        <Button 
          variant="ghost" 
          onClick={logout} 
          className="font-mono text-muted-foreground hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          TERMINATE_SESSION
        </Button>
      </div>
    </div>
  );
}
