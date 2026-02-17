import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Terminal, User, ShieldAlert } from "lucide-react";

export default function AuthPage() {
  const { demoLogin } = useAuth();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]"></div>

      <Card className="w-full max-w-lg border-primary/20 bg-card/80 backdrop-blur shadow-2xl relative z-10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded border border-primary/30 flex items-center justify-center">
            <Terminal className="text-primary w-6 h-6" />
          </div>
          <CardTitle className="text-3xl font-display tracking-widest text-primary">SELECT PORTAL</CardTitle>
          <CardDescription className="font-mono text-muted-foreground">
            Choose your access level for this demonstration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={() => demoLogin("student")} 
            className="w-full h-16 text-lg bg-secondary/10 border border-secondary/50 text-secondary hover:bg-secondary/20 font-mono flex items-center justify-between group"
          >
            <span className="flex items-center gap-3">
              <User className="w-5 h-5" />
              STUDENT PORTAL
            </span>
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs">ENTER &rarr;</span>
          </Button>

          <Button 
            onClick={() => demoLogin("admin")} 
            className="w-full h-16 text-lg bg-primary/10 border border-primary/50 text-primary hover:bg-primary/20 font-mono flex items-center justify-between group"
          >
             <span className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5" />
              ADMIN CONSOLE
            </span>
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs">ENTER &rarr;</span>
          </Button>

          <div className="text-xs text-center text-muted-foreground font-mono mt-6 pt-4 border-t border-white/10">
            * Note: Refreshing the page will reset your session.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
