import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { ArrowRight, Cpu, MemoryStick, MonitorPlay } from "lucide-react";
import { Link } from "wouter";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const textsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Use matchMedia to handle responsive zoom levels
      const mm = gsap.matchMedia();

      // Setup common timeline properties
      const timelineProps = {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=500%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      };

      // Add media queries
      mm.add({
        // Desktop
        isDesktop: "(min-width: 800px)",
        // Mobile
        isMobile: "(max-width: 799px)",
      }, (context) => {
        const { isMobile } = context.conditions as { isMobile: boolean };
        const tl = gsap.timeline(timelineProps);

        // Initial State
        gsap.set(".hero-text-overlay", { opacity: 0, scale: 0.8 });
        gsap.set(".final-cta", { opacity: 0, y: 50 });
        gsap.set(imageRef.current, { scale: 1, transformOrigin: "50% 50%" });

        // Calculate zoom scales based on device
        // Since we are now using object-contain (starting zoomed out), we need higher zoom levels again to see details
        const cpuZoom = isMobile ? 3.0 : 3.2;
        const ramZoom = isMobile ? 3.5 : 3.5;
        const gpuZoom = isMobile ? 3.0 : 3.0;

        // --- SEQUENCE START ---

        // 1. Zoom IN to CPU
        tl.set(imageRef.current, { transformOrigin: "52% 28%" }) 
        .to(imageRef.current, {
          scale: cpuZoom,
          duration: 2,
          ease: "power2.inOut",
        })
        .to(".text-cpu", { opacity: 1, scale: 1, duration: 0.5 }, "-=1")
        .to(".text-cpu", { opacity: 0, scale: 1.2, duration: 0.5 }, "+=0.5")
        
        // 2. Zoom OUT
        .to(imageRef.current, {
          scale: 1,
          duration: 1.5,
          ease: "power2.inOut",
        })
        
        // 3. Zoom IN to RAM
        .set(imageRef.current, { transformOrigin: "86% 30%" })
        .to(imageRef.current, {
          scale: ramZoom,
          duration: 2,
          ease: "power2.inOut",
        })
        .to(".text-ram", { opacity: 1, scale: 1, duration: 0.5 }, "-=1")
        .to(".text-ram", { opacity: 0, scale: 1.2, duration: 0.5 }, "+=0.5")
        
        // 4. Zoom OUT
        .to(imageRef.current, {
          scale: 1,
          duration: 1.5,
          ease: "power2.inOut",
        })

        // 5. Zoom IN to GPU
        .set(imageRef.current, { transformOrigin: "62% 72%" })
        .to(imageRef.current, {
          scale: gpuZoom,
          duration: 2,
          ease: "power2.inOut",
        })
        .to(".text-gpu", { opacity: 1, scale: 1, duration: 0.5 }, "-=1")
        .to(".text-gpu", { opacity: 0, scale: 1.2, duration: 0.5 }, "+=0.5")

        // 6. Final Zoom OUT
        .to(imageRef.current, {
          scale: 1,
          duration: 1.5,
          ease: "power4.out",
        })
        .to(".final-cta", { opacity: 1, y: 0, duration: 1 }, "-=0.5");
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-screen overflow-hidden bg-background">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 flex items-center justify-center bg-black">
        <img
          ref={imageRef}
          src="/images/motherboard-hero.png"
          alt="Motherboard"
          className="max-w-full max-h-full w-auto h-auto object-contain origin-center"
        />
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/40 pointer-events-none" />
      </div>

      {/* Overlay Texts (Controlled by GSAP) */}
      <div ref={textsRef} className="absolute inset-0 z-10 pointer-events-none">
        {/* CPU Text */}
        <div className="hero-text-overlay text-cpu absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="flex flex-col items-center gap-4 p-6 bg-black/60 backdrop-blur-md border border-primary/50 rounded-xl">
            <Cpu className="w-16 h-16 text-primary animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white text-glow">
              CORE PROCESSING
            </h2>
            <p className="text-xl md:text-2xl font-mono text-primary">
              Python // JavaScript // Scratch
            </p>
          </div>
        </div>

        {/* RAM Text */}
        <div className="hero-text-overlay text-ram absolute top-1/3 right-1/4 text-center">
          <div className="flex flex-col items-center gap-4 p-6 bg-black/60 backdrop-blur-md border border-secondary/50 rounded-xl">
            <MemoryStick className="w-16 h-16 text-secondary animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white text-glow-secondary">
              MEMORY & AUTO
            </h2>
            <p className="text-xl md:text-2xl font-mono text-secondary">
              Robotics // Automation
            </p>
          </div>
        </div>

        {/* GPU Text */}
        <div className="hero-text-overlay text-gpu absolute bottom-1/4 left-1/4 text-center">
          <div className="flex flex-col items-center gap-4 p-6 bg-black/60 backdrop-blur-md border border-accent/50 rounded-xl">
            <MonitorPlay className="w-16 h-16 text-accent animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white">
              GRAPHICS ENGINE
            </h2>
            <p className="text-xl md:text-2xl font-mono text-accent">
              Game Dev // Digital Media
            </p>
          </div>
        </div>

        {/* Final CTA */}
        <div className="final-cta absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-auto">
          <div className="text-center space-y-8 max-w-4xl px-4 w-full">
            <h1 className="text-3xl md:text-6xl lg:text-7xl font-display font-black text-white tracking-tighter text-glow break-words leading-tight">
              TheCodingAcademy<span className="text-primary">.us</span>
            </h1>
            <p className="text-lg md:text-2xl font-sans font-light text-muted-foreground max-w-2xl mx-auto px-4">
              Master the hardware and software of tomorrow.
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-8">
              <div className="px-8 py-4 border border-primary/30 bg-primary/5 rounded-lg">
                <span className="block text-sm font-mono text-primary mb-1">WEEKLY TUITION</span>
                <span className="text-4xl font-display font-bold text-white">$800</span>
              </div>
              
              <Link href="/auth">
                <Button size="lg" className="h-20 px-10 text-2xl font-display font-bold bg-primary hover:bg-primary/90 text-background rounded-none skew-x-[-10deg] border-2 border-primary hover:scale-105 transition-transform">
                  <span className="skew-x-[10deg]">ENROLL SYSTEM</span>
                  <ArrowRight className="ml-2 w-6 h-6 skew-x-[10deg]" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-primary/50 font-mono text-sm animate-bounce">
        SCROLL TO INITIALIZE
      </div>
    </div>
  );
}
