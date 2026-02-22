import { useState } from "react";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Cpu, Bot, Gamepad2, Wrench, Trophy, Network,
  UserPlus, ShieldCheck, CreditCard, Rocket,
  CheckCircle2, Quote, ChevronDown, ChevronUp,
  Mail, MapPin
} from "lucide-react";

const stats = [
  { value: "50+", label: "STUDENTS TRAINED" },
  { value: "200+", label: "PROJECTS BUILT" },
  { value: "1000+", label: "HOURS OF CONTENT" },
  { value: "95%", label: "COMPLETION RATE" },
];

const steps = [
  { icon: UserPlus, title: "CREATE ACCOUNT", desc: "Register and set up your profile" },
  { icon: ShieldCheck, title: "GET ACCEPTED", desc: "Admin reviews your application" },
  { icon: CreditCard, title: "MAKE PAYMENT", desc: "Secure your weekly spot for $800" },
  { icon: Rocket, title: "START LEARNING", desc: "Access all modules, chat, and channels" },
];

const benefits = [
  "Live instructor-led sessions",
  "Hands-on project-based learning",
  "Small class sizes for personalized attention",
  "Weekly STEM competitions",
  "Career-ready portfolio by graduation",
  "Parent progress reports for child accounts",
];

const pricingFeatures = [
  "Access to all learning modules",
  "Live instructor-led sessions",
  "Weekly STEM competitions",
  "Project-based assignments",
  "Community chat & channels",
  "Parent progress dashboard",
];

const testimonials = [
  {
    quote: "TCA completely changed how I see technology. I built my first game in just two weeks and now I'm learning AI. The instructors make everything click.",
    name: "Marcus J.",
    role: "Student",
  },
  {
    quote: "My daughter went from barely knowing how to use a computer to building her own websites. The progress reports keep me in the loop every step of the way.",
    name: "Sarah T.",
    role: "Parent",
  },
  {
    quote: "The hands-on projects are what set TCA apart. I've built robots, coded apps, and even won a STEM competition. This place is next level.",
    name: "Aiden K.",
    role: "Student",
  },
];

const faqs = [
  {
    q: "What ages do you accept?",
    a: "We accept students ages 10-18. Our curriculum is designed to challenge learners at every level, from complete beginners to advanced coders.",
  },
  {
    q: "What do I need to get started?",
    a: "Just a computer with internet access. We provide all the software, learning materials, and tools you need through our online platform.",
  },
  {
    q: "How does the weekly subscription work?",
    a: "After acceptance, you pay $800/week for unlimited access to all modules, live sessions, competitions, and community features. Cancel anytime.",
  },
  {
    q: "Can I enroll my child?",
    a: "Yes! We support parent/child accounts. Parents can register, enroll their child, and receive weekly progress reports on their learning journey.",
  },
  {
    q: "What programming languages will I learn?",
    a: "Python, JavaScript, Scratch, C++, and more. Our curriculum covers web development, game design, robotics, AI, and cybersecurity fundamentals.",
  },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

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

      {/* Stats Counter Section */}
      <section className="py-20 bg-background border-y border-primary/20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}>
                <div className="text-4xl md:text-6xl font-display font-black text-primary text-glow mb-2">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm font-mono text-muted-foreground tracking-widest">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-display font-bold mb-4 text-white">HOW IT WORKS</h2>
            <p className="text-muted-foreground font-mono">
              Four simple steps to begin your journey into the world of technology.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-px bg-primary/30" />
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="flex flex-col items-center text-center relative" data-testid={`step-${i + 1}`}>
                  <div className="w-24 h-24 rounded-full border-2 border-primary/50 bg-background flex items-center justify-center mb-6 relative z-10">
                    <Icon className="w-10 h-10 text-primary" />
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-background font-display font-bold text-sm flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-muted-foreground font-mono text-sm">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose TCA Section */}
      <section className="py-24 bg-card border-y border-primary/20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center max-w-6xl mx-auto">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-bold leading-tight mb-6">
                WHY CHOOSE <span className="text-primary">TCA</span>
              </h2>
              <p className="text-muted-foreground font-mono text-base leading-relaxed">
                TheCodingAcademy is more than a school — it's a launchpad. Our immersive, 
                project-driven curriculum is built by industry professionals who understand 
                what it takes to succeed in tech. We combine live instruction, hands-on 
                building, and competitive challenges to create an environment where young 
                minds don't just learn — they thrive. Whether your goal is game development, 
                robotics, or full-stack engineering, TCA provides the tools, mentors, and 
                community to get you there.
              </p>
            </div>
            <div className="space-y-4">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-4 p-3 rounded border border-primary/10 bg-background/50" data-testid={`benefit-${benefit.toLowerCase().replace(/\s+/g, "-")}`}>
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  <span className="font-mono text-sm text-foreground">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-display font-bold mb-4 text-white">TUITION</h2>
            <p className="text-muted-foreground font-mono">
              One plan. Full access. No hidden fees.
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <Card className="bg-card/80 border-2 border-primary/50 shadow-[0_0_30px_rgba(0,255,255,0.15)] relative overflow-hidden" data-testid="pricing-card">
              <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
              <CardHeader className="text-center relative z-10 pb-2">
                <p className="font-mono text-xs text-primary tracking-widest mb-2">WEEKLY ACCESS PASS</p>
                <CardTitle className="text-5xl md:text-6xl font-display font-black text-white text-glow">
                  $800
                </CardTitle>
                <p className="font-mono text-muted-foreground text-sm mt-1">/ week</p>
              </CardHeader>
              <CardContent className="relative z-10 pt-6">
                <div className="space-y-3 mb-8">
                  {pricingFeatures.map((feature) => (
                    <div key={feature} className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <span className="font-mono text-sm text-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
                <Link href="/auth">
                  <Button className="w-full h-14 bg-primary text-background hover:bg-primary/90 font-display font-bold text-lg tracking-wide" data-testid="button-enroll-pricing">
                    ENROLL NOW
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-card border-y border-primary/20">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-display font-bold mb-4 text-white">SYSTEM REVIEWS</h2>
            <p className="text-muted-foreground font-mono">
              Hear from students and parents in the TCA network.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((t, i) => (
              <Card key={i} className="bg-background/50 border-primary/10 hover:border-primary/30 transition-colors" data-testid={`testimonial-${i}`}>
                <CardContent className="pt-6">
                  <Quote className="w-8 h-8 text-primary/30 mb-4" />
                  <p className="font-mono text-sm text-muted-foreground leading-relaxed mb-6">
                    "{t.quote}"
                  </p>
                  <div className="border-t border-primary/10 pt-4">
                    <p className="font-display font-bold text-white text-sm">{t.name}</p>
                    <p className="font-mono text-xs text-primary">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="mb-16 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-display font-bold mb-4 text-white">FAQ</h2>
            <p className="text-muted-foreground font-mono">
              Common questions about TheCodingAcademy.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="border border-primary/20 rounded bg-card/50 overflow-hidden"
                data-testid={`faq-item-${i}`}
              >
                <button
                  className="w-full flex items-center justify-between p-5 text-left cursor-pointer"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  data-testid={`faq-toggle-${i}`}
                >
                  <span className="font-display font-bold text-sm md:text-base text-white pr-4">{faq.q}</span>
                  {openFaq === i ? (
                    <ChevronUp className="w-5 h-5 text-primary shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 pt-0">
                    <p className="font-mono text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-primary/20 bg-card">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <h3 className="font-display text-xl md:text-2xl mb-3 break-words">
                TheCodingAcademy<span className="text-primary">.us</span>
              </h3>
              <p className="font-mono text-sm text-muted-foreground leading-relaxed">
                Master the hardware and software of tomorrow. Building the next generation of engineers, one module at a time.
              </p>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm tracking-widest text-white mb-4">QUICK LINKS</h4>
              <ul className="space-y-2 font-mono text-sm">
                <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-home">Home</Link></li>
                <li><a href="#features" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-modules">Modules</a></li>
                <li><a href="#pricing" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-pricing">Pricing</a></li>
                <li><Link href="/auth" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-footer-login">Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm tracking-widest text-white mb-4">CONTACT</h4>
              <ul className="space-y-3 font-mono text-sm text-muted-foreground">
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  info@thecodingacademy.us
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  United States
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-primary/10 py-6">
          <div className="container mx-auto px-6 text-center">
            <p className="font-mono text-muted-foreground text-xs">
              © 2026 TheCodingAcademy.us. System All Rights Reserved.
            </p>
          </div>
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
