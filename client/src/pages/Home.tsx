import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, Bot, Gamepad2, Wrench, Trophy, Network } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      {/* Hero Section (Scroll Controlled) */}
      <Hero />

      {/* Features Section */}
      <section id="features" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 -skew-y-3 z-0 origin-top-left scale-110"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="mb-16 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-display font-bold mb-4 text-white">SYSTEM MODULES</h2>
            <p className="text-muted-foreground font-mono">
              Upgrade your hardware and software capabilities. Complete the curriculum to achieve full system mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Wrench className="w-8 h-8 text-primary" />}
              title="PC Building"
              description="Hands-on assembly of high-performance rigs. Troubleshooting & diagnostics certification included."
            />
            <FeatureCard 
              icon={<Cpu className="w-8 h-8 text-secondary" />}
              title="Coding Core"
              description="Master Python, JavaScript, and C++. Build real-world applications and system scripts."
            />
            <FeatureCard 
              icon={<Bot className="w-8 h-8 text-accent" />}
              title="Robotics & AI"
              description="Design and program autonomous units. Introduction to Machine Learning and computer vision."
            />
            <FeatureCard 
              icon={<Gamepad2 className="w-8 h-8 text-primary" />}
              title="Game Development"
              description="Unity & Unreal Engine pipelines. Asset creation, level design, and physics programming."
            />
            <FeatureCard 
              icon={<Trophy className="w-8 h-8 text-secondary" />}
              title="STEM Challenges"
              description="Weekly competitive hacking and engineering sprints. Team-based problem solving."
            />
            <FeatureCard 
              icon={<Network className="w-8 h-8 text-accent" />}
              title="Network Security"
              description="Cybersecurity fundamentals. Penetration testing and system hardening basics."
            />
          </div>
        </div>
      </section>

      {/* Value Prop */}
      <section className="py-24 bg-card border-y border-primary/20">
        <div className="container mx-auto px-6">
          <div className="space-y-8 max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-display font-bold leading-tight">
              WHAT YOU GAIN FROM <span className="text-primary">TCA</span>
            </h2>
            <ul className="space-y-6 font-mono text-lg flex flex-col items-center">
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-primary"></div>
                Full-Stack Development Mastery
              </li>
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-secondary"></div>
                Real-World Engineering Projects
              </li>
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-accent"></div>
                Collaborative Team Workflow
              </li>
              <li className="flex items-center gap-3">
                <div className="w-2 h-2 bg-white"></div>
                Career-Ready Portfolio Building
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-primary/20 bg-background text-center">
        <div className="container mx-auto px-6">
          <h3 className="font-display text-xl md:text-2xl mb-4 break-words">TheCodingAcademy<span className="text-primary">.us</span></h3>
          <p className="font-mono text-muted-foreground text-sm">
            © 2026 TheCodingAcademy.us. System All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="bg-card/50 border-primary/20 hover:border-primary/60 transition-colors group">
      <CardHeader>
        <div className="mb-4 p-3 w-fit rounded bg-background border border-primary/20 group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <CardTitle className="font-display tracking-wide">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground font-mono text-sm leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  )
}
