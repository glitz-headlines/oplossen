import { useEffect } from 'react';

export function ScrollMorph() {
  useEffect(() => {
    // Enhanced scroll morphing effects
    const sections = document.querySelectorAll('.scroll-snap-section');
    
    // Intersection Observer for morphing effects
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const section = entry.target as HTMLElement;
          const ratio = entry.intersectionRatio;
          
          if (entry.isIntersecting) {
            section.classList.add('visible');
            
            // Apply dynamic transforms based on intersection ratio
            const scale = 0.95 + (ratio * 0.05);
            const translateY = (1 - ratio) * 20;
            const opacity = 0.8 + (ratio * 0.2);
            
            section.style.transform = `scale(${scale}) translateY(${translateY}px)`;
            section.style.opacity = opacity.toString();
          } else {
            section.classList.remove('visible');
          }
        });
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
        rootMargin: '-10% 0px -10% 0px'
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });

    // Enhanced smooth scrolling with momentum
    let isScrolling = false;
    let scrollTimeout: NodeJS.Timeout;

    const handleScroll = () => {
      if (!isScrolling) {
        document.body.style.willChange = 'transform';
        isScrolling = true;
      }

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        document.body.style.willChange = 'auto';
        isScrolling = false;
      }, 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Cleanup
    return () => {
      sections.forEach((section) => observer.unobserve(section));
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  return null;
}
