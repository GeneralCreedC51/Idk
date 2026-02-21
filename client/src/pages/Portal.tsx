import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lock, CreditCard, CheckCircle, Clock, User, ShieldCheck, Video, MessageSquare, FolderGit2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Portal() {
  const { user, updateStatus } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="container mx-auto px-6 py-24">
        {user.status === "setup" && <SetupStep onComplete={() => updateStatus("pending")} />}
        {user.status === "pending" && <PendingStep />}
        {user.status === "payment" && <PaymentStep onComplete={() => updateStatus("active")} />}
        {user.status === "active" && <StudentDashboard />}
      </div>
    </div>
  );
}

function SetupStep({ onComplete }: { onComplete: () => void }) {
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
            <Input placeholder="John Doe" className="bg-background/50 border-primary/20" />
          </div>
          <div className="space-y-2">
            <Label className="font-mono text-xs uppercase text-primary">Age</Label>
            <Input type="number" placeholder="16" className="bg-background/50 border-primary/20" />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="font-mono text-xs uppercase text-primary">Primary Interest</Label>
          <select className="flex h-10 w-full rounded-md border border-primary/20 bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
            <option>Coding (Python/JS)</option>
            <option>Robotics & Hardware</option>
            <option>Game Development</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label className="font-mono text-xs uppercase text-primary">Why do you want to join?</Label>
          <Input className="bg-background/50 border-primary/20 h-20" />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onComplete} className="w-full bg-primary text-background font-bold">SUBMIT PROFILE</Button>
      </CardFooter>
    </Card>
  );
}

function PendingStep() {
  const { updateStatus } = useAuth(); // Just for demo/debugging
  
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
        <div className="pt-8 opacity-50 hover:opacity-100 transition-opacity">
           <Button variant="ghost" size="sm" className="text-xs text-muted-foreground font-mono" onClick={() => updateStatus('payment')}>
             [DEBUG: SIMULATE ACCEPTANCE]
           </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PaymentStep({ onComplete }: { onComplete: () => void }) {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onComplete();
    }, 2000);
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
          {/* Fake Stripe Elements */}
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
        <Button onClick={handlePay} className="w-full bg-primary text-background font-bold" disabled={processing}>
          {processing ? "PROCESSING TRANSACTION..." : "CONFIRM PAYMENT"}
        </Button>
      </CardFooter>
    </Card>
  );
}

function StudentDashboard() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">STUDENT<span className="text-primary">.DASHBOARD</span></h1>
          <p className="font-mono text-sm md:text-base text-muted-foreground">Welcome back, Cadet. System Status: OPTIMAL.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
           <Button className="bg-secondary text-white hover:bg-secondary/90 w-full sm:w-auto"><Video className="mr-2 w-4 h-4"/> Join Voice Channel</Button>
           <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 w-full sm:w-auto"><MessageSquare className="mr-2 w-4 h-4"/> Group Chat</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Schedule */}
        <Card className="col-span-1 md:col-span-2 border-primary/20 bg-card/50">
          <CardHeader>
             <CardTitle className="font-display text-primary flex items-center gap-2">
               <Clock className="w-5 h-5"/> ACTIVE SCHEDULE
             </CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4 font-mono text-sm">
               {[
                 { time: "09:00", event: "Morning Standup", type: "voice" },
                 { time: "10:00", event: "Python Advanced Structures", type: "code" },
                 { time: "13:00", event: "Robotics Lab: Servo Control", type: "hardware" },
                 { time: "15:00", event: "Team Project: Unity Physics", type: "game" },
               ].map((item, i) => (
                 <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                    <span className="text-primary">{item.time}</span>
                    <span className="flex-1 text-sm">{item.event}</span>
                    <span className="text-[10px] px-2 py-1 rounded bg-white/10 uppercase self-start sm:self-auto">{item.type}</span>
                 </div>
               ))}
             </div>
          </CardContent>
        </Card>

        {/* Assignments */}
        <Card className="border-secondary/20 bg-card/50">
          <CardHeader>
             <CardTitle className="font-display text-secondary flex items-center gap-2">
               <FolderGit2 className="w-5 h-5"/> ASSIGNMENTS
             </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
               <div className="p-3 bg-secondary/10 border border-secondary/30 rounded">
                 <div className="text-sm font-bold text-white mb-1">Build a Discord Bot</div>
                 <div className="text-xs font-mono text-secondary-foreground">Due: Today 23:59</div>
                 <div className="mt-2 w-full bg-black/50 h-1.5 rounded-full overflow-hidden">
                   <div className="bg-secondary h-full w-[80%]"></div>
                 </div>
               </div>
               <div className="p-3 bg-background/50 border border-white/10 rounded opacity-75">
                 <div className="text-sm font-bold text-white mb-1">Solder Circuit Board</div>
                 <div className="text-xs font-mono text-muted-foreground">Due: Tomorrow</div>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Global Notices */}
      <Card className="border-accent/20 bg-card/50">
        <CardHeader>
           <CardTitle className="font-display text-accent flex items-center gap-2">
             <ShieldCheck className="w-5 h-5"/> SYSTEM NOTICES
           </CardTitle>
        </CardHeader>
        <CardContent>
           <div className="font-mono text-sm text-muted-foreground">
             <span className="text-accent">[ADMIN]</span> Server maintenance scheduled for 0200 hours. Please save all code repositories locally.
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
