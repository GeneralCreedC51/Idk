import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Terminal, Cpu } from "lucide-react";

export default function Navbar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 border-b border-primary/20 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/">
          <a className="flex items-center gap-2 group">
            <div className="p-1 bg-primary/10 rounded border border-primary/30 group-hover:bg-primary/20 transition-colors shrink-0">
              <Cpu className="w-5 h-5 md:w-6 md:h-6 text-primary animate-pulse" />
            </div>
            <span className="font-display font-bold text-sm md:text-xl tracking-wider text-white truncate max-w-[200px] md:max-w-none">
              TheCodingAcademy<span className="text-primary">.us</span>
            </span>
          </a>
        </Link>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6 font-mono text-sm text-muted-foreground">
            <Link href="/"><a className="hover:text-primary transition-colors">Home</a></Link>
            <a href="#features" className="hover:text-primary transition-colors">Modules</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Tuition</a>
          </div>
          
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href={user.role === 'admin' ? '/admin' : '/portal'}>
                  <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-mono">
                    <Terminal className="w-4 h-4 mr-2" />
                    DASHBOARD
                  </Button>
                </Link>
                <Button variant="ghost" onClick={logout} className="text-muted-foreground hover:text-white font-mono">
                  LOGOUT
                </Button>
              </>
            ) : (
              <Link href="/auth">
                <Button className="bg-primary text-background hover:bg-primary/90 font-display font-bold tracking-wide">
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
