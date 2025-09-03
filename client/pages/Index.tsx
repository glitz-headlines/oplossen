import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";

export default function Index() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Refs for scrollable containers
  const messagesScrollRef = useRef<HTMLDivElement>(null);
  const committeesScrollRef = useRef<HTMLDivElement>(null);
  const committeesDesktopScrollRef = useRef<HTMLDivElement>(null);
  const mainContainerRef = useRef<HTMLDivElement>(null);

  const totalSections = 6;

  useEffect(() => {
    // Detect mobile
    const mobileCheck =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      );
    setIsMobile(mobileCheck);
  }, []);

  // Disable background scrolling when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen]);

  const handleModalOpen = () => setIsModalOpen(true);
  const handleModalClose = () => setIsModalOpen(false);

  // Check if inner scrollable container has reached its end
  const isScrolledToEnd = useCallback(
    (element: HTMLDivElement | null): boolean => {
      if (!element) return true;

      const { scrollTop, scrollHeight, clientHeight } = element;

      // If content doesn't need scrolling, allow navigation immediately
      if (scrollHeight <= clientHeight + 20) return true;

      // Much more lenient tolerance for desktop
      return Math.abs(scrollHeight - clientHeight - scrollTop) <= 20;
    },
    [],
  );

  // Check if inner scrollable container is at the top
  const isScrolledToTop = useCallback(
    (element: HTMLDivElement | null): boolean => {
      if (!element) return true;

      const { scrollHeight, clientHeight } = element;

      // If content doesn't need scrolling, allow navigation immediately
      if (scrollHeight <= clientHeight + 20) return true;

      return element.scrollTop <= 20;
    },
    [],
  );

  // Navigate to a specific section with smooth animation
  const navigateToSection = useCallback(
    (sectionIndex: number) => {
      if (sectionIndex < 0 || sectionIndex >= totalSections || isTransitioning)
        return;

      setIsTransitioning(true);
      setCurrentSection(sectionIndex);

      // Reset transition state after animation
      setTimeout(() => {
        setIsTransitioning(false);
      }, 800);
    },
    [isTransitioning, totalSections],
  );

  // Handle scroll navigation
  const handleScrollNavigation = useCallback(
    (direction: "up" | "down") => {
      if (isTransitioning) return;

      if (direction === "down") {
        // STRICT SCROLL LOCK: Block navigation until scroll conditions are met
        if (currentSection === 2 && isMobile) {
          // Messages from Leadership section - MUST be scrolled to bottom
          const scrollContainer = messagesScrollRef.current;
          if (scrollContainer && !isScrolledToEnd(scrollContainer)) {
            // BLOCKED: Inner container not at bottom
            return;
          }
        } else if (currentSection === 3) {
          // Committees section - ALWAYS ALLOW navigation for now
          // TODO: Fix scroll detection later
        }

        // Move to next section (only if scroll conditions are met)
        if (currentSection < totalSections - 1) {
          navigateToSection(currentSection + 1);
        }
      } else {
        // Direction is 'up'
        if (currentSection === 2 && isMobile) {
          // Messages from Leadership section - MUST be scrolled to top
          const scrollContainer = messagesScrollRef.current;
          if (scrollContainer && !isScrolledToTop(scrollContainer)) {
            // BLOCKED: Inner container not at top
            return;
          }
        } else if (currentSection === 3) {
          // Committees section - ALWAYS ALLOW navigation for now
          // TODO: Fix scroll detection later
        }

        // Move to previous section (only if scroll conditions are met)
        if (currentSection > 0) {
          navigateToSection(currentSection - 1);
        }
      }
    },
    [
      currentSection,
      isMobile,
      isTransitioning,
      navigateToSection,
      isScrolledToEnd,
      isScrolledToTop,
    ],
  );

  // Handle wheel events
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Don't interfere with modal interactions
      if (isModalOpen) return;

      e.preventDefault();

      if (Math.abs(e.deltaY) < 10) return; // Ignore very small scrolls

      const direction = e.deltaY > 0 ? "down" : "up";
      handleScrollNavigation(direction);
    };

    // Handle touch events
    let touchStartY = 0;
    let touchStartTime = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      // Don't interfere with modal interactions
      if (isModalOpen) return;

      const touchEndY = e.changedTouches[0].clientY;
      const touchEndTime = Date.now();
      const deltaY = touchStartY - touchEndY;
      const deltaTime = touchEndTime - touchStartTime;

      // Minimum swipe distance and maximum time
      if (Math.abs(deltaY) > 50 && deltaTime < 500) {
        e.preventDefault();
        const direction = deltaY > 0 ? "down" : "up";
        handleScrollNavigation(direction);
      }
    };

    // Handle keyboard events
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't interfere with modal interactions
      if (isModalOpen) return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        handleScrollNavigation("down");
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        handleScrollNavigation("up");
      }
    };

    const container = mainContainerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      container.addEventListener("touchstart", handleTouchStart, {
        passive: true,
      });
      container.addEventListener("touchend", handleTouchEnd, {
        passive: false,
      });
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        container.removeEventListener("wheel", handleWheel);
        container.removeEventListener("touchstart", handleTouchStart);
        container.removeEventListener("touchend", handleTouchEnd);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [handleScrollNavigation, isModalOpen]);

  // Calculate section transform
  const getSectionTransform = (sectionIndex: number) => {
    const offset = (sectionIndex - currentSection) * 100;
    return `translateY(${offset}vh)`;
  };

  return (
    <div
      ref={mainContainerRef}
      className="h-screen overflow-hidden relative"
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        WebkitScrollbar: { display: "none" },
      }}
    >
      <style jsx>{`
        .mobile-scroll::-webkit-scrollbar {
          display: none;
        }
        .mobile-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .section-transition {
          transition: transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
      `}</style>

      {/* Hero Section */}
      <section
        className="absolute inset-0 h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat px-3 sm:px-4 section-transition"
        style={{
          transform: getSectionTransform(0),
          backgroundImage: `linear-gradient(135deg, rgba(96, 11, 8, 0.95) 0%, rgba(74, 9, 6, 0.9) 30%, rgba(48, 5, 3, 0.85) 70%, rgba(0, 0, 0, 0.7) 100%), url('https://images.pexels.com/photos/16146279/pexels-photo-16146279.jpeg')`,
        }}
      >
        {/* Animated particles background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-2 h-2 bg-theme-lighter/30 rounded-full animate-pulse"></div>
          <div
            className="absolute top-40 right-32 w-1 h-1 bg-primary/30 rounded-full animate-ping"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute bottom-40 left-16 w-3 h-3 bg-theme-lighter/20 rounded-full animate-pulse"
            style={{ animationDelay: "2s" }}
          ></div>
          <div
            className="absolute top-32 right-20 w-1 h-1 bg-primary/40 rounded-full animate-ping"
            style={{ animationDelay: "3s" }}
          ></div>
          <div
            className="absolute bottom-60 right-40 w-2 h-2 bg-theme-lighter/25 rounded-full animate-pulse"
            style={{ animationDelay: "4s" }}
          ></div>
        </div>

        <div className="text-center text-[#EDE8D0] max-w-6xl mx-auto relative z-10">
          <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold mb-3 sm:mb-4 md:mb-6 tracking-tight leading-tight">
            <span className="block">Oplossen</span>
            <span className="block text-[#EDE8D0]">Forum</span>
          </h1>

          <p className="text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl mb-4 sm:mb-6 md:mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed px-2 font-light text-[#EDE8D0]">
            Where future leaders unite to solve global challenges through
            <span className="font-semibold text-[#EDE8D0]">
              {" "}
              diplomatic excellence
            </span>{" "}
            and
            <span className="font-semibold text-[#EDE8D0]">
              {" "}
              innovative solutions
            </span>
          </p>

          <div className="mt-4 sm:mt-6 md:mt-8 flex flex-col items-center">
            <div className="flex items-center justify-center mb-3 sm:mb-4">
              <span className="text-sm sm:text-base opacity-80 mr-3 text-[#EDE8D0]">
                Hosted by
              </span>
            </div>
            <div className="text-sm sm:text-base font-medium opacity-90 mb-4 sm:mb-6 text-[#EDE8D0]">
              Pallavi International School, Gandipet
            </div>
          </div>

          <div className="flex items-center justify-center text-sm sm:text-base opacity-80 text-[#EDE8D0]">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              <span>October 11-12, 2025</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 animate-bounce z-20">
          <div className="flex flex-col items-center text-[#EDE8D0]/80">
            <div className="w-5 h-8 border-2 border-theme-lighter/50 rounded-full flex justify-center bg-black/10 backdrop-blur-sm">
              <div className="w-0.5 h-2 bg-theme-lighter/70 rounded-full mt-1.5 animate-pulse"></div>
            </div>
            <span className="text-xs mt-2 font-medium text-[#EDE8D0]">
              Scroll
            </span>
          </div>
        </div>

        {/* Floating decorative elements */}
        <div
          className="absolute top-1/4 left-8 w-20 h-20 border border-theme-lighter/20 rounded-full animate-spin"
          style={{ animationDuration: "20s" }}
        ></div>
        <div
          className="absolute bottom-1/4 right-8 w-16 h-16 border border-primary/20 rounded-full animate-spin"
          style={{ animationDuration: "15s", animationDirection: "reverse" }}
        ></div>
      </section>

      {/* About Section */}
      <section
        className="absolute inset-0 h-screen flex items-center section-transition"
        style={{
          transform: getSectionTransform(1),
          backgroundColor: "#600b08",
        }}
      >
        <div className="w-full px-4 md:px-8 py-4 sm:py-6 h-full flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center h-full">
            <div className="order-2 lg:order-1 px-1 md:px-0">
              <h2 className="text-4xl sm:text-5xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 sm:mb-8 md:mb-6 lg:mb-8 text-[#EDE8D0]">
                Diplomatic Excellence
              </h2>
              <p className="text-lg sm:text-xl md:text-lg lg:text-xl xl:text-2xl text-[#EDE8D0] mb-8 sm:mb-10 md:mb-8 lg:mb-10 leading-relaxed">
                The Oplossen Forum brings together the brightest minds from
                around the world to engage in meaningful dialogue, negotiate
                complex international issues, and develop innovative solutions
                to global challenges.
              </p>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:gap-6 lg:gap-8">
                <div className="text-center p-4 sm:p-6 md:p-4">
                  <div className="text-3xl sm:text-4xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#EDE8D0] mb-3 sm:mb-4">
                    150+
                  </div>
                  <div className="text-lg sm:text-xl md:text-base lg:text-lg text-[#EDE8D0]">
                    Delegates
                  </div>
                </div>
                <div className="text-center p-4 sm:p-6 md:p-4">
                  <div className="text-3xl sm:text-4xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#EDE8D0] mb-3 sm:mb-4">
                    25+
                  </div>
                  <div className="text-lg sm:text-xl md:text-base lg:text-lg text-[#EDE8D0]">
                    Countries
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 h-40 sm:h-48 md:h-64 lg:h-80 xl:h-96 mx-2 md:mx-0">
              {/* Glassmorphism Ad Space Grid */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 h-full">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center aspect-square shadow-lg">
                  <div className="text-center text-[#EDE8D0]">
                    <div className="text-xs sm:text-sm font-medium mb-1">
                      Ad Space
                    </div>
                    <div className="text-xs">1:1 Ratio</div>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center aspect-square shadow-lg">
                  <div className="text-center text-[#EDE8D0]">
                    <div className="text-xs sm:text-sm font-medium mb-1">
                      Ad Space
                    </div>
                    <div className="text-xs">1:1 Ratio</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Messages from Leadership Section */}
      <section
        className="absolute inset-0 h-screen section-transition"
        style={{
          transform: getSectionTransform(2),
          backgroundColor: "#600b08",
        }}
      >
        {/* Mobile Layout */}
        <div className="block lg:hidden h-full flex flex-col">
          <div className="flex-shrink-0 px-4 py-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-[#EDE8D0] mb-2">
              Messages from Leadership
            </h2>
          </div>

          {/* Mobile Scrollable Container */}
          <div
            ref={messagesScrollRef}
            className="flex-1 overflow-y-auto mobile-scroll px-4 pb-6"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div className="space-y-4">
              {/* Secretary General Card - Mobile */}
              <div className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg ring-2 ring-white/40 flex-shrink-0">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Secretary General"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[#EDE8D0] mb-2">
                      Secretary General
                    </h3>
                    <p className="text-sm text-[#EDE8D0]/90 mb-3 leading-relaxed">
                      Leading diplomatic excellence and fostering global
                      cooperation through innovative dialogue...
                    </p>
                    <Dialog
                      onOpenChange={(open) =>
                        open ? handleModalOpen() : handleModalClose()
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="default"
                          className="bg-primary/80 hover:bg-primary text-[#EDE8D0] px-4 py-2 text-sm rounded-full font-medium"
                        >
                          Read Message
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                        <DialogHeader>
                          <DialogTitle
                            className="text-xl font-bold mb-3"
                            style={{ color: "#000000" }}
                          >
                            Secretary General
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img
                              src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                              alt="Secretary General"
                              className="w-32 h-32 rounded-full object-cover shadow-lg"
                            />
                          </div>
                          <div
                            className="space-y-3 text-sm leading-relaxed"
                            style={{ color: "#000000 !important" }}
                          >
                            <p style={{ color: "#000000 !important" }}>
                              Dear Delegates and Distinguished Guests,
                            </p>
                            <p style={{ color: "#000000 !important" }}>
                              Welcome to the Oplossen Forum, where diplomacy
                              meets innovation...
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>

              {/* Deputy Secretary General Card - Mobile */}
              <div className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg ring-2 ring-white/40 flex-shrink-0">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Deputy Secretary General"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[#EDE8D0] mb-2">
                      Deputy Secretary General
                    </h3>
                    <p className="text-sm text-[#EDE8D0]/90 mb-3 leading-relaxed">
                      Supporting global diplomatic initiatives and ensuring
                      seamless coordination...
                    </p>
                    <Dialog
                      onOpenChange={(open) =>
                        open ? handleModalOpen() : handleModalClose()
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="default"
                          className="bg-primary/80 hover:bg-primary text-[#EDE8D0] px-4 py-2 text-sm rounded-full font-medium"
                        >
                          Read Message
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                        <DialogHeader>
                          <DialogTitle
                            className="text-xl font-bold mb-3"
                            style={{ color: "#000000" }}
                          >
                            Deputy Secretary General
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img
                              src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                              alt="Deputy Secretary General"
                              className="w-32 h-32 rounded-full object-cover shadow-lg"
                            />
                          </div>
                          <div
                            className="space-y-3 text-sm leading-relaxed"
                            style={{ color: "#000000 !important" }}
                          >
                            <p style={{ color: "#000000 !important" }}>
                              Esteemed Delegates and Fellow Leaders,
                            </p>
                            <p style={{ color: "#000000 !important" }}>
                              As we embark on this journey of diplomatic
                              excellence...
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>

              {/* Director of Operations Card - Mobile */}
              <div className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg ring-2 ring-white/40 flex-shrink-0">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Director of Operations"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[#EDE8D0] mb-2">
                      Director of Operations
                    </h3>
                    <p className="text-sm text-[#EDE8D0]/90 mb-3 leading-relaxed">
                      Ensuring seamless conference operations and exceptional
                      delegate experience...
                    </p>
                    <Dialog
                      onOpenChange={(open) =>
                        open ? handleModalOpen() : handleModalClose()
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="default"
                          className="bg-primary/80 hover:bg-primary text-[#EDE8D0] px-4 py-2 text-sm rounded-full font-medium"
                        >
                          Read Message
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                        <DialogHeader>
                          <DialogTitle
                            className="text-xl font-bold mb-3"
                            style={{ color: "#000000" }}
                          >
                            Director of Operations
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img
                              src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                              alt="Director of Operations"
                              className="w-32 h-32 rounded-full object-cover shadow-lg"
                            />
                          </div>
                          <div
                            className="space-y-3 text-sm leading-relaxed"
                            style={{ color: "#000000 !important" }}
                          >
                            <p style={{ color: "#000000 !important" }}>
                              Dear Participants,
                            </p>
                            <p style={{ color: "#000000 !important" }}>
                              As Director of Operations, I ensure every aspect
                              runs smoothly...
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>

              {/* Chief of Staff Card - Mobile */}
              <div className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg ring-2 ring-white/40 flex-shrink-0">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Chief of Staff"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[#EDE8D0] mb-2">
                      Chief of Staff
                    </h3>
                    <p className="text-sm text-[#EDE8D0]/90 mb-3 leading-relaxed">
                      Coordinating strategic initiatives and facilitating
                      high-level communications...
                    </p>
                    <Dialog
                      onOpenChange={(open) =>
                        open ? handleModalOpen() : handleModalClose()
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="default"
                          className="bg-primary/80 hover:bg-primary text-[#EDE8D0] px-4 py-2 text-sm rounded-full font-medium"
                        >
                          Read Message
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                        <DialogHeader>
                          <DialogTitle
                            className="text-xl font-bold mb-3"
                            style={{ color: "#000000" }}
                          >
                            Chief of Staff
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img
                              src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                              alt="Chief of Staff"
                              className="w-32 h-32 rounded-full object-cover shadow-lg"
                            />
                          </div>
                          <div
                            className="space-y-3 text-sm leading-relaxed"
                            style={{ color: "#000000 !important" }}
                          >
                            <p style={{ color: "#000000 !important" }}>
                              Distinguished Delegates,
                            </p>
                            <p style={{ color: "#000000 !important" }}>
                              As Chief of Staff, I coordinate all strategic
                              initiatives...
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>

              {/* Director of Communications Card - Mobile */}
              <div className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg ring-2 ring-white/40 flex-shrink-0">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Director of Communications"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[#EDE8D0] mb-2">
                      Director of Communications
                    </h3>
                    <p className="text-sm text-[#EDE8D0]/90 mb-3 leading-relaxed">
                      Facilitating global dialogue and ensuring effective
                      communication channels...
                    </p>
                    <Dialog
                      onOpenChange={(open) =>
                        open ? handleModalOpen() : handleModalClose()
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="default"
                          className="bg-primary/80 hover:bg-primary text-[#EDE8D0] px-4 py-2 text-sm rounded-full font-medium"
                        >
                          Read Message
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                        <DialogHeader>
                          <DialogTitle
                            className="text-xl font-bold mb-3"
                            style={{ color: "#000000" }}
                          >
                            Director of Communications
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img
                              src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                              alt="Director of Communications"
                              className="w-32 h-32 rounded-full object-cover shadow-lg"
                            />
                          </div>
                          <div
                            className="space-y-3 text-sm leading-relaxed"
                            style={{ color: "#000000 !important" }}
                          >
                            <p style={{ color: "#000000 !important" }}>
                              Fellow Delegates,
                            </p>
                            <p style={{ color: "#000000 !important" }}>
                              As Director of Communications, I facilitate
                              meaningful dialogue...
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>

              {/* Director of Research Card - Mobile */}
              <div className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg ring-2 ring-white/40 flex-shrink-0">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Director of Research"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[#EDE8D0] mb-2">
                      Director of Research
                    </h3>
                    <p className="text-sm text-[#EDE8D0]/90 mb-3 leading-relaxed">
                      Providing comprehensive research support and analytical
                      insights...
                    </p>
                    <Dialog
                      onOpenChange={(open) =>
                        open ? handleModalOpen() : handleModalClose()
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="default"
                          className="bg-primary/80 hover:bg-primary text-[#EDE8D0] px-4 py-2 text-sm rounded-full font-medium"
                        >
                          Read Message
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                        <DialogHeader>
                          <DialogTitle
                            className="text-xl font-bold mb-3"
                            style={{ color: "#000000" }}
                          >
                            Director of Research
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img
                              src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                              alt="Director of Research"
                              className="w-32 h-32 rounded-full object-cover shadow-lg"
                            />
                          </div>
                          <div
                            className="space-y-3 text-sm leading-relaxed"
                            style={{ color: "#000000 !important" }}
                          >
                            <p style={{ color: "#000000 !important" }}>
                              Respected Delegates,
                            </p>
                            <p style={{ color: "#000000 !important" }}>
                              As Director of Research, I provide comprehensive
                              support...
                            </p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Layout - Same content as mobile */}
        <div className="hidden lg:flex flex-col items-center justify-center px-4 sm:px-6 md:px-8 lg:px-12 h-full">
          <div className="w-full max-w-7xl mx-auto">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-center text-[#EDE8D0] mb-6 sm:mb-8 md:mb-12 lg:mb-16">
              Messages from Leadership
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8 lg:gap-6 xl:gap-8">
              {/* Secretary General Card - Desktop */}
              <div className="bg-white/15 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 p-4 sm:p-6 md:p-6 lg:p-4 xl:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden mb-4 shadow-lg ring-4 ring-white/30">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Secretary General"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg lg:text-sm xl:text-base font-bold text-[#EDE8D0] mb-3">
                    Secretary General
                  </h3>
                  <p className="text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm text-[#EDE8D0]/90 mb-4 leading-relaxed">
                    Leading diplomatic excellence and fostering global
                    cooperation through innovative dialogue...
                  </p>
                  <Dialog
                    onOpenChange={(open) =>
                      open ? handleModalOpen() : handleModalClose()
                    }
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        className="bg-primary hover:bg-primary/90 text-[#EDE8D0] px-4 py-2 text-xs rounded-full font-semibold"
                      >
                        Read Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                      <DialogHeader>
                        <DialogTitle
                          className="text-xl font-bold mb-3"
                          style={{ color: "#000000" }}
                        >
                          Secretary General
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <img
                            src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                            alt="Secretary General"
                            className="w-32 h-32 rounded-full object-cover shadow-lg"
                          />
                        </div>
                        <div
                          className="space-y-3 text-sm leading-relaxed"
                          style={{ color: "#000000 !important" }}
                        >
                          <p style={{ color: "#000000 !important" }}>
                            Dear Delegates and Distinguished Guests,
                          </p>
                          <p style={{ color: "#000000 !important" }}>
                            Welcome to the Oplossen Forum, where diplomacy meets
                            innovation...
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Deputy Secretary General Card - Desktop */}
              <div className="bg-white/15 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 p-4 sm:p-6 md:p-6 lg:p-4 xl:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden mb-4 shadow-lg ring-4 ring-white/30">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Deputy Secretary General"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg lg:text-sm xl:text-base font-bold text-[#EDE8D0] mb-3">
                    Deputy Secretary General
                  </h3>
                  <p className="text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm text-[#EDE8D0]/90 mb-4 leading-relaxed">
                    Supporting global diplomatic initiatives and ensuring
                    seamless coordination...
                  </p>
                  <Dialog
                    onOpenChange={(open) =>
                      open ? handleModalOpen() : handleModalClose()
                    }
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        className="bg-primary hover:bg-primary/90 text-[#EDE8D0] px-4 py-2 text-xs rounded-full font-semibold"
                      >
                        Read Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                      <DialogHeader>
                        <DialogTitle
                          className="text-xl font-bold mb-3"
                          style={{ color: "#000000" }}
                        >
                          Deputy Secretary General
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <img
                            src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                            alt="Deputy Secretary General"
                            className="w-32 h-32 rounded-full object-cover shadow-lg"
                          />
                        </div>
                        <div
                          className="space-y-3 text-sm leading-relaxed"
                          style={{ color: "#000000 !important" }}
                        >
                          <p style={{ color: "#000000 !important" }}>
                            Esteemed Delegates and Fellow Leaders,
                          </p>
                          <p style={{ color: "#000000 !important" }}>
                            As we embark on this journey of diplomatic
                            excellence...
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Director of Operations Card - Desktop */}
              <div className="bg-white/15 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 p-4 sm:p-6 md:p-6 lg:p-4 xl:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden mb-4 shadow-lg ring-4 ring-white/30">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Director of Operations"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg lg:text-sm xl:text-base font-bold text-[#EDE8D0] mb-3">
                    Director of Operations
                  </h3>
                  <p className="text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm text-[#EDE8D0]/90 mb-4 leading-relaxed">
                    Ensuring seamless conference operations and exceptional
                    delegate experience...
                  </p>
                  <Dialog
                    onOpenChange={(open) =>
                      open ? handleModalOpen() : handleModalClose()
                    }
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        className="bg-primary hover:bg-primary/90 text-[#EDE8D0] px-4 py-2 text-xs rounded-full font-semibold"
                      >
                        Read Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                      <DialogHeader>
                        <DialogTitle
                          className="text-xl font-bold mb-3"
                          style={{ color: "#000000" }}
                        >
                          Director of Operations
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <img
                            src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                            alt="Director of Operations"
                            className="w-32 h-32 rounded-full object-cover shadow-lg"
                          />
                        </div>
                        <div
                          className="space-y-3 text-sm leading-relaxed"
                          style={{ color: "#000000 !important" }}
                        >
                          <p style={{ color: "#000000 !important" }}>
                            Dear Participants,
                          </p>
                          <p style={{ color: "#000000 !important" }}>
                            As Director of Operations, I ensure every aspect
                            runs smoothly...
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Chief of Staff Card - Desktop */}
              <div className="bg-white/15 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 p-4 sm:p-6 md:p-6 lg:p-4 xl:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden mb-4 shadow-lg ring-4 ring-white/30">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Chief of Staff"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg lg:text-sm xl:text-base font-bold text-[#EDE8D0] mb-3">
                    Chief of Staff
                  </h3>
                  <p className="text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm text-[#EDE8D0]/90 mb-4 leading-relaxed">
                    Coordinating strategic initiatives and facilitating
                    high-level communications...
                  </p>
                  <Dialog
                    onOpenChange={(open) =>
                      open ? handleModalOpen() : handleModalClose()
                    }
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        className="bg-primary hover:bg-primary/90 text-[#EDE8D0] px-4 py-2 text-xs rounded-full font-semibold"
                      >
                        Read Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                      <DialogHeader>
                        <DialogTitle
                          className="text-xl font-bold mb-3"
                          style={{ color: "#000000" }}
                        >
                          Chief of Staff
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <img
                            src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                            alt="Chief of Staff"
                            className="w-32 h-32 rounded-full object-cover shadow-lg"
                          />
                        </div>
                        <div
                          className="space-y-3 text-sm leading-relaxed"
                          style={{ color: "#000000 !important" }}
                        >
                          <p style={{ color: "#000000 !important" }}>
                            Distinguished Delegates,
                          </p>
                          <p style={{ color: "#000000 !important" }}>
                            As Chief of Staff, I coordinate all strategic
                            initiatives...
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Director of Communications Card - Desktop */}
              <div className="bg-white/15 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 p-4 sm:p-6 md:p-6 lg:p-4 xl:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden mb-4 shadow-lg ring-4 ring-white/30">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Director of Communications"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg lg:text-sm xl:text-base font-bold text-[#EDE8D0] mb-3">
                    Director of Communications
                  </h3>
                  <p className="text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm text-[#EDE8D0]/90 mb-4 leading-relaxed">
                    Facilitating global dialogue and ensuring effective
                    communication channels...
                  </p>
                  <Dialog
                    onOpenChange={(open) =>
                      open ? handleModalOpen() : handleModalClose()
                    }
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        className="bg-primary hover:bg-primary/90 text-[#EDE8D0] px-4 py-2 text-xs rounded-full font-semibold"
                      >
                        Read Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                      <DialogHeader>
                        <DialogTitle
                          className="text-xl font-bold mb-3"
                          style={{ color: "#000000" }}
                        >
                          Director of Communications
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <img
                            src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                            alt="Director of Communications"
                            className="w-32 h-32 rounded-full object-cover shadow-lg"
                          />
                        </div>
                        <div
                          className="space-y-3 text-sm leading-relaxed"
                          style={{ color: "#000000 !important" }}
                        >
                          <p style={{ color: "#000000 !important" }}>
                            Fellow Delegates,
                          </p>
                          <p style={{ color: "#000000 !important" }}>
                            As Director of Communications, I facilitate
                            meaningful dialogue...
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Director of Research Card - Desktop */}
              <div className="bg-white/15 backdrop-blur-lg border border-white/20 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 p-4 sm:p-6 md:p-6 lg:p-4 xl:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden mb-4 shadow-lg ring-4 ring-white/30">
                    <img
                      src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                      alt="Director of Research"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg lg:text-sm xl:text-base font-bold text-[#EDE8D0] mb-3">
                    Director of Research
                  </h3>
                  <p className="text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm text-[#EDE8D0]/90 mb-4 leading-relaxed">
                    Providing comprehensive research support and analytical
                    insights...
                  </p>
                  <Dialog
                    onOpenChange={(open) =>
                      open ? handleModalOpen() : handleModalClose()
                    }
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        className="bg-primary hover:bg-primary/90 text-[#EDE8D0] px-4 py-2 text-xs rounded-full font-semibold"
                      >
                        Read Message
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-lg border border-white/20 mx-4">
                      <DialogHeader>
                        <DialogTitle
                          className="text-xl font-bold mb-3"
                          style={{ color: "#000000" }}
                        >
                          Director of Research
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="flex justify-center">
                          <img
                            src="https://media.istockphoto.com/id/1327592506/vector/default-avatar-photo-placeholder-icon-grey-profile-picture-business-man.jpg?s=612x612&w=0&k=20&c=BpR0FVaEa5F24GIw7K8nMWiiGmbb8qmhfkpXcp1dhQg="
                            alt="Director of Research"
                            className="w-32 h-32 rounded-full object-cover shadow-lg"
                          />
                        </div>
                        <div
                          className="space-y-3 text-sm leading-relaxed"
                          style={{ color: "#000000 !important" }}
                        >
                          <p style={{ color: "#000000 !important" }}>
                            Respected Delegates,
                          </p>
                          <p style={{ color: "#000000 !important" }}>
                            As Director of Research, I provide comprehensive
                            support...
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Committees Section */}
      <section
        className="absolute inset-0 h-screen section-transition"
        style={{
          transform: getSectionTransform(3),
          backgroundColor: "#600b08",
        }}
      >
        {/* Mobile Layout */}
        <div className="block lg:hidden h-full flex flex-col">
          <div className="flex-shrink-0 px-4 py-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-[#EDE8D0] mb-2">
              Committees
            </h2>
          </div>

          {/* Mobile Scrollable Container */}
          <div
            ref={committeesScrollRef}
            className="flex-1 overflow-y-auto mobile-scroll px-4 pb-6"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div className="grid grid-cols-1 gap-4 pb-4">
              {/* Committee cards */}
              {[
                {
                  name: "UNSC",
                  desc: "United Nations Security Council",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Emblem_of_the_United_Nations.svg/1200px-Emblem_of_the_United_Nations.svg.png",
                },
                {
                  name: "UNHRC",
                  desc: "United Nations Human Resources Council",
                  logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/ea/United_Nations_Human_Rights_Council_Logo.svg/1200px-United_Nations_Human_Rights_Council_Logo.svg.png",
                },
                {
                  name: "Lok Sabha",
                  desc: "Coordinating economic and social work",
                  logo: "https://www.nmmun.org/councils/lok-sabha.png",
                },
                {
                  name: "US SENATE",
                  desc: "Promoting and protecting human rights",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Seal_of_the_United_States_Senate.svg/1200px-Seal_of_the_United_States_Senate.svg.png",
                },
                {
                  name: "DISEC",
                  desc: "Overseeing trust territories",
                  logo: "https://iws.muniversiti.org/storage/14/62f0d9d8a3f81_DISEC.png",
                },
                {
                  name: "FIFA",
                  desc: "The principal judicial organ",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "IP",
                  desc: "Global health leadership and coordination",
                  logo: "https://dpshmun.vercel.app/committees_logos/ip.png",
                },
                {
                  name: "Junior Committee",
                  desc: "Education, science and cultural cooperation",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/UNESCO_logo_English.svg/200px-UNESCO_logo_English.svg.png",
                },
                {
                  name: "UNICEF",
                  desc: "Children's rights and emergency relief",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/UNICEF_Logo.svg/200px-UNICEF_Logo.svg.png",
                },
              ].map((committee, index) => (
                <div
                  key={index}
                  className="bg-white/20 backdrop-blur-lg border border-white/30 rounded-2xl shadow-xl p-5 mx-2"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center flex-shrink-0 p-2">
                      <img
                        src={committee.logo}
                        alt={`${committee.name} Logo`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-[#EDE8D0] mb-1">
                        {committee.name}
                      </h3>
                      <p className="text-sm text-[#EDE8D0]/80 leading-relaxed">
                        "{committee.desc}"
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Layout - Original Grid */}
        <div className="hidden lg:flex flex-col h-full">
          <div className="w-full px-3 sm:px-4 md:px-8 py-2 xs:py-3 sm:py-4 pb-2 xs:pb-3 sm:pb-4 flex-shrink-0 text-center text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#EDE8D0]">
            Committees
          </div>
          <div
            ref={committeesDesktopScrollRef}
            className="flex-1 px-2 sm:px-4 md:px-6 lg:px-12 xl:px-16 pb-3 xs:pb-4 sm:pb-6 min-h-0 overflow-y-auto mobile-scroll scroll-smooth flex flex-col justify-center items-center"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 xl:gap-10 pb-4">
              {/* Desktop committee cards */}
              {[
                {
                  name: "Security Council",
                  desc: "Maintaining international peace and security",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "General Assembly",
                  desc: "A voice for all nations",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "ECOSOC",
                  desc: "Coordinating economic and social work",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "Human Rights Council",
                  desc: "Promoting and protecting human rights",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "Trusteeship Council",
                  desc: "Overseeing trust territories",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "ICJ",
                  desc: "The principal judicial organ",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/UN_emblem_blue.svg/200px-UN_emblem_blue.svg.png",
                },
                {
                  name: "WHO",
                  desc: "Global health leadership and coordination",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/WHO_logo.svg/200px-WHO_logo.svg.png",
                },
                {
                  name: "UNESCO",
                  desc: "Education, science and cultural cooperation",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/UNESCO_logo_English.svg/200px-UNESCO_logo_English.svg.png",
                },
                {
                  name: "UNICEF",
                  desc: "Children's rights and emergency relief",
                  logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/UNICEF_Logo.svg/200px-UNICEF_Logo.svg.png",
                },
              ].map((committee, index) => (
                <div
                  key={index}
                  className="text-center p-3 sm:p-4 md:p-5 lg:p-4 xl:p-5 bg-white/15 backdrop-blur-lg border border-white/20 rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex flex-col justify-center min-h-[200px]"
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-4 p-1 sm:p-2">
                    <img
                      src={committee.logo}
                      alt={`${committee.name} Logo`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h3 className="text-base sm:text-lg lg:text-xl font-semibold mb-2 text-[#EDE8D0]">
                    {committee.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#EDE8D0]/80 leading-relaxed">
                    "{committee.desc}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Venue Section */}
      <section
        className="absolute inset-0 h-screen flex items-center section-transition"
        style={{
          transform: getSectionTransform(4),
          backgroundColor: "#600b08",
        }}
      >
        <div className="w-full px-4 md:px-8 py-4 sm:py-6 h-full flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center w-full h-full">
            <div className="order-1 lg:order-1 px-1 md:px-0">
              <div className="text-3xl sm:text-4xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#EDE8D0] text-center sm:text-left mb-6 sm:mb-8 md:mb-6 lg:mb-8">
                Venue
              </div>

              <h3 className="text-2xl sm:text-3xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-[#EDE8D0] mb-6 sm:mb-8 md:mb-4 text-center sm:text-left">
                Pallavi International School
              </h3>
              <p className="text-lg sm:text-xl md:text-lg lg:text-xl xl:text-2xl text-[#EDE8D0] mb-8 sm:mb-10 md:mb-6 leading-relaxed text-center sm:text-left">
                Located in the serene environment of Gandipet, Hyderabad,
                Pallavi International School provides the perfect setting for
                diplomatic excellence and international collaboration. With
                state-of-the-art facilities and a commitment to global
                education, it serves as an ideal venue for the Oplossen Forum.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-4 text-lg sm:text-xl md:text-base lg:text-lg text-[#EDE8D0] justify-center sm:justify-start">
                <div className="flex items-center justify-center sm:justify-start">
                  <MapPin className="h-6 w-6 sm:h-7 sm:w-7 md:h-5 md:w-5 mr-3 sm:mr-4 text-[#EDE8D0] flex-shrink-0" />
                  <span>Gandipet, Hyderabad</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start">
                  <Calendar className="h-6 w-6 sm:h-7 sm:w-7 md:h-5 md:w-5 mr-3 sm:mr-4 text-[#EDE8D0] flex-shrink-0" />
                  <span>October 11-12, 2025</span>
                </div>
              </div>
            </div>

            <div className="order-2 lg:order-2 h-40 sm:h-48 md:h-64 lg:h-80 mx-2 md:mx-0">
              {/* Glassmorphism Ad Space Grid */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 h-full">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center aspect-square shadow-lg">
                  <div className="text-center text-[#EDE8D0]">
                    <div className="text-xs sm:text-sm font-medium mb-1">
                      Ad Space
                    </div>
                    <div className="text-xs">1:1 Ratio</div>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg flex items-center justify-center aspect-square shadow-lg">
                  <div className="text-center text-[#EDE8D0]">
                    <div className="text-xs sm:text-sm font-medium mb-1">
                      Ad Space
                    </div>
                    <div className="text-xs">1:1 Ratio</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section
        className="absolute inset-0 h-screen flex flex-col text-[#EDE8D0] section-transition"
        style={{
          transform: getSectionTransform(5),
          backgroundColor: "#600b08",
        }}
      >
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full text-center relative z-10">
            <Calendar className="h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 mx-auto mb-6 sm:mb-8 opacity-80" />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 text-[#EDE8D0]">
              Ready to Shape the Future?
            </h2>
            <p className="text-base sm:text-lg lg:text-xl mb-8 sm:mb-12 max-w-2xl mx-auto opacity-90 leading-relaxed text-[#EDE8D0]">
              Join the Oplossen Forum and become part of a community dedicated
              to finding solutions to the world's most pressing challenges.
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="bg-theme-light text-primary hover:bg-theme-lighter px-8 sm:px-12 py-4 sm:py-6 text-base sm:text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Register Now
              <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </div>
        </div>

        {/* Integrated Footer */}
        <footer className="relative z-10 py-6 border-t border-theme-lighter/30">
          <div className="w-full text-center">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
              <div className="text-xs sm:text-sm text-[#EDE8D0]/80">
                © 2025 Oplossen Forum. All rights reserved.
              </div>
              <div className="hidden sm:block w-px h-4 bg-theme-lighter/50"></div>
              <div className="text-xs sm:text-sm text-[#EDE8D0]/80">
                Hosted by Pallavi International School, Gandipet
              </div>
            </div>
          </div>
        </footer>
      </section>

      {/* Section Navigation Indicators */}
      <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-50 hidden lg:block">
        <div className="flex flex-col space-y-2">
          {Array.from({ length: totalSections }, (_, i) => (
            <button
              key={i}
              onClick={() => navigateToSection(i)}
              className={`w-3 h-3 rounded-full border-2 transition-all duration-300 ${
                i === currentSection
                  ? "bg-[#EDE8D0] border-[#EDE8D0]"
                  : "bg-transparent border-[#EDE8D0]/50 hover:border-[#EDE8D0]"
              }`}
              aria-label={`Go to section ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
