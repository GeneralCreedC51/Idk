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
        gsap.set(".final-cta", { opacity: 0, y: 50, pointerEvents: "none" }); // Disable clicks initially
        gsap.set(imageRef.current, { scale: 1, transformOrigin: "50% 50%" });

        // ZOOM BUG FIX: Explicitly set start state at progress 0
        tl.set(imageRef.current, { scale: 1, transformOrigin: "50% 50%" }, 0);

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
        tl.to(".final-cta", { opacity: 1, y: 0, duration: 1, pointerEvents: "auto" }, "-=0.5") // Enable clicks when visible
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
  
  const advanceSequence = () => {
    const st = ScrollTrigger.getById("heroScroll");
    if (!st || !st.animation) return;
    
    const tl = st.animation as gsap.core.Timeline;
    const progress = tl.progress();
    
    // Define key points in the timeline (0 to 1)
    // We get these from the labels we defined
    const labels = ["cpu_active", "ram_active", "gpu_active", "final"];
    const labelTimes = labels.map(l => tl.labels[l] / tl.duration());
    
    // Find the next point that is significantly ahead of current progress
    // (Add a small buffer 0.05 to avoid sticking if we are exactly on a point)
    const nextTime = labelTimes.find(t => t > progress + 0.05);

    if (nextTime !== undefined) {
      // Calculate scroll position for this progress
      const targetScroll = st.start + (st.end - st.start) * nextTime;
      gsap.to(window, { scrollTo: targetScroll, duration: 2, ease: "power2.inOut" });
    } else if (progress > 0.9) {
      // If we are at the end, scroll back to start
      gsap.to(window, { scrollTo: st.start, duration: 2, ease: "power2.inOut" });
    }
  };

  const skipHero = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent main click
    const st = ScrollTrigger.getById("heroScroll");
    if (st) {
      gsap.to(window, { scrollTo: st.end, duration: 1.5, ease: "power2.inOut" });
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-screen overflow-hidden bg-background cursor-pointer"
      onClick={advanceSequence}
      title="Click to advance animation"
    >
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
        <div className="hero-text-overlay text-cpu absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-auto">
          <div className="flex flex-col items-center gap-2 md:gap-4 p-4 md:p-6 bg-black/80 backdrop-blur-md border border-primary/50 rounded-xl max-w-[90vw]">
            <Cpu className="w-10 h-10 md:w-16 md:h-16 text-primary animate-pulse" />
            <h2 className="text-2xl md:text-6xl font-display font-bold text-white text-glow">
              CORE PROCESSING
            </h2>
            <p className="text-sm md:text-2xl font-mono text-primary">
              Python // JavaScript // Scratch
            </p>
            <p className="text-[10px] md:text-xs text-muted-foreground mt-1 md:mt-2 animate-bounce">(Click to Continue)</p>
          </div>
        </div>

        {/* RAM Text */}
        <div className="hero-text-overlay text-ram absolute top-1/3 right-1/4 text-center pointer-events-auto">
          <div className="flex flex-col items-center gap-2 md:gap-4 p-4 md:p-6 bg-black/80 backdrop-blur-md border border-secondary/50 rounded-xl max-w-[90vw]">
            <MemoryStick className="w-10 h-10 md:w-16 md:h-16 text-secondary animate-pulse" />
            <h2 className="text-2xl md:text-6xl font-display font-bold text-white text-glow-secondary">
              MEMORY & AUTO
            </h2>
            <p className="text-sm md:text-2xl font-mono text-secondary">
              Robotics // Automation
            </p>
             <p className="text-[10px] md:text-xs text-muted-foreground mt-1 md:mt-2 animate-bounce">(Click to Continue)</p>
          </div>
        </div>

        {/* GPU Text */}
        <div className="hero-text-overlay text-gpu absolute bottom-1/4 left-1/4 text-center pointer-events-auto">
          <div className="flex flex-col items-center gap-2 md:gap-4 p-4 md:p-6 bg-black/80 backdrop-blur-md border border-accent/50 rounded-xl max-w-[90vw]">
            <MonitorPlay className="w-10 h-10 md:w-16 md:h-16 text-accent animate-pulse" />
            <h2 className="text-2xl md:text-6xl font-display font-bold text-white text-center leading-tight">
              GRAPHICS ENGINE
            </h2>
            <p className="text-sm md:text-2xl font-mono text-accent">
              Game Dev // Digital Media
            </p>
             <p className="text-[10px] md:text-xs text-muted-foreground mt-1 md:mt-2 animate-bounce">(Click to Continue)</p>
          </div>
        </div>

        {/* Final CTA */}
        <div className="final-cta absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-auto p-4">
          <div className="text-center space-y-6 md:space-y-8 max-w-4xl w-full mt-10 md:mt-0">
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-display font-black text-white tracking-tighter text-glow break-words leading-tight">
              TheCodingAcademy<span className="text-primary">.us</span>
            </h1>
            <p className="text-base sm:text-lg md:text-2xl font-sans font-light text-muted-foreground max-w-2xl mx-auto">
              Master the hardware and software of tomorrow.
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 mt-6 md:mt-8 w-full">
              <div className="w-full md:w-auto px-6 py-3 md:px-8 md:py-4 border border-primary/30 bg-primary/5 rounded-lg">
                <span className="block text-xs md:text-sm font-mono text-primary mb-1">WEEKLY TUITION</span>
                <span className="text-3xl md:text-4xl font-display font-bold text-white">$800</span>
              </div>
              
              <Link href="/auth">
                <Button size="lg" className="w-full md:w-auto h-16 md:h-20 px-6 md:px-10 text-lg md:text-2xl font-display font-bold bg-primary hover:bg-primary/90 text-background rounded-none skew-x-0 md:skew-x-[-10deg] border-2 border-primary hover:scale-105 transition-transform">
                  <span className="md:skew-x-[10deg]">ENROLL SYSTEM</span>
                  <ArrowRight className="ml-2 w-5 h-5 md:w-6 md:h-6 md:skew-x-[10deg]" />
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
