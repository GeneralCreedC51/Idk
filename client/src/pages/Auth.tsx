import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Loader2, Terminal } from "lucide-react";

export default function AuthPage() {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, verifyOtp } = useAuth();
  const [, setLocation] = useLocation();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await login(email);
    setLoading(false);
    setStep("otp");
  };

  const handleOtpSubmit = async () => {
    setLoading(true);
    const success = await verifyOtp(otp);
    setLoading(false);
    if (!success) {
      alert("Invalid code (Try 123456)");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]"></div>

      <Card className="w-full max-w-md border-primary/20 bg-card/80 backdrop-blur shadow-2xl relative z-10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded border border-primary/30 flex items-center justify-center">
            <Terminal className="text-primary w-6 h-6" />
          </div>
          <CardTitle className="text-3xl font-display tracking-widest text-primary">ACCESS PORTAL</CardTitle>
          <CardDescription className="font-mono text-muted-foreground">
            {step === "email" ? "Enter your ID credentials to proceed" : "Enter the 6-digit verification key"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "email" ? (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-primary uppercase">User Email</label>
                <Input 
                  type="email" 
                  placeholder="user@TheCodingAcademy.us" 
                  className="bg-background/50 border-primary/20 focus:border-primary font-mono"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-primary text-background font-bold hover:bg-primary/90" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                SEND VERIFICATION CODE
              </Button>
              <div className="text-xs text-center text-muted-foreground font-mono mt-4">
                * For Admin Access: use email containing 'admin'
              </div>
            </form>
          ) : (
            <div className="space-y-6 flex flex-col items-center">
              <div className="space-y-2 w-full text-center">
                <label className="text-xs font-mono text-primary uppercase mb-2 block">One-Time Password</label>
                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className="border-primary/20" />
                      <InputOTPSlot index={1} className="border-primary/20" />
                      <InputOTPSlot index={2} className="border-primary/20" />
                      <InputOTPSlot index={3} className="border-primary/20" />
                      <InputOTPSlot index={4} className="border-primary/20" />
                      <InputOTPSlot index={5} className="border-primary/20" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </div>
              
              <Button onClick={handleOtpSubmit} className="w-full bg-primary text-background font-bold hover:bg-primary/90" disabled={loading || otp.length < 6}>
                {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                AUTHENTICATE
              </Button>
              <Button variant="link" className="text-xs text-muted-foreground" onClick={() => setStep("email")}>
                Return to Email Entry
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
