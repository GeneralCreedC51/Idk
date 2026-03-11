import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Terminal, Cpu, LogOut } from "lucide-react";

export default function Navbar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 border-b border-primary/20 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-1 bg-primary/10 rounded border border-primary/30 group-hover:bg-primary/20 transition-colors shrink-0">
            <Cpu className="w-5 h-5 md:w-6 md:h-6 text-primary animate-pulse" />
          </div>
          <span className="font-display font-bold text-sm md:text-xl tracking-wider text-white truncate max-w-[200px] md:max-w-none">
            TheCodingAcademy<span className="text-primary">.us</span>
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6 font-mono text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <a href="#features" className="hover:text-primary transition-colors">Modules</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Tuition</a>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <Link href={user.role === 'admin' ? '/admin' : '/portal'} className="hidden sm:block">
                  <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs md:text-sm px-2 md:px-4">
                    <Terminal className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1 md:mr-2" />
                    DASHBOARD
                  </Button>
                </Link>
                <Button variant="outline" onClick={logout} className="border-red-500/50 text-red-400 hover:text-red-300 hover:bg-red-950/20 font-mono text-xs md:text-sm px-2 sm:px-3 md:px-4 h-9 md:h-10 flex items-center gap-1 sm:gap-2">
                  <LogOut className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="hidden sm:inline text-xs md:text-sm">LOGOUT</span>
                </Button>
              </>
            ) : (
              <Link href="/auth">
                <Button className="bg-primary text-background hover:bg-primary/90 font-display font-bold tracking-wide text-xs md:text-base">
                  INIT_LOGIN
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
