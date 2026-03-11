import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Lock, CreditCard, CheckCircle, Clock, User, Users, ShieldCheck, Video, MessageSquare, FolderGit2, LogOut, Send, X, ExternalLink, Phone, Mail, Timer, ArrowLeft, Plus, Hash, ImageIcon, Reply, Copy } from "lucide-react";
import Navbar from "@/components/Navbar";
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

export default function Portal() {
  const { user, isLoading, refetchUser, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [showDmGlobal, setShowDmGlobal] = useState(false);

  const { data: unreadGlobal } = useQuery({
    queryKey: ["dm-unread"],
    queryFn: () => apiRequest("/api/private-messages-unread"),
    refetchInterval: 5000,
    enabled: !!user && user.status !== "active" && user.status !== "rejected",
  });
  const unreadGlobalCount = unreadGlobal?.unread || 0;

  if (isLoading) return null;
  if (!user) {
    setLocation("/auth");
    return null;
  }

  const showFloatingDm = user.status !== "active" && user.status !== "rejected";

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
      {showFloatingDm && (
        <button
          onClick={() => setShowDmGlobal(true)}
          className="fixed bottom-6 right-6 z-40 bg-blue-500 hover:bg-blue-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg transition-colors"
          data-testid="button-floating-dm"
        >
          <Mail className="w-6 h-6" />
          {unreadGlobalCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {unreadGlobalCount}
            </span>
          )}
        </button>
      )}
      {showFloatingDm && showDmGlobal && <StudentDmPanel onClose={() => setShowDmGlobal(false)} />}
    </div>
  );
}

function SetupStep({ onComplete }: { onComplete: () => void }) {
  const { toast } = useToast();
  const { logout } = useAuth();
  const [accountFor, setAccountFor] = useState<"self" | "child">("self");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [interest, setInterest] = useState("Coding (Python/JS)");
  const [reason, setReason] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentContact, setParentContact] = useState("");
  const [childName, setChildName] = useState("");
  const [childAge, setChildAge] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (accountFor === "self") {
      if (!name.trim() || !age.trim()) {
        toast({ title: "Error", description: "Please fill in your name and age", variant: "destructive" });
        return;
      }
    } else {
      if (!childName.trim() || !childAge.trim() || !parentName.trim() || !parentContact.trim()) {
        toast({ title: "Error", description: "Please fill in all child and parent/guardian details", variant: "destructive" });
        return;
      }
    }

    setLoading(true);
    try {
      const body: any = {
        interest,
        reason,
        accountFor,
      };
      if (accountFor === "self") {
        body.name = name;
        body.age = parseInt(age);
      } else {
        body.name = childName;
        body.age = parseInt(childAge);
        body.childName = childName;
        body.childAge = parseInt(childAge);
        body.parentName = parentName;
        body.parentContact = parentContact;
      }
      await apiRequest("/api/profile", {
        method: "POST",
        body: JSON.stringify(body),
      });
      onComplete();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Card className="max-w-2xl mx-auto border-primary/20 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl font-display">INITIAL SETUP</CardTitle>
        <CardDescription className="font-mono">Complete your profile to request access.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label className="font-mono text-xs uppercase text-primary">Who is this account for?</Label>
          <div className="flex gap-3">
            <Button
              data-testid="button-account-self"
              variant={accountFor === "self" ? "default" : "outline"}
              className={accountFor === "self" ? "bg-primary text-background" : "border-primary/30"}
              onClick={() => setAccountFor("self")}
            >
              <User className="w-4 h-4 mr-2" /> Myself
            </Button>
            <Button
              data-testid="button-account-child"
              variant={accountFor === "child" ? "default" : "outline"}
              className={accountFor === "child" ? "bg-primary text-background" : "border-primary/30"}
              onClick={() => setAccountFor("child")}
            >
              <User className="w-4 h-4 mr-2" /> My Child
            </Button>
          </div>
        </div>

        {accountFor === "self" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase text-primary">Your Full Name</Label>
              <Input data-testid="input-name" placeholder="John Doe" className="bg-background/50 border-primary/20" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase text-primary">Your Age</Label>
              <Input data-testid="input-age" type="number" placeholder="16" className="bg-background/50 border-primary/20" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
          </div>
        ) : (
          <>
            <div className="p-3 border border-yellow-500/30 bg-yellow-500/5 rounded text-sm font-mono text-yellow-400">
              You are registering on behalf of your child. We'll need both your details and your child's information.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-mono text-xs uppercase text-primary">Child's Full Name</Label>
                <Input data-testid="input-child-name" placeholder="Child's name" className="bg-background/50 border-primary/20" value={childName} onChange={(e) => setChildName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs uppercase text-primary">Child's Age</Label>
                <Input data-testid="input-child-age" type="number" placeholder="12" className="bg-background/50 border-primary/20" value={childAge} onChange={(e) => setChildAge(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="font-mono text-xs uppercase text-primary">Parent/Guardian Name</Label>
                <Input data-testid="input-parent-name" placeholder="Parent's full name" className="bg-background/50 border-primary/20" value={parentName} onChange={(e) => setParentName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs uppercase text-primary">Parent/Guardian Contact (Email or Phone)</Label>
                <Input data-testid="input-parent-contact" placeholder="email@example.com or phone" className="bg-background/50 border-primary/20" value={parentContact} onChange={(e) => setParentContact(e.target.value)} />
              </div>
            </div>
          </>
        )}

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
    <div className="flex justify-center pt-4">
      <Button 
        variant="ghost" 
        onClick={logout} 
        className="font-mono text-muted-foreground hover:text-red-400 transition-colors"
        data-testid="button-logout-setup"
      >
        <LogOut className="w-4 h-4 mr-2" />
        LOGOUT
      </Button>
    </div>
    </>
  );
}

function PendingStep() {
  const { logout } = useAuth();
  return (
    <>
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
    <div className="flex justify-center pt-4">
      <Button 
        variant="ghost" 
        onClick={logout} 
        className="font-mono text-muted-foreground hover:text-red-400 transition-colors"
        data-testid="button-logout-pending"
      >
        <LogOut className="w-4 h-4 mr-2" />
        LOGOUT
      </Button>
    </div>
    </>
  );
}

function RejectedStep() {
  const { logout } = useAuth();
  return (
    <>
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
    <div className="flex justify-center pt-4">
      <Button 
        variant="ghost" 
        onClick={logout} 
        className="font-mono text-muted-foreground hover:text-red-400 transition-colors"
        data-testid="button-logout-rejected"
      >
        <LogOut className="w-4 h-4 mr-2" />
        LOGOUT
      </Button>
    </div>
    </>
  );
}

function PaymentStep({ onComplete }: { onComplete: () => void }) {
  const [paymentCode, setPaymentCode] = useState("");
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();
  const { user, logout } = useAuth();

  const alreadySubmitted = !!user?.paymentCode;

  const handlePay = async () => {
    if (!paymentCode.trim() || paymentCode.trim().length < 4) {
      toast({ title: "Error", description: "Please enter a valid payment confirmation code (at least 4 characters)", variant: "destructive" });
      return;
    }
    setProcessing(true);
    try {
      await apiRequest("/api/confirm-payment", { method: "POST", body: JSON.stringify({ paymentCode: paymentCode.trim() }) });
      toast({ title: "Submitted", description: "Your payment code has been submitted for verification. An admin will confirm it shortly." });
      onComplete();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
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

        <div className="p-4 border border-cyan-500/30 bg-cyan-900/10 rounded">
          <p className="font-mono text-xs text-cyan-400 mb-2 flex items-center gap-2"><Timer className="w-4 h-4" /> SUBSCRIPTION INFO:</p>
          <p className="font-mono text-xs text-muted-foreground">
            Once verified, your account will be active for <span className="text-cyan-400 font-bold">7 days</span>. 
            After the week ends, you'll need to renew payment to continue access.
          </p>
        </div>

        <div className="p-4 border border-yellow-500/30 bg-yellow-900/10 rounded">
          <p className="font-mono text-xs text-yellow-400 mb-2">PAYMENT INSTRUCTIONS:</p>
          <ol className="font-mono text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Complete your payment via the method provided by the academy</li>
            <li>Enter the confirmation code / receipt number below</li>
            <li>An admin will verify and activate your account for 7 days</li>
          </ol>
        </div>

        {alreadySubmitted ? (
          <div className="p-4 border border-green-500/30 bg-green-900/10 rounded text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="font-mono text-sm text-green-400">Payment code submitted!</p>
            <p className="font-mono text-xs text-muted-foreground mt-1">Waiting for admin verification...</p>
          </div>
        ) : (
          <div className="space-y-2">
            <Label className="font-mono text-xs uppercase text-primary">Payment Confirmation Code</Label>
            <Input
              data-testid="input-payment-code"
              placeholder="Enter your confirmation code or receipt #"
              value={paymentCode}
              onChange={(e) => setPaymentCode(e.target.value)}
              className="bg-background/50 border-primary/20 font-mono"
            />
          </div>
        )}
      </CardContent>
      {!alreadySubmitted && (
        <CardFooter>
          <Button data-testid="button-confirm-payment" onClick={handlePay} className="w-full bg-primary text-background font-bold" disabled={processing || !paymentCode.trim()}>
            {processing ? "SUBMITTING..." : "SUBMIT PAYMENT CODE"}
          </Button>
        </CardFooter>
      )}
    </Card>
    <div className="flex justify-center pt-4">
      <Button 
        variant="ghost" 
        onClick={logout} 
        className="font-mono text-muted-foreground hover:text-red-400 transition-colors"
        data-testid="button-logout-payment"
      >
        <LogOut className="w-4 h-4 mr-2" />
        LOGOUT
      </Button>
    </div>
    </>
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
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${minutes}m remaining`;
}

function StudentDashboard() {
  const { user, logout, refetchUser } = useAuth();
  const [showChat, setShowChat] = useState(false);
  const [showDm, setShowDm] = useState(false);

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
  const { data: channelsList } = useQuery({
    queryKey: ["channels"],
    queryFn: () => apiRequest("/api/channels"),
  });
  const { data: unreadData } = useQuery({
    queryKey: ["dm-unread"],
    queryFn: () => apiRequest("/api/private-messages-unread"),
    refetchInterval: 5000,
  });

  const unreadCount = unreadData?.unread || 0;
  const activeChannels = (channelsList || []).filter((c: any) => c.active);
  const videoChannels = activeChannels.filter((c: any) => c.type === "video");
  const timeLeft = user?.activeUntil ? formatTimeLeft(user.activeUntil) : null;

  useEffect(() => {
    if (timeLeft === "EXPIRED") {
      refetchUser();
    }
  }, [timeLeft]);

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-white leading-tight">
            STUDENT<span className="text-primary">.DASHBOARD</span>
          </h1>
          <p className="font-mono text-xs sm:text-sm md:text-base text-muted-foreground">
            Welcome back, {user?.name || user?.username || "Cadet"}. Status: <span className="text-primary">ACTIVE</span>
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full lg:w-auto">
          {videoChannels.length > 0 ? (
            <a href={videoChannels[0].url} target="_blank" rel="noopener noreferrer" className="inline-flex w-full sm:w-auto">
              <Button className="bg-secondary text-white hover:bg-secondary/90 w-full sm:w-auto h-10 px-3 text-xs whitespace-nowrap" data-testid="button-join-video">
                <Video className="mr-1.5 w-3.5 h-3.5 shrink-0"/> Join Video
              </Button>
            </a>
          ) : (
            <Button className="bg-secondary/50 text-white/50 w-full sm:w-auto h-10 cursor-not-allowed px-3 text-xs whitespace-nowrap" disabled data-testid="button-join-video">
              <Video className="mr-1.5 w-3.5 h-3.5 shrink-0"/> No Video
            </Button>
          )}
          <Button
            variant="outline"
            className="border-primary/50 text-primary hover:bg-primary/10 w-full sm:w-auto h-10 px-3 text-xs whitespace-nowrap"
            onClick={() => setShowChat(true)}
            data-testid="button-open-chat"
          >
            <MessageSquare className="mr-1.5 w-3.5 h-3.5 shrink-0"/> Group Chat
          </Button>
          <Button
            variant="outline"
            className="border-blue-400/50 text-blue-400 hover:bg-blue-400/10 w-full sm:w-auto h-10 relative px-3 text-xs whitespace-nowrap"
            onClick={() => setShowDm(true)}
            data-testid="button-open-dm"
          >
            <Mail className="mr-1.5 w-3.5 h-3.5 shrink-0"/> Messages
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1">
                {unreadCount}
              </span>
            )}
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            className="border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-950/20 w-full sm:w-auto h-10 px-3 text-xs whitespace-nowrap"
            data-testid="button-logout"
          >
            <LogOut className="mr-1.5 w-3.5 h-3.5 shrink-0" />
            LOGOUT
          </Button>
        </div>
      </div>

      {timeLeft && (
        <Card className="border-cyan-500/20 bg-cyan-500/5">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3 font-mono text-sm">
              <Timer className="w-5 h-5 text-cyan-400" />
              <span className="text-cyan-400">WEEKLY SUBSCRIPTION:</span>
              <span className="text-white font-bold">{timeLeft}</span>
              {user?.activeUntil && (
                <span className="text-muted-foreground text-xs ml-auto hidden sm:block">
                  Expires: {new Date(user.activeUntil).toLocaleString()}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {user && (
        <Card className="border-primary/20 bg-card/50">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-wrap gap-4 text-xs font-mono text-muted-foreground">
              <div><span className="text-primary">NAME:</span> {user.name || "N/A"}</div>
              <div><span className="text-primary">AGE:</span> {user.age || "N/A"}</div>
              <div><span className="text-primary">FOCUS:</span> {user.interest || "N/A"}</div>
              <div><span className="text-primary">ROLE:</span> <span className="text-green-400 uppercase">{user.role}</span></div>
              {user.accountFor === "child" && (
                <>
                  <div><span className="text-yellow-400">ACCOUNT TYPE:</span> <span className="text-yellow-300">CHILD</span></div>
                  {user.parentName && <div><span className="text-yellow-400">PARENT:</span> {user.parentName}</div>}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeChannels.length > 0 && (
        <Card className="border-blue-500/20 bg-card/50">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="font-display text-blue-400 flex items-center gap-2 text-lg sm:text-xl">
              <ExternalLink className="w-5 h-5" /> CHANNELS
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeChannels.map((ch: any) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 border border-blue-500/20 rounded bg-blue-500/5 hover:bg-blue-500/10 transition-colors"
                  data-testid={`channel-link-${ch.id}`}
                >
                  {ch.type === "video" ? <Video className="w-4 h-4 text-blue-400" /> : <Phone className="w-4 h-4 text-green-400" />}
                  <div>
                    <div className="text-sm font-bold text-white">{ch.name}</div>
                    <div className="text-[10px] font-mono text-muted-foreground uppercase">{ch.type} channel</div>
                  </div>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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

      {showChat && <ChatPanel onClose={() => setShowChat(false)} />}
      {showDm && <StudentDmPanel onClose={() => setShowDm(false)} />}
    </div>
  );
}

function StudentDmPanel({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; username: string; message: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: conversations = [] } = useQuery({
    queryKey: ["dm-conversations"],
    queryFn: () => apiRequest("/api/conversations"),
    refetchInterval: 5000,
  });

  const adminConvo = conversations.find((c: any) => true);
  const adminId = adminConvo?.partnerId;

  const { data: messages = [] } = useQuery({
    queryKey: ["dm-messages-admin", adminId],
    queryFn: () => adminId ? apiRequest(`/api/private-messages/${adminId}`) : Promise.resolve([]),
    enabled: !!adminId,
    refetchInterval: 3000,
  });

  const sendMessage = useMutation({
    mutationFn: (data: { message: string; replyToId?: string; replyToUsername?: string }) => {
      if (!adminId) throw new Error("No admin conversation found");
      return apiRequest("/api/private-messages", {
        method: "POST",
        body: JSON.stringify({ receiverId: adminId, ...data }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dm-messages-admin", adminId] });
      queryClient.invalidateQueries({ queryKey: ["dm-unread"] });
      setMessage("");
      setReplyTo(null);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    const replyData = replyTo ? { replyToId: replyTo.id, replyToUsername: replyTo.username } : {};
    sendMessage.mutate({ message: message.trim(), ...replyData });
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

  const handleReply = (msg: any) => {
    setReplyTo({ id: msg.id, username: msg.senderUsername, message: msg.message });
    inputRef.current?.focus();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copied", description: "Message copied to clipboard" });
    });
  };

  const hasMessages = messages.length > 0 || conversations.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg h-full sm:h-[600px] bg-background border border-blue-400/20 sm:rounded-lg flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-blue-400/20 shrink-0">
          <h3 className="font-display text-blue-400 flex items-center gap-2">
            <Mail className="w-5 h-5" /> PRIVATE MESSAGES
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-dm">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!hasMessages && (
            <div className="text-center text-muted-foreground font-mono text-sm py-8">
              No messages yet. An admin will reach out if needed, or you can reply once they message you.
            </div>
          )}
          {messages.map((msg: any) => {
            const isMe = msg.senderId === user?.id;
            const isAdmin = msg.senderRole === "admin";
            return (
              <div key={msg.id} className={`group/msg flex flex-col ${isMe ? "items-end" : "items-start"} relative`} data-testid={`dm-student-msg-${msg.id}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-mono ${isAdmin ? "text-yellow-400" : "text-blue-400"}`}>
                    {isAdmin ? "[ADMIN]" : "[YOU]"} {msg.senderUsername}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <div className="opacity-0 group-hover/msg:opacity-100 flex items-center gap-0.5 transition-opacity">
                    <button onClick={() => handleReply(msg)} className="p-0.5 text-muted-foreground hover:text-primary transition-colors" data-testid={`dm-reply-${msg.id}`} title="Reply">
                      <Reply className="w-3 h-3" />
                    </button>
                    <button onClick={() => handleCopy(msg.message)} className="p-0.5 text-muted-foreground hover:text-primary transition-colors" data-testid={`dm-copy-${msg.id}`} title="Copy">
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                {msg.replyToUsername && (
                  <div className="flex items-center gap-1 mb-1 text-[10px] text-muted-foreground/60">
                    <Reply className="w-2.5 h-2.5 rotate-180" />
                    <span>@{msg.replyToUsername}</span>
                  </div>
                )}
                <div className={`max-w-[80%] px-3 py-2 rounded-lg text-sm font-mono ${
                  isMe ? "bg-blue-500/20 text-white" : "bg-yellow-500/10 border border-yellow-500/20 text-white"
                }`}>
                  {msg.message}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {adminId && (
          <div className="p-4 border-t border-blue-400/20 shrink-0">
            {replyTo && (
              <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-blue-500/5 border border-blue-400/15 rounded-lg text-xs">
                <Reply className="w-3 h-3 text-blue-400/60" />
                <span className="text-muted-foreground">Replying to</span>
                <span className="text-blue-400 font-medium">@{replyTo.username}</span>
                <span className="text-muted-foreground/50 truncate flex-1">{replyTo.message.slice(0, 40)}</span>
                <button onClick={() => setReplyTo(null)} className="text-muted-foreground hover:text-white p-0.5" data-testid="dm-cancel-reply">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                data-testid="input-dm-student-message"
                placeholder="Reply to admin..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-background/50 border-blue-400/20 font-mono text-sm"
                maxLength={1000}
              />
              <Button
                data-testid="button-send-dm-student"
                onClick={handleSend}
                disabled={!message.trim() || sendMessage.isPending}
                className="bg-blue-500 text-white shrink-0"
                size="icon"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatPanel({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const { getUploadParameters, uploadFile } = useUpload();
  const [activeChannel, setActiveChannel] = useState<string>(() => {
    return localStorage.getItem("portal_last_tab") || "general";
  });

  useEffect(() => {
    localStorage.setItem("portal_last_tab", activeChannel);
  }, [activeChannel]);
  const [showMembers, setShowMembers] = useState(true);
  const [showLeftSidebar, setShowLeftSidebar] = useState(true);
  const [replyTo, setReplyTo] = useState<{ id: string; username: string; message: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeTextChannelId = activeChannel !== "general" && activeChannel !== "dm" ? activeChannel : null;

  const { data: messages = [] } = useQuery({
    queryKey: ["chat-messages", activeTextChannelId],
    queryFn: () => apiRequest(`/api/chat${activeTextChannelId ? `?channelId=${activeTextChannelId}` : ""}`),
    refetchInterval: 3000,
    enabled: activeChannel !== "dm",
  });

  const { data: channelsList = [] } = useQuery({
    queryKey: ["channels"],
    queryFn: () => apiRequest("/api/channels"),
  });

  const { data: textChannels = [] } = useQuery({
    queryKey: ["text-channels"],
    queryFn: () => apiRequest("/api/text-channels"),
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ["dm-conversations"],
    queryFn: () => apiRequest("/api/conversations"),
    refetchInterval: 5000,
  });

  const { data: unreadData } = useQuery({
    queryKey: ["dm-unread"],
    queryFn: () => apiRequest("/api/private-messages-unread"),
    refetchInterval: 5000,
  });

  const { data: members = [] } = useQuery({
    queryKey: ["chat-members"],
    queryFn: () => apiRequest("/api/chat-members"),
    refetchInterval: 10000,
  });

  const adminConvo = conversations.find((c: any) => true);
  const adminId = adminConvo?.partnerId;

  const { data: dmMessages = [] } = useQuery({
    queryKey: ["dm-messages-admin", adminId],
    queryFn: () => adminId ? apiRequest(`/api/private-messages/${adminId}`) : Promise.resolve([]),
    enabled: !!adminId && activeChannel === "dm",
    refetchInterval: 3000,
  });

  const unreadCount = unreadData?.unread || 0;
  const activeChannels = (channelsList || []).filter((c: any) => c.active);
  const videoChannels = activeChannels.filter((c: any) => c.type === "video");
  const voiceChannels = activeChannels.filter((c: any) => c.type === "voice");

  const activeChannelName = activeTextChannelId
    ? (textChannels as any[]).find((c: any) => c.id === activeTextChannelId)?.name || "channel"
    : activeChannel === "dm" ? "admin-dm" : "general";

  const sendMessage_mut = useMutation({
    mutationFn: (data: { message: string; imageUrl?: string; replyToId?: string; replyToUsername?: string }) => apiRequest("/api/chat", {
      method: "POST",
      body: JSON.stringify({ ...data, channelId: activeTextChannelId }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", activeTextChannelId] });
      setMessage("");
      setReplyTo(null);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const sendDm = useMutation({
    mutationFn: (data: { message: string; imageUrl?: string; replyToId?: string; replyToUsername?: string }) => {
      if (!adminId) throw new Error("No admin conversation found");
      return apiRequest("/api/private-messages", {
        method: "POST",
        body: JSON.stringify({ ...data, receiverId: adminId }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dm-messages-admin", adminId] });
      queryClient.invalidateQueries({ queryKey: ["dm-unread"] });
      setMessage("");
      setReplyTo(null);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, dmMessages, activeChannel]);

  const handleSend = (imageUrl?: string) => {
    if (!message.trim() && !imageUrl) return;
    const replyData = replyTo ? { replyToId: replyTo.id, replyToUsername: replyTo.username } : {};
    if (activeChannel === "dm") {
      sendDm.mutate({ message: message.trim() || "Sent an image", imageUrl, ...replyData });
    } else {
      sendMessage_mut.mutate({ message: message.trim() || "Sent an image", imageUrl, ...replyData });
    }
  };

  const isDm = activeChannel === "dm";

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
    const username = isDm ? msg.senderUsername : msg.username;
    setReplyTo({ id: msg.id, username, message: msg.message });
    inputRef.current?.focus();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copied", description: "Message copied to clipboard" });
    });
  };

  const currentMessages = isDm ? dmMessages : messages;

  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();

  const getAvatarColor = (name: string) => {
    const colors = ["bg-indigo-500", "bg-green-500", "bg-yellow-500", "bg-red-500", "bg-pink-500", "bg-purple-500", "bg-blue-500", "bg-teal-500"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const shouldShowHeader = (msgs: any[], index: number) => {
    if (index === 0) return true;
    const prev = msgs[index - 1];
    const curr = msgs[index];
    const prevUser = isDm ? prev.senderId : prev.userId;
    const currUser = isDm ? curr.senderId : curr.userId;
    if (prevUser !== currUser) return true;
    const prevTime = new Date(prev.createdAt).getTime();
    const currTime = new Date(curr.createdAt).getTime();
    return currTime - prevTime > 5 * 60 * 1000;
  };

  const roleColors: Record<string, string> = {
    "Instructor": "text-yellow-400",
    "Senior Cadet": "text-purple-400",
    "Mentor": "text-blue-400",
    "Moderator": "text-red-400",
    "VIP": "text-amber-400",
    "Cadet": "text-primary",
  };

  const adminMembers = members.filter((m: any) => m.role === "admin");
  const membersByRole: Record<string, any[]> = {};
  members.filter((m: any) => m.role !== "admin").forEach((m: any) => {
    const role = m.chatRole || "Cadet";
    if (!membersByRole[role]) membersByRole[role] = [];
    membersByRole[role].push(m);
  });
  const roleOrder = ["Instructor", "Senior Cadet", "Mentor", "Moderator", "VIP", "Cadet"];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-0 sm:p-2" data-testid="chat-panel-overlay">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 flex flex-col sm:flex-row w-full h-full sm:max-w-6xl sm:h-[90vh] bg-background border border-primary/20 sm:rounded-lg overflow-hidden shadow-[0_0_60px_rgba(0,255,255,0.08)]">

        <div className={`${showLeftSidebar ? "w-[200px]" : "w-0"} shrink-0 bg-card/60 border-r border-primary/10 flex-col overflow-hidden transition-all duration-200 flex sm:flex`}>
          <div className="h-12 px-3 flex items-center gap-2 border-b border-primary/15 bg-card/80 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <MessageSquare className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-display text-sm font-bold text-white truncate">TCA Chat</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-4">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest px-1 mb-1">Text Channels</p>
              <button
                onClick={() => setActiveChannel("general")}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${activeChannel === "general" ? "bg-primary/15 text-white" : "text-muted-foreground hover:text-white hover:bg-white/5"}`}
                data-testid="channel-general"
              >
                <Hash className="w-3.5 h-3.5 opacity-60" />
                <span className="truncate">general</span>
              </button>
              {(textChannels as any[]).map((ch: any) => (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannel(ch.id)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${activeChannel === ch.id ? "bg-primary/15 text-white" : "text-muted-foreground hover:text-white hover:bg-white/5"}`}
                  data-testid={`text-channel-${ch.id}`}
                >
                  {ch.visibility === "private" ? <Lock className="w-3.5 h-3.5 opacity-60" /> : <Hash className="w-3.5 h-3.5 opacity-60" />}
                  <span className="truncate">{ch.name}</span>
                </button>
              ))}
              {adminId && (
                <button
                  onClick={() => setActiveChannel("dm")}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors relative ${activeChannel === "dm" ? "bg-primary/15 text-white" : "text-muted-foreground hover:text-white hover:bg-white/5"}`}
                  data-testid="channel-dm"
                >
                  <Mail className="w-3.5 h-3.5 opacity-60" />
                  <span className="truncate">admin-dm</span>
                  {unreadCount > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                      {unreadCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {videoChannels.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest px-1 mb-1">Video Channels</p>
                {videoChannels.map((ch: any) => (
                  <a
                    key={ch.id}
                    href={ch.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
                    data-testid={`video-channel-${ch.id}`}
                  >
                    <Video className="w-3.5 h-3.5 opacity-60" />
                    <span className="truncate">{ch.name}</span>
                    <ExternalLink className="w-3 h-3 ml-auto opacity-30" />
                  </a>
                ))}
              </div>
            )}

            {voiceChannels.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest px-1 mb-1">Voice Channels</p>
                {voiceChannels.map((ch: any) => (
                  <a
                    key={ch.id}
                    href={ch.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
                    data-testid={`voice-channel-${ch.id}`}
                  >
                    <Phone className="w-3.5 h-3.5 opacity-60" />
                    <span className="truncate">{ch.name}</span>
                    <ExternalLink className="w-3 h-3 ml-auto opacity-30" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="p-2 border-t border-primary/10 shrink-0">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-black/30">
              <div className={`w-7 h-7 rounded-full ${getAvatarColor(user?.username || "")} flex items-center justify-center text-[10px] font-bold text-white`}>
                {getInitials(user?.username || "U")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">{user?.username}</p>
                <p className="text-[10px] text-primary/60 truncate">Online</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="h-12 px-4 flex items-center gap-3 border-b border-primary/15 bg-card/40 shrink-0">
            <button onClick={onClose} className="text-muted-foreground hover:text-primary transition-colors sm:hidden" data-testid="button-close-chat">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setShowLeftSidebar(!showLeftSidebar)} className="text-muted-foreground hover:text-primary transition-colors" data-testid="button-toggle-left">
              <MessageSquare className="w-4 h-4" />
            </button>

            {activeTextChannelId && (textChannels as any[]).find((c: any) => c.id === activeTextChannelId)?.visibility === "private" ? (
              <Lock className="w-4 h-4 text-yellow-500/60" />
            ) : (
              <span className="text-muted-foreground/60 text-lg">#</span>
            )}
            <span className="text-white font-bold text-sm">{activeChannelName}</span>
            <div className="w-px h-5 bg-white/10 mx-1 hidden sm:block" />
            <span className="text-muted-foreground/40 text-xs truncate hidden sm:block">
              {isDm ? "Private messages with admin" : activeTextChannelId ? ((textChannels as any[]).find((c: any) => c.id === activeTextChannelId)?.visibility === "private" ? "Restricted channel" : "Public channel") : "Academy group chat — all members"}
            </span>

            <div className="ml-auto flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowMembers(!showMembers)}
                className={`p-1.5 rounded transition-colors ${showMembers ? "text-white bg-white/10" : "text-muted-foreground hover:text-white"}`}
                data-testid="button-toggle-members"
              >
                <Users className="w-4 h-4" />
              </button>
              <button onClick={onClose} className="text-muted-foreground hover:text-white p-1.5 rounded transition-colors" data-testid="button-close-chat-x">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 min-h-0">
            <div className="flex-1 flex flex-col min-w-0">
              <div className="flex-1 overflow-y-auto px-4 py-2 min-h-0" data-testid="chat-messages-area">
                {isDm && !adminId && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Mail className="w-10 h-10 mb-3 opacity-40" />
                    <p className="text-sm font-mono">No admin conversation yet.</p>
                    <p className="text-xs mt-1">An admin will reach out when needed.</p>
                  </div>
                )}
                {currentMessages.length === 0 && !isDm && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <MessageSquare className="w-10 h-10 mb-3 opacity-40" />
                    <p className="text-sm font-mono">No messages yet</p>
                    <p className="text-xs mt-1">Be the first to say something!</p>
                  </div>
                )}
                {currentMessages.length > 0 && (
                  <>
                    <div className="mb-4 pt-2 pb-3 border-b border-primary/10">
                      <p className="text-[11px] text-muted-foreground text-center font-mono">
                        — {isDm ? "PRIVATE CHANNEL" : `#${activeChannelName.toUpperCase()}`} —
                      </p>
                    </div>
                    {currentMessages.map((msg: any, index: number) => {
                      const username = isDm ? msg.senderUsername : msg.username;
                      const role = isDm ? msg.senderRole : msg.role;
                      const isAdmin = role === "admin";
                      const showHeader = shouldShowHeader(currentMessages, index);

                      return (
                        <div
                          key={msg.id}
                          className={`group/msg flex gap-3 px-2 py-0.5 hover:bg-white/[0.02] rounded relative ${showHeader ? "mt-3 pt-1" : "mt-0"}`}
                          data-testid={`chat-message-${msg.id}`}
                        >
                          {showHeader ? (
                            <div className={`w-9 h-9 rounded-full ${isAdmin ? "bg-yellow-500/20" : getAvatarColor(username)} flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 text-white`}>
                              {getInitials(username)}
                            </div>
                          ) : (
                            <div className="w-9 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            {showHeader && (
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className={`font-bold text-sm ${isAdmin ? "text-yellow-400" : "text-primary"}`}>
                                  {username}
                                </span>
                                {isAdmin && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/15 text-yellow-400 font-bold uppercase tracking-wider font-mono">ADMIN</span>
                                )}
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {new Date(msg.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })} {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                            )}
                            {msg.replyToUsername && (
                              <div className="flex items-center gap-1.5 mb-1 text-xs text-muted-foreground/70">
                                <Reply className="w-3 h-3 rotate-180" />
                                <span className="text-primary/70 font-medium">@{msg.replyToUsername}</span>
                              </div>
                            )}
                            <p className="text-white/80 text-sm leading-relaxed break-words">{msg.message}</p>
                            {msg.imageUrl && (
                              <div className="mt-2 rounded-lg overflow-hidden border border-primary/10 max-w-sm">
                                <img src={msg.imageUrl} alt="Uploaded" className="w-full h-auto object-cover" />
                              </div>
                            )}
                          </div>
                          <div className="absolute top-0 right-1 opacity-0 group-hover/msg:opacity-100 flex items-center gap-0.5 bg-card/90 border border-primary/15 rounded-md px-0.5 py-0.5 shadow-lg transition-opacity">
                            <button
                              onClick={() => handleReply(msg)}
                              className="p-1 text-muted-foreground hover:text-primary rounded transition-colors"
                              data-testid={`reply-msg-${msg.id}`}
                              title="Reply"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleCopy(msg.message)}
                              className="p-1 text-muted-foreground hover:text-primary rounded transition-colors"
                              data-testid={`copy-msg-${msg.id}`}
                              title="Copy"
                            >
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

              <div className="px-4 pb-3 pt-2 shrink-0">
                {replyTo && (
                  <div className="flex items-center gap-2 mb-1 px-3 py-1.5 bg-primary/5 border border-primary/15 rounded-t-lg text-xs">
                    <Reply className="w-3 h-3 text-primary/60" />
                    <span className="text-muted-foreground">Replying to</span>
                    <span className="text-primary font-medium">@{replyTo.username}</span>
                    <span className="text-muted-foreground/50 truncate flex-1">{replyTo.message.slice(0, 60)}{replyTo.message.length > 60 ? "..." : ""}</span>
                    <button onClick={() => setReplyTo(null)} className="text-muted-foreground hover:text-white p-0.5 transition-colors" data-testid="cancel-reply">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <div className={`flex items-center bg-card/80 border border-primary/20 ${replyTo ? "rounded-b-lg" : "rounded-lg"} px-3`}>
                  <input
                    ref={inputRef}
                    data-testid="input-chat-message"
                    placeholder={isDm ? "Message admin..." : `Message #${activeChannelName}...`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    className="flex-1 bg-transparent border-0 outline-none text-white text-sm py-3 px-2 placeholder:text-muted-foreground/50 font-mono"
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
                    buttonClassName="p-2 text-primary/50 hover:text-primary transition-colors bg-transparent border-0 shadow-none"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </ObjectUploader>
                  <button
                    data-testid="button-send-message"
                    onClick={() => handleSend()}
                    disabled={(!message.trim()) && !sendMessage_mut.isPending && !sendDm.isPending}
                    className="text-primary/50 hover:text-primary p-2 disabled:opacity-20 shrink-0 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {showMembers && (
              <div className="w-[200px] shrink-0 border-l border-primary/10 bg-card/30 overflow-y-auto p-3 block" data-testid="members-sidebar">
                {adminMembers.length > 0 && (
                  <div className="mb-4">
                    <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-2">Admin — {adminMembers.length}</p>
                    {adminMembers.map((m: any) => (
                      <div key={m.id} className="flex items-center gap-2 px-1 py-1.5 rounded hover:bg-white/5 transition-colors" data-testid={`member-${m.id}`}>
                        <div className="w-7 h-7 rounded-full bg-yellow-500/20 flex items-center justify-center text-[10px] font-bold text-yellow-400 relative">
                          {getInitials(m.username)}
                          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-card" />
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
                      <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-2">{role} — {roleMembers.length}</p>
                      {roleMembers.map((m: any) => (
                        <div key={m.id} className="flex items-center gap-2 px-1 py-1.5 rounded hover:bg-white/5 transition-colors" data-testid={`member-${m.id}`}>
                          <div className={`w-7 h-7 rounded-full ${getAvatarColor(m.username)} flex items-center justify-center text-[10px] font-bold text-white relative`}>
                            {getInitials(m.username)}
                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-card" />
                          </div>
                          <span className={`text-sm font-medium truncate ${roleColors[role] || "text-white"}`}>{m.username}</span>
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
    </div>
  );
}
