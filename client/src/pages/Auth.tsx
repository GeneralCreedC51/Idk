import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Terminal, ArrowLeft, LogIn, UserPlus, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type AuthMode = "login" | "register";

function validateUsername(username: string): string | null {
  if (username.length < 3) return "Username must be at least 3 characters";
  if (username.length > 20) return "Username must be at most 20 characters";
  if (!/^[a-zA-Z0-9_]+$/.test(username)) return "Only letters, numbers, and underscores allowed";
  return null;
}

function validatePassword(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters";
  if (password.length > 100) return "Password must be at most 100 characters";
  return null;
}

export default function AuthPage() {
  const { login, register } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleUsernameChange = (val: string) => {
    setUsername(val);
    if (mode === "register" && val.length > 0) {
      setUsernameError(validateUsername(val));
    } else {
      setUsernameError(null);
    }
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (mode === "register" && val.length > 0) {
      setPasswordError(validatePassword(val));
    } else {
      setPasswordError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }

    if (mode === "register") {
      const uErr = validateUsername(username);
      const pErr = validatePassword(password);
      if (uErr) { setUsernameError(uErr); return; }
      if (pErr) { setPasswordError(pErr); return; }
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await login(username, password);
      } else {
        await register(username, password);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]"></div>

      <Card className="w-full max-w-lg border-primary/20 bg-card/80 backdrop-blur shadow-2xl relative z-10" data-testid="auth-card">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center space-y-2 md:space-y-4">
            <div className="mx-auto w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded border border-primary/30 flex items-center justify-center">
              <Terminal className="text-primary w-5 h-5 md:w-6 md:h-6" />
            </div>
            <CardTitle className="text-xl md:text-3xl font-display tracking-widest text-primary">
              {mode === "login" ? "SYSTEM LOGIN" : "CREATE ACCOUNT"}
            </CardTitle>
            <CardDescription className="text-xs md:text-sm font-mono text-muted-foreground">
              {mode === "login" ? "Enter your credentials to access the system" : "Register a new account to get started"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase text-primary">Username</Label>
              <Input
                data-testid="input-username"
                placeholder="Enter username"
                value={username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                className={`bg-background/50 ${usernameError ? 'border-red-500' : 'border-primary/20'}`}
                autoComplete="username"
              />
              {usernameError && (
                <div className="flex items-center gap-1 text-red-400 text-xs font-mono" data-testid="error-username">
                  <AlertCircle className="w-3 h-3" /> {usernameError}
                </div>
              )}
              {mode === "register" && !usernameError && username.length === 0 && (
                <div className="text-xs font-mono text-muted-foreground">3-20 characters, letters, numbers, underscores only</div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="font-mono text-xs uppercase text-primary">Password</Label>
              <Input
                data-testid="input-password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                className={`bg-background/50 ${passwordError ? 'border-red-500' : 'border-primary/20'}`}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              {passwordError && (
                <div className="flex items-center gap-1 text-red-400 text-xs font-mono" data-testid="error-password">
                  <AlertCircle className="w-3 h-3" /> {passwordError}
                </div>
              )}
              {mode === "register" && !passwordError && password.length === 0 && (
                <div className="text-xs font-mono text-muted-foreground">At least 6 characters</div>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 px-4 pb-6">
            <Button
              data-testid="button-submit"
              type="submit"
              disabled={loading}
              className="w-full h-14 text-sm md:text-lg bg-primary text-background hover:bg-primary/90 font-mono"
            >
              {loading ? "PROCESSING..." : mode === "login" ? (
                <><LogIn className="w-4 h-4 mr-2" /> LOGIN</>
              ) : (
                <><UserPlus className="w-4 h-4 mr-2" /> REGISTER</>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs text-muted-foreground"
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setUsername(""); setPassword(""); setUsernameError(null); setPasswordError(null); }}
            >
              {mode === "login" ? "Don't have an account? Register" : "Already have an account? Login"}
            </Button>
            <a href="/" className="text-xs text-muted-foreground hover:text-primary font-mono flex items-center justify-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Back to Home
            </a>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
