import { useRef, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin"; // Added import
import { Button } from "@/components/ui/button";
import { ArrowRight, Cpu, MemoryStick, MonitorPlay, ChevronDown, CircleDot } from "lucide-react";
import { Link } from "wouter";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin); // Register ScrollTo

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  // Remove unused refs if not needed, but keeping for safety if referenced elsewhere implicitly
  const textsRef = useRef<HTMLDivElement>(null);

  // State to toggle visibility of dots (optional, based on design preference)
  // User said "if they scroll as normal is just does what it currently does", so dots can remain visible or fade.
  // Let's keep them visible initially.
  
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const timelineProps = {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=500%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          id: "heroScroll" // Add ID for easier access if needed
        },
      };

      mm.add({
        isDesktop: "(min-width: 800px)",
        isMobile: "(max-width: 799px)",
      }, (context) => {
        const { isMobile } = context.conditions as { isMobile: boolean };
        const tl = gsap.timeline(timelineProps);

        // Initial State
        gsap.set(".hero-text-overlay", { opacity: 0, scale: 0.8 });
        gsap.set(".final-cta", { opacity: 0, y: 50 });
        gsap.set(imageRef.current, { scale: 1, transformOrigin: "50% 50%" });

        // Zoom Scales
        const cpuZoom = isMobile ? 2.2 : 2.5;
        const ramZoom = isMobile ? 2.5 : 2.8;
        const gpuZoom = isMobile ? 2.2 : 2.5;

        // --- TIMELINE ---
        
        // Label: Start
        tl.addLabel("start");

        // 1. CPU
        tl.to(imageRef.current, { scale: 1, duration: 0.5 }) // Spacer/Buffer
          .addLabel("cpu_start")
          .set(imageRef.current, { transformOrigin: "52% 28%" }) 
          .to(imageRef.current, { scale: cpuZoom, duration: 2, ease: "power2.inOut" })
          .to(".text-cpu", { opacity: 1, scale: 1, duration: 0.5 }, "-=1")
          .addLabel("cpu_active") // Fully zoomed in
          .to(".text-cpu", { opacity: 0, scale: 1.2, duration: 0.5 }, "+=0.5")
          .to(imageRef.current, { scale: 1, duration: 1.5, ease: "power2.inOut" }) // Zoom Out
          .addLabel("cpu_end");

        // 2. RAM
        tl.addLabel("ram_start")
          .set(imageRef.current, { transformOrigin: "86% 30%" })
          .to(imageRef.current, { scale: ramZoom, duration: 2, ease: "power2.inOut" })
          .to(".text-ram", { opacity: 1, scale: 1, duration: 0.5 }, "-=1")
          .addLabel("ram_active")
          .to(".text-ram", { opacity: 0, scale: 1.2, duration: 0.5 }, "+=0.5")
          .to(imageRef.current, { scale: 1, duration: 1.5, ease: "power2.inOut" })
          .addLabel("ram_end");

        // 3. GPU
        tl.addLabel("gpu_start")
          .set(imageRef.current, { transformOrigin: "62% 72%" })
          .to(imageRef.current, { scale: gpuZoom, duration: 2, ease: "power2.inOut" })
          .to(".text-gpu", { opacity: 1, scale: 1, duration: 0.5 }, "-=1")
          .addLabel("gpu_active")
          .to(".text-gpu", { opacity: 0, scale: 1.2, duration: 0.5 }, "+=0.5")
          .to(imageRef.current, { scale: 1, duration: 1.5, ease: "power4.out" })
          .addLabel("gpu_end");

        // 4. Final
        tl.to(".final-cta", { opacity: 1, y: 0, duration: 1 }, "-=0.5")
          .addLabel("final");

      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Helper to scroll to label
  // We need to calculate the scroll position relative to the container height and timeline duration
  // But simpler is to use gsap.to(window, { scrollTo: ... }) mapped to the timeline's progress for that label.
  // Actually, standard ScrollTrigger scrubbing maps scroll distance directly to timeline progress.
  // So we can find the scroll position for a label.
  
  const scrollToLabel = (label: string) => {
    const st = ScrollTrigger.getById("heroScroll");
    if (st && st.scroll) { // st.scroll() returns current scroll pos, but we need target
       // GSAP ScrollTrigger doesn't easily expose "scroll position of label" directly without helper functions usually.
       // However, we can calculate it: start + (distance * (labelTime / totalDuration))
       // Or simpler: use the timeline's tweenTo (but that doesn't scroll the page).
       // Best way for scrubbed ScrollTrigger: use the helper.
       
       const tl = st.animation;
       if(!tl) return;
       
       // Calculate progress
       const progress = tl.labels[label] / tl.duration();
       const scrollPos = st.start + (st.end - st.start) * progress;
       
       gsap.to(window, { scrollTo: scrollPos, duration: 1.5, ease: "power2.inOut" });
    }
  };

  const skipHero = () => {
    const st = ScrollTrigger.getById("heroScroll");
    if (st) {
      gsap.to(window, { scrollTo: st.end, duration: 1, ease: "power2.inOut" });
    }
  };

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

      {/* Interactive Dots Layer */}
      {/* Positioning relative to container. Note: if image is object-contain, precise alignment might vary on ultra-wide screens, 
          but usually 'transformOrigin' coordinates align with DOM element coordinates fairly well for central content. */}
      <div className="absolute inset-0 z-20 pointer-events-none">
          {/* CPU Dot */}
          <button 
             onClick={() => scrollToLabel('cpu_active')} 
             className="absolute top-[28%] left-[52%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto group cursor-pointer"
             aria-label="Zoom to CPU"
          >
             <div className="w-4 h-4 bg-primary rounded-full animate-pulse group-hover:scale-150 transition-transform shadow-[0_0_15px_rgba(34,211,238,0.8)]"></div>
             <div className="absolute inset-0 w-4 h-4 border border-primary rounded-full animate-ping opacity-50"></div>
          </button>

          {/* RAM Dot */}
          <button 
             onClick={() => scrollToLabel('ram_active')} 
             className="absolute top-[30%] left-[86%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto group cursor-pointer"
             aria-label="Zoom to RAM"
          >
             <div className="w-4 h-4 bg-secondary rounded-full animate-pulse group-hover:scale-150 transition-transform shadow-[0_0_15px_rgba(244,63,94,0.8)]"></div>
             <div className="absolute inset-0 w-4 h-4 border border-secondary rounded-full animate-ping opacity-50"></div>
          </button>

          {/* GPU Dot */}
          <button 
             onClick={() => scrollToLabel('gpu_active')} 
             className="absolute top-[72%] left-[62%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto group cursor-pointer"
             aria-label="Zoom to GPU"
          >
             <div className="w-4 h-4 bg-accent rounded-full animate-pulse group-hover:scale-150 transition-transform shadow-[0_0_15px_rgba(147,51,234,0.8)]"></div>
             <div className="absolute inset-0 w-4 h-4 border border-accent rounded-full animate-ping opacity-50"></div>
          </button>
      </div>

      {/* Overlay Texts (Controlled by GSAP) */}
      <div ref={textsRef} className="absolute inset-0 z-10 pointer-events-none">
        {/* CPU Text */}
        <div className="hero-text-overlay text-cpu absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-auto">
          <div className="flex flex-col items-center gap-4 p-6 bg-black/80 backdrop-blur-md border border-primary/50 rounded-xl cursor-pointer" onClick={() => scrollToLabel('cpu_end')}>
            <Cpu className="w-16 h-16 text-primary animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white text-glow">
              CORE PROCESSING
            </h2>
            <p className="text-xl md:text-2xl font-mono text-primary">
              Python // JavaScript // Scratch
            </p>
            <p className="text-xs text-muted-foreground mt-2">(Click to Zoom Out)</p>
          </div>
        </div>

        {/* RAM Text */}
        <div className="hero-text-overlay text-ram absolute top-1/3 right-1/4 text-center pointer-events-auto">
          <div className="flex flex-col items-center gap-4 p-6 bg-black/80 backdrop-blur-md border border-secondary/50 rounded-xl cursor-pointer" onClick={() => scrollToLabel('ram_end')}>
            <MemoryStick className="w-16 h-16 text-secondary animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white text-glow-secondary">
              MEMORY & AUTO
            </h2>
            <p className="text-xl md:text-2xl font-mono text-secondary">
              Robotics // Automation
            </p>
             <p className="text-xs text-muted-foreground mt-2">(Click to Zoom Out)</p>
          </div>
        </div>

        {/* GPU Text */}
        <div className="hero-text-overlay text-gpu absolute bottom-1/4 left-1/4 text-center pointer-events-auto">
          <div className="flex flex-col items-center gap-4 p-6 bg-black/80 backdrop-blur-md border border-accent/50 rounded-xl cursor-pointer" onClick={() => scrollToLabel('gpu_end')}>
            <MonitorPlay className="w-16 h-16 text-accent animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white">
              GRAPHICS ENGINE
            </h2>
            <p className="text-xl md:text-2xl font-mono text-accent">
              Game Dev // Digital Media
            </p>
             <p className="text-xs text-muted-foreground mt-2">(Click to Zoom Out)</p>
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

      {/* Skip Button (Down Arrow) */}
      <div className="absolute bottom-8 right-8 z-30">
        <Button variant="outline" size="icon" onClick={skipHero} className="rounded-full bg-black/50 border-white/20 hover:bg-white/10 text-white w-12 h-12" title="Skip Animation">
           <ChevronDown className="w-6 h-6 animate-bounce" />
        </Button>
      </div>

    </div>
  );
}
