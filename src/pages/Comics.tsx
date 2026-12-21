import { useState, useEffect, useRef, useCallback } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ScrollScale } from "@/components/ScrollAnimations";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useIsMobile } from "@/hooks/use-mobile";
import { useWidescreenAspectRatio } from "@/hooks/useWidescreenAspectRatio";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";
import { COMICS_TITLE_PAUSE_MS, shouldAutoAdvanceComicsTitle } from "@/lib/comics-title-timing";
import { getComicsLayout, type ComicsLayout } from "@/lib/comics-layout";

// CRITICAL: First panel assets (Section 0) - bundled for every host
import comicsScriptsTitleVideo from "@/assets/comicsscriptstitle.mp4";
import comicsScriptsTitleVideoWebm from "@/assets/comicsscriptstitle.webm";
import comicsScriptsTitleFirstFrame from "@/assets/comicsscriptstitle-first.webp";
import comicsScriptsTitleFinalFrame from "@/assets/comicsscriptstitle-final.webp";
import comicsStoryboardStrip from "@/assets/comics-storyboard-strip.webp";
import comicsCoolStuffCue from "@/assets/comics-cool-stuff-cue.webp";
import comicsCoolStuffTextWide from "@/assets/comics-cool-stuff-text-wide.webp";
import comicsCoolStuffArrowWide from "@/assets/comics-cool-stuff-arrow-wide.webp";

// SECONDARY: Vignette assets (Section 1) - preload after first paint
import vignetteManyFaces from "@/assets/god-of-lies-characters.webp";
import vignetteApartments from "@/assets/god-of-lies-vignette-boardgame.webp";
import vignetteBoardgame from "@/assets/god-of-lies-sweeping.webp";

// SECONDARY: Cream section assets (Section 2) - preload after vignettes
import godOfLiesStreetScene from "@/assets/god-of-lies-cream-blurb.webp";
import shrineTreeLeft from "@/assets/comics-tree-original-left.webp";
import shrineTreeRight from "@/assets/comics-tree-original-right.webp";
import godOfLiesCover from "@/assets/god-of-lies-cover.webp";
import godOfLiesUploadedCover from "@/assets/god-of-lies-uploaded-cover.webp";
import comicsSeoulSkyline from "@/assets/comics-seoul-hill-tall.webp";
import godOfLiesPopupCharacters from "@/assets/god-of-lies-characters-replacement.webp";
import godOfLiesPopupDog from "@/assets/god-of-lies-popup-dog.webp";
import { ComicsLowerSlideshow } from "@/components/ComicsLowerSlideshow";
import { ComicsPhoneStack } from "@/components/ComicsPhoneStack";
import { PagePeel } from "@/components/PagePeel";
import ToNoOneFlickbook from "@/components/ToNoOneFlickbook";
import ToNoOneTitle, { TO_NO_ONE_WRITTEN_MS, TO_NO_ONE_TITLE_ART } from "@/components/ToNoOneTitle";

const TO_NO_ONE_ATLAS = "/to-no-one-atlas-watercolour.webp";
import comicsKeepGoingArrow from "@/assets/comics-keep-going-arrow.webp";
import type { RevealSegment } from "@/components/WordReveal";

// TERTIARY: Pendragon scrollable section - preload after section 2
import surnamePendragonBanner from "@/assets/surname-pendragon-banner.webp";
import surnamePendragonMobile from "@/assets/surname-pendragon-mobile.webp";

// LAZY: Final scrolling section assets - load on demand
import soulTiedCover from "@/assets/soul-tied-cover-new.webp";
import burdenCoverNew from "@/assets/burden-cover-new.webp";
import mrMiracleCoverNew from "@/assets/mr-miracle-cover-new.webp";
import godsCover from "@/assets/gods-cover-new.webp";
import scriptedCover from "@/assets/scripted-cover-new.webp";
import orangesGoldCoverNew from "@/assets/oranges-gold-cover-new.webp";
import comicsFooterCharacter from "@/assets/comics-footer-character.webp";

const blurbMain: RevealSegment[] = [
  { text: 'Con-man ' },
  { text: 'Yi Chang-Min', em: true },
  { text: ' has had to lie and cheat to get by his whole life. Even his landlady—and the young woman who has just moved in with them—have no idea what he does for a living. But while impersonating a shaman for a bereaved couple, he inadvertently raises ' },
  { text: 'Seok-seol', em: true },
  { text: ', the god of lies. As he struggles to rid himself of his less-than-divine companion, ' },
  { text: 'Chang-min', em: true },
  { text: ' realises that having a deity of illusion at his beck and call may not be the worst thing for someone who makes his living deceiving others...' },
];
const blurbTagline: RevealSegment[] = [
  { text: 'A supernatural psychological manga packed with twists and reversals.' },
];

type ComicStory = {
  cover: string;
  title: string;
  description: React.ReactNode;
  teaser: string;
  format: string;
};

const renderBlurbSegments = (segments: RevealSegment[]) =>
  segments.map((segment, index) => (
    segment.em
      ? <em key={index}>{segment.text}</em>
      : <span key={index}>{segment.text}</span>
  ));



const Comics = () => {
  useScrollToTop();
  const isMobile = useIsMobile();
  const isWidescreen = useWidescreenAspectRatio();
  const [selectedComic, setSelectedComic] = useState<{cover: string; title: string; description: React.ReactNode; teaser?: string} | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{src: string; alt: string} | null>(null);
  const [visibleRows, setVisibleRows] = useState<Set<string>>(new Set());
  const [showGodOfLiesDescription, setShowGodOfLiesDescription] = useState(false);
  const [isNarrowPortrait, setIsNarrowPortrait] = useState(false);
  const [topSectionsLoaded, setTopSectionsLoaded] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(0);
  const [openingVideoFailed, setOpeningVideoFailed] = useState(false);
  const [openingVideoSrc, setOpeningVideoSrc] = useState<string | null>(null);
  // Tablet portrait ONLY (never phones, never anything wider than it is tall)
  const [isTabletPortraitStrip, setIsTabletPortraitStrip] = useState(false);
  // Landscape versions ONLY: hide the storyboard strips (parchment instead)
  const [isLandscapeStripHidden, setIsLandscapeStripHidden] = useState(false);
  const [showPopUpScene, setShowPopUpScene] = useState(false);
  const characterPopupRef = useRef<HTMLDivElement>(null);
  const panoramaTitleRef = useRef<HTMLDivElement>(null);
  const openingVideoRef = useRef<HTMLVideoElement>(null);
  const advanceOpeningRef = useRef<(() => void) | null>(null);
  const firstTitleVisitedRef = useRef(false);
  const pendingTitleAdvanceRef = useRef(false);
  const peelStartedRef = useRef(false);
  const openingRevealingRef = useRef(false);
  const lastWheelAtRef = useRef(0);
  const inBottomStripRef = useRef(true);
  const openingSectionRef = useRef<HTMLElement>(null);
  const peelTurnRef = useRef<(() => boolean) | null>(null);
  const peelDraggingRef = useRef(false);
  const prevSectionRef = useRef<(() => void) | null>(null);
  // Which lower-carousel screen is showing: 0 Pendragon, 1 God of Lies blurb, 2 shelf.
  // Returning up to the title page is only allowed from the blurb screen.
  const lowerScreenRef = useRef(1);
  const handleLowerScreenChange = useCallback((screen: number) => { lowerScreenRef.current = screen; }, []);
  const [panoramaReady, setPanoramaReady] = useState(false);
  const [openingRevealing, setOpeningRevealing] = useState(false);
  // To No One flickbook: the page directly beneath the opening title page.
  const [flickbookOpen, setFlickbookOpen] = useState(false);
  const [flickbookPlay, setFlickbookPlay] = useState(false);
  const [flickbookText, setFlickbookText] = useState(false);
  const [flickbookKey, setFlickbookKey] = useState(0);
  const flickbookOpenRef = useRef(false);
  flickbookOpenRef.current = flickbookOpen;
  const flickbookPassedRef = useRef(false);
  const dismissFlickbookRef = useRef<((direction: 'next' | 'prev') => void) | null>(null);
  // Preload the flickbook atlas while the title page shows so it starts instantly.
  useEffect(() => {
    const img = new Image();
    img.src = TO_NO_ONE_ATLAS;
    img.decode?.().catch(() => {});
    TO_NO_ONE_TITLE_ART.forEach((src) => { const art = new Image(); art.src = src; art.decode?.().catch(() => {}); });
  }, []);
  // Reserve the complete layout from the start; fade copy in after the pen lifts.
  const [flickbookCopyVisible, setFlickbookCopyVisible] = useState(false);
  useEffect(() => {
    if (!flickbookText) { setFlickbookCopyVisible(false); return; }
    const t = window.setTimeout(() => setFlickbookCopyVisible(true), TO_NO_ONE_WRITTEN_MS + 250);
    return () => window.clearTimeout(t);
  }, [flickbookText]);

  // Fetch the next page immediately, not through the deferred secondary queue.
  useEffect(() => {
    const image = new Image();
    image.fetchPriority = 'high';
    image.src = comicsSeoulSkyline;
  }, []);
  
  // Asset loading states for priority-based loading
  const [secondaryAssetsLoaded, setSecondaryAssetsLoaded] = useState(false);
  const [tertiaryAssetsLoaded, setTertiaryAssetsLoaded] = useState(false);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  
  // Pendragon caption toggle state
  const [pendragonCaptionVisible, setPendragonCaptionVisible] = useState(true);
  
  // SCROLL-HIJACKING STATE - Discrete sections with snap behavior
  // Section 0 = Title, 1 = Vignettes, 2 = Cream, 3 = Pendragon (last dissolve section)
  // After section 3, normal scrolling begins
  const [currentSection, setCurrentSection] = useState(0);
  const [sectionProgress, setSectionProgress] = useState(0); // 0-1 transition progress within section
  const [isScrollLocked, setIsScrollLocked] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [phoneStack, setPhoneStack] = useState(() => typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 600);
  const phoneStackRef = useRef(phoneStack);
  phoneStackRef.current = phoneStack;
  const [pinnedContainerOpacity, setPinnedContainerOpacity] = useState(1); // For dissolve to/from Pendragon
  const scrollableContentRef = useRef<HTMLDivElement>(null);
  
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const storiesSectionRef = useRef<HTMLElement>(null);
  const comicGridRef = useRef<HTMLDivElement>(null);
  const [showFooterCharacter, setShowFooterCharacter] = useState(false);

  const maxPinnedSection = 2; // After section 2 (Cream), normal scrolling begins - Pendragon is in scrollable content

  useEffect(() => {
    // Manual early departure also consumes this visit's one automatic advance.
    if (currentSection >= 2) firstTitleVisitedRef.current = true;
    if (!shouldAutoAdvanceComicsTitle(currentSection, firstTitleVisitedRef.current, showPopUpScene, isScrollLocked, isTransitioning, phoneStack)) return;
    firstTitleVisitedRef.current = true;
    const timer = window.setTimeout(() => {
      advanceOpeningRef.current?.();
    }, COMICS_TITLE_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [currentSection, showPopUpScene, isScrollLocked, isTransitioning, phoneStack]);

  // Pendragon unmounts the pinned pages. Rebind measurements to the new
  // elements on return instead of leaving them at the percentage fallback.
  useEffect(() => {
    const popup = characterPopupRef.current;
    const title = panoramaTitleRef.current;
    const half = popup?.parentElement;
    if (!popup || !title || !half) return;
    const measure = () => {
      const available = half.clientHeight - title.offsetTop - title.offsetHeight - 24;
      popup.style.setProperty('--character-height', `${Math.max(0, available)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(half);
    observer.observe(title);
    return () => observer.disconnect();
  }, [showPopUpScene, isScrollLocked]);

  // Keep the opening stage exactly within the visible area below the fixed header.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-header="true"]');
    if (!header) return;

    const updateHeaderBottom = () => setHeaderBottom(header.getBoundingClientRect().bottom);
    updateHeaderBottom();

    // Same iPadOS rotation caveat as the strip detection below: re-measure on a
    // short cascade once the rotation has settled.
    const timers: ReturnType<typeof setTimeout>[] = [];
    const updateWithSettle = () => {
      updateHeaderBottom();
      [50, 150, 300, 500].forEach((delay) => {
        timers.push(setTimeout(updateHeaderBottom, delay));
      });
    };

    const observer = new ResizeObserver(updateHeaderBottom);
    observer.observe(header);
    window.addEventListener('resize', updateHeaderBottom);
    window.addEventListener('orientationchange', updateWithSettle);
    window.visualViewport?.addEventListener('resize', updateHeaderBottom);

    return () => {
      timers.forEach(clearTimeout);
      observer.disconnect();
      window.removeEventListener('resize', updateHeaderBottom);
      window.removeEventListener('orientationchange', updateWithSettle);
      window.visualViewport?.removeEventListener('resize', updateHeaderBottom);
    };
  }, []);


  // Download the whole opening film before it starts, so a slow connection shows the still
  // first frame and then one smooth play-through instead of stalling mid-animation.
  useEffect(() => {
    const probe = document.createElement('video');
    const url = probe.canPlayType('video/webm; codecs="vp9"') ? comicsScriptsTitleVideoWebm : comicsScriptsTitleVideo;
    const controller = new AbortController();
    let objectUrl: string | null = null;
    let settled = false;
    const settle = (src: string) => {
      if (settled) return;
      settled = true;
      setOpeningVideoSrc(src);
    };
    // Very slow connections fall back to ordinary streaming rather than waiting forever.
    const fallback = window.setTimeout(() => { controller.abort(); settle(url); }, 20000);

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('opening film unavailable');
        return response.blob();
      })
      .then((blob) => {
        if (settled) return;
        objectUrl = URL.createObjectURL(blob);
        settle(objectUrl);
      })
      .catch(() => { if (!controller.signal.aborted) settle(url); })
      .finally(() => window.clearTimeout(fallback));

    return () => {
      settled = true;
      window.clearTimeout(fallback);
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // Retry autoplay when the file is ready or the tab becomes visible.
  useEffect(() => {
    const video = openingVideoRef.current;
    if (!video) return;

    const playOpening = () => {
      video.play().catch(() => {
        // The poster remains visible if a browser temporarily blocks autoplay.
      });
    };
    const handleVisibilityChange = () => {
      if (!document.hidden && video.currentTime === 0) playOpening();
    };

    playOpening();
    video.addEventListener('canplay', playOpening, { once: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      video.removeEventListener('canplay', playOpening);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // PRIORITY LOADING: Preload assets in sequence based on panel order
  // Secondary assets (vignettes + cream) load after first paint
  useEffect(() => {
    const preloadSecondaryAssets = () => {
      const secondaryImages = [
        vignetteManyFaces,
        vignetteApartments,
        vignetteBoardgame,
        godOfLiesStreetScene,
        shrineTreeLeft,
        shrineTreeRight,
        godOfLiesCover,
        godOfLiesUploadedCover,
        comicsSeoulSkyline,
        comicsKeepGoingArrow
      ];
      
      let loadedCount = 0;
      secondaryImages.forEach(src => {
        if (imageCacheRef.current.has(src)) {
          loadedCount++;
          if (loadedCount === secondaryImages.length) {
            setSecondaryAssetsLoaded(true);
          }
          return;
        }
        
        const img = new Image();
        img.onload = () => {
          imageCacheRef.current.set(src, img);
          loadedCount++;
          if (loadedCount === secondaryImages.length) {
            setSecondaryAssetsLoaded(true);
          }
        };
        img.onerror = () => {
          loadedCount++;
          if (loadedCount === secondaryImages.length) {
            setSecondaryAssetsLoaded(true);
          }
        };
        img.src = src;
      });
    };
    
    // Use requestIdleCallback to avoid blocking first paint
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => preloadSecondaryAssets(), { timeout: 100 });
    } else {
      setTimeout(preloadSecondaryAssets, 50);
    }
  }, []);

  // Tertiary assets (Pendragon) load after secondary assets
  useEffect(() => {
    if (!secondaryAssetsLoaded) return;
    
    const preloadTertiaryAssets = () => {
      const tertiaryImages = [
        surnamePendragonBanner,
        surnamePendragonMobile
      ];
      
      let loadedCount = 0;
      tertiaryImages.forEach(src => {
        if (imageCacheRef.current.has(src)) {
          loadedCount++;
          if (loadedCount === tertiaryImages.length) {
            setTertiaryAssetsLoaded(true);
          }
          return;
        }
        
        const img = new Image();
        img.onload = () => {
          imageCacheRef.current.set(src, img);
          loadedCount++;
          if (loadedCount === tertiaryImages.length) {
            setTertiaryAssetsLoaded(true);
          }
        };
        img.onerror = () => {
          loadedCount++;
          if (loadedCount === tertiaryImages.length) {
            setTertiaryAssetsLoaded(true);
          }
        };
        img.src = src;
      });
    };
    
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => preloadTertiaryAssets(), { timeout: 200 });
    } else {
      setTimeout(preloadTertiaryAssets, 100);
    }
  }, [secondaryAssetsLoaded]);

  // SCROLL-HIJACKING: Intercept wheel/touch events and snap between sections
  useEffect(() => {
    let scrollAccumulator = 0;
    const scrollThreshold = 80; // Amount of scroll needed to trigger section change
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    
    const triggerSectionChange = (direction: 'next' | 'prev') => {
      if (isTransitioning) return;
      // Stepping back from God of Lies returns to the finished To No One page.
      if (direction === 'prev' && currentSection === 1 && flickbookPassedRef.current) {
        flickbookOpenRef.current = true;
        setFlickbookOpen(true);
      }
      if (showPopUpScene && direction === 'next' && currentSection >= maxPinnedSection) return;
      if (showPopUpScene && document.querySelector('[role="dialog"]')) return;
      
      setCurrentSection(prev => {
        // Prevent going below 0
        if (direction === 'prev' && prev <= 0) return 0;
        
        const newSection = direction === 'next' 
          ? Math.min(maxPinnedSection + 1, prev + 1)
          : Math.max(0, prev - 1);
        
        // If moving past the last pinned section - dissolve to Pendragon
        if (newSection > maxPinnedSection) {
          // Animate the dissolve from Cream to Pendragon
          setIsTransitioning(true);
          const animationDuration = 500;
          const startTime = performance.now();
          
          const animateFadeOut = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(1, elapsed / animationDuration);
            // Use smooth quadratic ease-in-out for buttery dissolve
            const eased = progress < 0.5 
              ? 2 * progress * progress 
              : 1 - Math.pow(-2 * progress + 2, 2) / 2;
            setPinnedContainerOpacity(1 - eased);
            
            if (progress < 1) {
              requestAnimationFrame(animateFadeOut);
            } else {
              setPinnedContainerOpacity(0);
              setIsScrollLocked(false);
              setIsTransitioning(false);
            }
          };
          
          requestAnimationFrame(animateFadeOut);
          setSectionProgress(1);
          return maxPinnedSection;
        }
        
        return newSection;
      });
      
      // Only animate if staying in pinned mode
      if (direction === 'next' && currentSection >= maxPinnedSection) {
        // Already handled above with dissolve animation
        return;
      }
      
      // Animate the transition
      setIsTransitioning(true);
      setSectionProgress(0);
      
      // Animate progress from 0 to 1
      const animationDuration = 600; // ms
      const startTime = performance.now();
      
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(1, elapsed / animationDuration);
        
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setSectionProgress(eased);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setSectionProgress(1);
          setIsTransitioning(false);
        }
      };
      
      requestAnimationFrame(animate);
      scrollAccumulator = 0;
    };

    advanceOpeningRef.current = () => triggerSectionChange('next');
    prevSectionRef.current = () => triggerSectionChange('prev');
    
    const handleWheel = (e: WheelEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      // If in normal scroll mode - allow normal scrolling
      if (!isScrollLocked) {
        // Check if user scrolled to top and wants to go up - dissolve back to Cream
        if (window.scrollY <= 0 && e.deltaY < 0) {
          e.preventDefault();
          setIsScrollLocked(true);
          setCurrentSection(maxPinnedSection); // Re-lock at Cream (section 2)
          setSectionProgress(1);
          
          // Animate the dissolve back in (Pendragon fades, Cream appears)
          setIsTransitioning(true);
          const animationDuration = 500;
          const startTime = performance.now();
          
          const animateFadeIn = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(1, elapsed / animationDuration);
            // Use smooth quadratic ease-in-out for buttery dissolve
            const eased = progress < 0.5 
              ? 2 * progress * progress 
              : 1 - Math.pow(-2 * progress + 2, 2) / 2;
            setPinnedContainerOpacity(eased);
            
            if (progress < 1) {
              requestAnimationFrame(animateFadeIn);
            } else {
              setPinnedContainerOpacity(1);
              setIsTransitioning(false);
            }
          };
          
          requestAnimationFrame(animateFadeIn);
        }
        return;
      }
      
      // Phones: the lower chapters are one natively scrolling page. Only an
      // upward scroll from its very top steps back to the title page.
      if (phoneStackRef.current && currentSection === 2) {
        const stack = document.querySelector<HTMLElement>('.comics-phone-stack');
        if (!stack || stack.scrollTop > 0 || e.deltaY >= 0 || isTransitioning) { scrollAccumulator = 0; return; }
        e.preventDefault();
        scrollAccumulator += e.deltaY;
        if (scrollAccumulator < -scrollThreshold) { scrollAccumulator = 0; triggerSectionChange('prev'); }
        return;
      }

      // In pinned mode - prevent default scroll
      e.preventDefault();
      e.stopPropagation();
      
      // A wheel gesture is "fresh" only after a quiet gap, so the tail of the
      // flick that started the turn can never queue a second advance.
      const nowTs = performance.now();
      const freshGesture = nowTs - lastWheelAtRef.current > 150;
      lastWheelAtRef.current = nowTs;
      const openingBusy = showPopUpScene && currentSection === 0 && (openingRevealingRef.current || peelStartedRef.current);
      if (isTransitioning || openingBusy) {
        if (freshGesture && showPopUpScene && currentSection <= 1 && e.deltaY > 20) pendingTitleAdvanceRef.current = true;
        return;
      }
      
      scrollAccumulator += e.deltaY;
      
      // Debounce to prevent rapid section changes
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        scrollAccumulator = 0;
      }, 150);
      
      if (scrollAccumulator > scrollThreshold) {
        if (currentSection === 0 && flickbookOpenRef.current) { dismissFlickbookRef.current?.('next'); scrollAccumulator = 0; return; }
        if (currentSection === 0 && peelTurnRef.current?.()) { peelStartedRef.current = true; scrollAccumulator = 0; return; }
        triggerSectionChange('next');
      } else if (scrollAccumulator < -scrollThreshold) {
        if (currentSection === 0 && flickbookOpenRef.current) { dismissFlickbookRef.current?.('prev'); scrollAccumulator = 0; return; }
        // Only the God of Lies blurb screen steps back up to the title page;
        // on the Pendragon or shelf screens an upward scroll does nothing.
        if (currentSection === 2 && lowerScreenRef.current !== 1) scrollAccumulator = 0;
        else triggerSectionChange('prev');
      }
    };
    
    // Touch handling for mobile
    let touchStartY = 0;
        let touchAccumulator = 0;
    
    let touchInHeader = false;
    let touchBeganBusy = false;
    let touchBeganAtStackTop = false;
    const handleTouchStart = (e: TouchEvent) => {
      touchBeganAtStackTop = (document.querySelector<HTMLElement>('.comics-phone-stack')?.scrollTop ?? 0) <= 0;
      touchBeganBusy = isTransitioning || (currentSection === 0 && (openingRevealingRef.current || peelStartedRef.current));
      touchStartY = e.touches[0].clientY;
      touchAccumulator = 0;
      // A tap on a header link must only navigate, never change sections.
      touchInHeader = !!(e.target as Element | null)?.closest?.('[data-header="true"]');
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      if (touchInHeader) return;
      if (document.querySelector('[role="dialog"]')) return;
      // If in normal scroll mode - allow normal scrolling
      if (!isScrollLocked) {
        // Check if user scrolled to top and wants to go up - dissolve back to Cream
        if (window.scrollY <= 0) {
          const touchY = e.touches[0].clientY;
          const delta = touchStartY - touchY;
          if (delta < -60) {
            e.preventDefault();
            setIsScrollLocked(true);
            setCurrentSection(maxPinnedSection);
            setSectionProgress(1);
            
            // Animate the dissolve back in
            setIsTransitioning(true);
            const animationDuration = 500;
            const startTime = performance.now();
            
            const animateFadeIn = (currentTime: number) => {
              const elapsed = currentTime - startTime;
              const progress = Math.min(1, elapsed / animationDuration);
              // Use smooth quadratic ease-in-out for buttery dissolve
              const eased = progress < 0.5 
                ? 2 * progress * progress 
                : 1 - Math.pow(-2 * progress + 2, 2) / 2;
              setPinnedContainerOpacity(eased);
              
              if (progress < 1) {
                requestAnimationFrame(animateFadeIn);
              } else {
                setPinnedContainerOpacity(1);
                setIsTransitioning(false);
              }
            };
            
            requestAnimationFrame(animateFadeIn);
            touchStartY = touchY;
          }
        }
        return;
      }
      
      if (phoneStackRef.current && currentSection === 2) {
        const stack = document.querySelector<HTMLElement>('.comics-phone-stack');
        const touchY = e.touches[0].clientY;
        if (stack && touchBeganAtStackTop && stack.scrollTop <= 0 && touchY - touchStartY > 60 && !isTransitioning) {
          e.preventDefault();
          triggerSectionChange('prev');
          touchStartY = touchY;
        }
        return;
      }

      e.preventDefault();
      
      if (peelDraggingRef.current) return;
      const openingBusy = showPopUpScene && currentSection === 0 && (openingRevealingRef.current || peelStartedRef.current);
      if (isTransitioning || openingBusy) {
        // Only a swipe that began while the page was already turning counts.
        if (touchBeganBusy && showPopUpScene && currentSection <= 1 && touchStartY - e.touches[0].clientY > 30) pendingTitleAdvanceRef.current = true;
        return;
      }
      
      const touchY = e.touches[0].clientY;
      const delta = touchStartY - touchY;
      touchAccumulator = delta;
      
      if (touchAccumulator > 60) {
        if (currentSection === 0 && flickbookOpenRef.current) { dismissFlickbookRef.current?.('next'); touchStartY = touchY; return; }
        if (currentSection === 0 && peelTurnRef.current?.()) { peelStartedRef.current = true; touchStartY = touchY; return; }
        triggerSectionChange('next');
        touchStartY = touchY;
      } else if (touchAccumulator < -60) {
        if (currentSection === 0 && flickbookOpenRef.current) { dismissFlickbookRef.current?.('prev'); touchStartY = touchY; return; }
        // Only the God of Lies blurb screen steps back up to the title page.
        if (currentSection === 2 && lowerScreenRef.current !== 1) { touchStartY = touchY; }
        else { triggerSectionChange('prev'); touchStartY = touchY; }
      }
    };
    
    // Add event listeners with passive: false to allow preventDefault
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      advanceOpeningRef.current = null;
      prevSectionRef.current = null;
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  }, [currentSection, isTransitioning, isScrollLocked, showPopUpScene]);

  // Cursor-at-top return: on pointer devices, moving the cursor into the thin
  // strip above the gallery pictures steps back to the previous pinned page.
  // The strip sits strictly below the fixed header so reaching for (or tapping)
  // a header link can never step the page back. Only real mouse pointers count:
  // touch taps emit compatibility mouse events that must be ignored.
  useEffect(() => {
    if (!showPopUpScene || !isScrollLocked) return;
    // The bottom strip only fires when the cursor ENTERS it from above, so a
    // cursor resting near the peel corner can never skip the title by itself.
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as Element | null;
      if (target?.closest?.('[data-header="true"]')) return;
      if (document.querySelector('[role="dialog"]')) return;
      // Thin strip just above the bottom edge of the title page: step down.
      const nowInStrip = e.clientY >= window.innerHeight - 32;
      const entered = nowInStrip && !inBottomStripRef.current;
      inBottomStripRef.current = nowInStrip;
      if (entered && currentSection === 0 && flickbookOpenRef.current) { dismissFlickbookRef.current?.('next'); return; }
      if (entered && currentSection <= 1) {
        const busy = isTransitioning || (currentSection === 0 && (openingRevealingRef.current || peelStartedRef.current));
        if (busy) pendingTitleAdvanceRef.current = true;
        else if (currentSection === 1) advanceOpeningRef.current?.();
        return;
      }
      if (currentSection <= 0) return;
      // The cursor-at-top strip only steps back from the God of Lies blurb
      // screen; on the Pendragon or shelf screens it does nothing.
      if (currentSection === 2 && lowerScreenRef.current !== 1) return;
      const header = document.querySelector<HTMLElement>('[data-header="true"]');
      const top = header ? header.getBoundingClientRect().bottom : 0;
      if (e.clientY <= top || e.clientY > top + 32) return;
      prevSectionRef.current?.();
    };
    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [showPopUpScene, isScrollLocked, currentSection, isTransitioning]);

  useEffect(() => { openingRevealingRef.current = openingRevealing; }, [openingRevealing]);

  // Leaving the flickbook: forward continues to God of Lies, back returns to the title page.
  // Once played, it stays finished until the visitor leaves the Comics page.
  dismissFlickbookRef.current = (direction) => {
    if (!flickbookOpenRef.current) return;
    flickbookOpenRef.current = false;
    setFlickbookOpen(false);
    if (direction === 'next') {
      flickbookPassedRef.current = true;
      advanceOpeningRef.current?.();
    }
  };
  useEffect(() => { if (currentSection !== 0) peelStartedRef.current = false; }, [currentSection]);

  // A scroll, swipe or tap made while the opening page is still turning is
  // remembered and carried out the moment the title page has settled.
  useEffect(() => {
    if (isTransitioning || !pendingTitleAdvanceRef.current) return;
    if (currentSection === 0) return; // still turning: keep waiting
    pendingTitleAdvanceRef.current = false;
    if (currentSection === 1 && showPopUpScene && isScrollLocked) advanceOpeningRef.current?.();
  }, [isTransitioning, currentSection, showPopUpScene, isScrollLocked]);

  // Lock/unlock body scroll based on animation state
  useEffect(() => {
    if (isScrollLocked) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.top = '0';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.top = '';
    }
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.top = '';
    };
  }, [isScrollLocked]);

  // Force scroll to top on page load
  useEffect(() => {
    window.scrollTo(0, 0);
    setCurrentSection(0);
    setSectionProgress(1);
    setIsScrollLocked(true);
    
    const img = new Image();
    img.onload = () => {
      setTimeout(() => setTopSectionsLoaded(true), 300);
    };
    img.onerror = () => {
      setTimeout(() => setTopSectionsLoaded(true), 300);
    };
    img.src = surnamePendragonBanner;
    
    const timeout = setTimeout(() => {
      setTopSectionsLoaded(true);
    }, 800);
    
    return () => clearTimeout(timeout);
  }, []);

  // Tablet portrait detection for the opening storyboard strips.
  // Strictly: at least 768px wide AND taller than it is wide. Anything wider
  // than it is tall (landscape tablet, desktop, widescreen) and all phones
  // keep the original untouched markup.
  useEffect(() => {
    let layout: ComicsLayout | undefined;
    const check = () => {
      layout = getComicsLayout(
        window.innerWidth,
        window.innerHeight,
        window.visualViewport?.scale ?? 1,
        layout,
      );
      setIsTabletPortraitStrip(layout.tabletPortraitStrip);
      // Landscape versions ONLY (wider than it is tall, never phones):
      // no storyboard strips at all — parchment above and below the film.
      setIsLandscapeStripHidden(layout.landscapeStripHidden);
      // Keep every phone orientation on the original sequence. Tablet and
      // larger viewports receive the pop-up scene, including iPad portrait.
      setShowPopUpScene(layout.popUpScene);
      setPhoneStack(layout.phoneStack);
    };

    // iOS/iPadOS fires orientationchange BEFORE innerWidth/innerHeight update,
    // and while the body is position:fixed (scroll lock) the follow-up resize
    // event is often suppressed. Re-check on a short cascade so the landscape
    // dimensions are always picked up once WebKit settles.
    const timers: ReturnType<typeof setTimeout>[] = [];
    const checkWithSettle = () => {
      check();
      [50, 150, 300, 500].forEach((delay) => {
        timers.push(setTimeout(check, delay));
      });
    };

    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', checkWithSettle);
    window.visualViewport?.addEventListener('resize', check);
    const screenOrientation = window.screen?.orientation;
    screenOrientation?.addEventListener?.('change', checkWithSettle);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', checkWithSettle);
      window.visualViewport?.removeEventListener('resize', check);
      screenOrientation?.removeEventListener?.('change', checkWithSettle);
    };
  }, []);


  // Check narrow portrait desktop
  const isNarrowPortraitDesktop = useCallback(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    return width >= 950 && width <= 1100 && height > width;
  }, []);

  useEffect(() => {
    const checkNarrowPortrait = () => {
      const narrow = isNarrowPortraitDesktop();
      setIsNarrowPortrait(narrow);
    };
    
    checkNarrowPortrait();
    window.addEventListener('resize', checkNarrowPortrait);
    return () => window.removeEventListener('resize', checkNarrowPortrait);
  }, [isNarrowPortraitDesktop]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const rowId = entry.target.getAttribute('data-row');
            if (rowId) {
              setVisibleRows((prev) => new Set(prev).add(rowId));
              
              // Pre-decode all comic covers when grid becomes visible
              // This ensures modal opens instantly without re-loading
              if (rowId === 'row1') {
                smallShelfComics.forEach(comic => {
                  if (!imageCacheRef.current.has(comic.cover)) {
                    const img = new Image();
                    img.src = comic.cover;
                    img.decode().then(() => {
                      imageCacheRef.current.set(comic.cover, img);
                    }).catch(() => {
                      // Ignore decode errors - image will decode on click
                    });
                  }
                });
              }
            }
          }
        });
      },
      { threshold: 0.2 }
    );

    if (row1Ref.current) observer.observe(row1Ref.current);
    if (row2Ref.current) observer.observe(row2Ref.current);

    return () => observer.disconnect();
  }, [topSectionsLoaded]);

  // Check if there's enough horizontal space for the footer character
  // Character should only appear when there's room between comic grid and screen edge
  useEffect(() => {
    const checkFooterCharacterSpace = () => {
      // Don't show on mobile at all
      if (isMobile) {
        setShowFooterCharacter(false);
        return;
      }

      const gridElement = document.querySelector('.max-w-4xl.mx-auto');
      if (!gridElement) {
        setShowFooterCharacter(false);
        return;
      }

      const gridRect = gridElement.getBoundingClientRect();
      const screenWidth = window.innerWidth;
      const gridRightEdge = gridRect.right;
      const spaceOnRight = screenWidth - gridRightEdge;
      
      // Character is 8.5cm tall, estimate width around 4cm = ~151px
      // Need breathing space on both sides (at least 20px each side)
      const characterWidth = 151;
      const breathingSpace = 40; // 20px on each side
      const minRequiredSpace = characterWidth + breathingSpace;
      
      setShowFooterCharacter(spaceOnRight >= minRequiredSpace);
    };

    checkFooterCharacterSpace();
    window.addEventListener('resize', checkFooterCharacterSpace);
    
    // Also check when scroll lock changes (content becomes visible)
    const timeout = setTimeout(checkFooterCharacterSpace, 100);
    
    return () => {
      window.removeEventListener('resize', checkFooterCharacterSpace);
      clearTimeout(timeout);
    };
  }, [isMobile, isScrollLocked, topSectionsLoaded]);

  const smallShelfComics: ComicStory[] = [
    {
      cover: burdenCoverNew,
      title: "The Burden",
      description: <>When <em>Hiroshi</em> receives a phone call from a sister he hasn't seen in twenty years demanding that he look after their mother, he's about to hang up. But learning that she now has dementia and can no longer care for herself, he is forced to take in the woman who destroyed his childhood. As his mother's memory slips away, he starts to see his own in a new light…</>,
      teaser: "Family duty weighs heavier than expected burdens.",
      format: "Graphic Novel • Drama • In Development"
    },
    {
      cover: mrMiracleCoverNew,
      title: "Mr. Miracle", 
      description: "A mysterious 40-year-old man moves into a tight-knit neighborhood where everyone knows everyone's business. Unmarried and with no known background, he becomes the subject of intense gossip among the elderly local ladies. But as the community slowly gets to know him, perceptions begin to change in unexpected ways.",
      teaser: "Sometimes the most ordinary man holds extraordinary secrets.",
      format: "Webtoon • Mystery • In Development"
    },
    {
      cover: soulTiedCover,
      title: "Soul-Tied",
      description: <>An idle ghost and an up-and-coming lawyer find their fates intertwined in this soul-searching supernatural comedy.<br /><br />In a crowded Seoul bar, the hopeless spirit of <em>Eun-yeong</em> is used to people passing right through him—until he collides with young lawyer <em>Jae-seong</em>, causing him to spill his coffee all over himself. The two opposing personalities discover that they are soul-tied: bound together in the spirit-realm, unable to be separated for all eternity. As they work together to sever their bond, they soon learn that <em>Eun-yeong</em> is not the only spirit unable to move on…</>,
      teaser: "Destiny binds two souls in chaos and control.",
      format: "Webtoon • Supernatural Comedy • In Development"
    },
    {
      cover: godsCover,
      title: "Gods!",
      description: <>It is the worst day of <em>Hyeon Qi-Ling's</em> career. Set on a cosmic space station where idol-gods from different galaxies meet for a rare celestial gathering. When disaster strikes and invasion threatens, a cynical female security officer who despises idols and their fanatical followers must protect the beings she most detests... if not from invaders, then from themselves.</>,
      teaser: "When gods need saving, who do you call?",
      format: "Manga • Science Fiction • In Development"
    },
    {
      cover: scriptedCover,
      title: "Scripted",
      description: "A group of actors are fated to meet in every drama they appear in, each time forgetting their previous roles and relationships—until, as a traumatised character, one of them visits a hypnotherapist and begins to glimpse flashes of their previous lives. From then on, the past starts to seep into the present: unfinished stories, buried secrets, scenes that seem to have played out before. But who are they really and why do they keep being drawn together?",
      teaser: "Reality blurs when every life feels like a performance.",
      format: "Graphic Novel • Psychological Drama • In Development"
    },
    {
      cover: orangesGoldCoverNew,
      title: "Oranges are Made of Gold",
      description: <>A 99-year-old Korean CEO controls a vast orange empire built on rare oranges that grow only on Jeju Island. Instead of naming an heir, he forces his two sons to compete—whoever makes the most profit in one year inherits everything. <em>Ji-won</em> is an astute businessman who has spent his life working his way up in his father's company, whereas <em>Hye-il</em> left the family home, has little money, and prefers to sleep under the stars. The result seems a foregone conclusion—but as their father says: oranges rarely roll in a straight line.</>,
      teaser: "In Jeju's orchards, family rivalry grows sweeter than gold.",
      format: "Webtoon • Family Drama • In Development"
    }
  ];

  // Modal ready state - ensures image is decoded before showing
  const [modalReady, setModalReady] = useState(false);

  const handleComicClick = async (comic: {cover: string; title: string; description: React.ReactNode; teaser?: string}) => {
    // Check if image is already in our cache (already decoded)
    if (imageCacheRef.current.has(comic.cover)) {
      setSelectedComic(comic);
      setModalReady(true);
      return;
    }
    
    // Decode the image before showing modal to prevent flash
    const img = new Image();
    img.src = comic.cover;
    
    try {
      await img.decode();
      imageCacheRef.current.set(comic.cover, img);
      setSelectedComic(comic);
      setModalReady(true);
    } catch {
      // Fallback: show modal anyway if decode fails
      setSelectedComic(comic);
      setModalReady(true);
    }
  };

  const handleCloseModal = () => {
    setSelectedComic(null);
    setModalReady(false);
  };


  // ANIMATION CALCULATIONS based on discrete sections with smooth transitions
  // Section 0 = Title, 1 = Vignettes, 2 = Cream, 3 = Pendragon (LAST dissolve section)
  // After section 3, normal scrolling begins
  
  // Title screen: visible ONLY on section 0, fades out when transitioning to section 1
  const titleVisible = currentSection === 0 && !flickbookOpen;
  const titleOpacity = titleVisible ? 1 : 0;
  
  // Vignettes: visible on section 1, fades in when arriving, fades out when leaving to section 2
  const vignetteVisible = currentSection === 1;
  const vignetteOpacity = currentSection === 1 ? 1 : 0;
  
  // Cream section: visible on section 2, fades out when leaving to section 3
  const creamVisible = currentSection === 2;
  const creamOpacity = currentSection === 2 ? 1 : 0;
  const shrineSceneActive = currentSection === 1 || (currentSection === 0 && openingRevealing);
  const skyPanVisible = currentSection === 1 || currentSection === 2;
  
  // Pendragon is now ONLY in scrollable content - no pinned version

  return (
    <div className="min-h-screen-stable bg-background overflow-x-hidden flex flex-col animate-[fade-in-delayed_350ms_ease-out_both] motion-reduce:animate-none">
      <Navigation />

      <main className="relative flex-1">
        {/* PINNED ANIMATION CONTAINER - Fixed during scroll-lock phase, fades for Pendragon transition */}
        {(isScrollLocked || pinnedContainerOpacity > 0) && (
          <div 
            className="fixed inset-0 z-10 bg-white"
            style={{ 
              pointerEvents: isScrollLocked ? 'auto' : 'none',
              opacity: pinnedContainerOpacity,
              transition: 'opacity 0.05s ease-out'
            }}
          >
            
            {/* SECTION 0: OPENING FILM */}
            <section 
              ref={openingSectionRef}
              className="absolute inset-x-0 bottom-0 grid grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] overflow-hidden bg-canvas-base"
              style={{ 
                top: headerBottom,
                opacity: titleOpacity,
                zIndex: showPopUpScene ? 10 : undefined,
                pointerEvents: titleVisible ? 'auto' : 'none',
                transition: 'opacity 0.5s ease-out'
              }}
            >
              {isTabletPortraitStrip ? (
                <div className="comics-strip-frame comics-strip-frame--top relative h-full min-h-0 w-full overflow-hidden">
                  <img
                    src={comicsStoryboardStrip}
                    alt=""
                    aria-hidden="true"
                    className="h-full min-h-0 w-full object-cover object-center"
                    width={1920}
                    height={512}
                    loading="eager"
                    decoding="async"
                  />
                </div>
              ) : isLandscapeStripHidden ? (
                <div className="h-full min-h-0 w-full bg-canvas-base" aria-hidden="true" />
              ) : (
                <img
                  src={comicsStoryboardStrip}
                  alt=""
                  aria-hidden="true"
                  className="h-full min-h-0 w-full object-cover object-center"
                  width={1920}
                  height={512}
                  loading="eager"
                  decoding="async"
                />
              )}


              <div className="relative flex min-h-0 items-center justify-center overflow-hidden bg-black">
                {openingVideoFailed ? (
                  <img
                    src={comicsScriptsTitleFinalFrame}
                    alt="Comics and Scripts"
                    className="block h-auto max-h-full w-full object-contain"
                    width={1976}
                    height={946}
                  />
                ) : (
                  <video
                    ref={openingVideoRef}
                    className="block h-auto max-h-full w-full object-contain"
                    src={openingVideoSrc ?? undefined}
                    poster={comicsScriptsTitleFirstFrame}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    onError={() => setOpeningVideoFailed(true)}
                    aria-label="Comics and Scripts opening film"
                  />
                )}
              </div>

              {isTabletPortraitStrip ? (
                <div className="comics-strip-frame comics-strip-frame--bottom relative h-full min-h-0 w-full overflow-hidden">
                  <img
                    src={comicsStoryboardStrip}
                    alt=""
                    aria-hidden="true"
                    className="h-full min-h-0 w-full rotate-180 object-cover object-center"
                    width={1920}
                    height={368}
                    loading="eager"
                    decoding="async"
                  />
                </div>
              ) : isLandscapeStripHidden ? (
                <div className="h-full min-h-0 w-full bg-canvas-base" aria-hidden="true" />
              ) : (
                <img
                  src={comicsStoryboardStrip}
                  alt=""
                  aria-hidden="true"
                  className="h-full min-h-0 w-full rotate-180 object-cover object-center"
                  width={1920}
                  height={368}
                  loading="eager"
                  decoding="async"
                />
              )}
              {showPopUpScene && panoramaReady && !phoneStack && (
                <>
                  <img className="comics-page-peel-cue" src={comicsCoolStuffCue} alt="Cool stuff here" width={1152} height={576} loading="eager" decoding="async" />
                  <img className="comics-page-peel-cue comics-page-peel-cue--wide comics-page-peel-cue--wide-text" src={comicsCoolStuffTextWide} alt="Cool stuff here" width={507} height={83} loading="eager" decoding="async" />
                  <img className="comics-page-peel-cue comics-page-peel-cue--wide comics-page-peel-cue--wide-arrow" src={comicsCoolStuffArrowWide} alt="" aria-hidden="true" width={119} height={38} loading="eager" decoding="async" />
                </>
              )}
            </section>

            {showPopUpScene && (
              <PagePeel
                targetRef={openingSectionRef}
                boxStyle={{ top: headerBottom }}
                ready={panoramaReady}
                pageShown={titleVisible}
                // The flickbook sits beneath, so the God of Lies trees wait until it is left.
                onRevealChange={(revealed) => { openingRevealingRef.current = revealed; }}
                onTurnStart={() => setFlickbookPlay(true)}
                onTurned={() => {
                  peelStartedRef.current = false;
                  pendingTitleAdvanceRef.current = false;
                  openingRevealingRef.current = false;
                  flickbookOpenRef.current = true;
                  setFlickbookOpen(true);
                  setFlickbookPlay(true);
                }}
                turnRef={peelTurnRef}
                draggingRef={peelDraggingRef}
              />
            )}

            {showPopUpScene && (
              <section
                className="to-no-one-page absolute inset-x-0 bottom-0 overflow-hidden"
                aria-label="To No One"
                style={{
                  top: headerBottom,
                  zIndex: 5,
                  opacity: currentSection === 0 ? 1 : 0,
                  pointerEvents: flickbookOpen ? 'auto' : 'none',
                  transition: 'opacity 0.6s ease-out',
                }}
                onClick={() => { if (flickbookText) dismissFlickbookRef.current?.('next'); }}
              >
                <ToNoOneFlickbook key={flickbookKey} src={TO_NO_ONE_ATLAS} play={flickbookPlay} onComplete={() => setFlickbookText(true)} className={undefined} style={undefined} />
                <div
                  className="to-no-one-copy absolute inset-x-0 bottom-0 h-1/2 landscape:inset-y-0 landscape:left-auto landscape:right-0 landscape:h-full landscape:w-[40%]"
                  aria-hidden={!flickbookText}
                >
                  <div className="absolute left-1/2 top-1/2 w-[86%] max-w-xl -translate-x-1/2 -translate-y-1/2">
                    <ToNoOneTitle start={flickbookText} />
                    <div
                      className={`to-no-one-details mx-auto mt-5 max-w-sm text-center sm:mt-8 ${flickbookCopyVisible ? 'is-visible' : ''}`}
                      aria-hidden={!flickbookCopyVisible}
                    >
                      <p className="font-display text-base italic leading-relaxed sm:text-xl">A short wordless comic about a letter written to no one, and the small things that answer back.</p>
                      <div className="mt-6 space-y-5 sm:mt-9 sm:space-y-7">
                        <div className="space-y-1.5">
                          <p className="font-body text-xs uppercase opacity-65">Read it on Webtoons now</p>
                          <a href="https://www.webtoons.com/" target="_blank" rel="noopener noreferrer" tabIndex={flickbookCopyVisible ? 0 : -1} className="font-display text-base underline decoration-current/40 underline-offset-4 sm:text-lg" onClick={(event) => event.stopPropagation()}>To No One on Webtoons <span className="font-body text-xs no-underline opacity-60">(placeholder)</span></a>
                        </div>
                        <div className="space-y-1.5">
                          <p className="font-body text-xs uppercase opacity-65">Follow on Instagram</p>
                          <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" tabIndex={flickbookCopyVisible ? 0 : -1} className="font-display text-base underline decoration-current/40 underline-offset-4 sm:text-lg" onClick={(event) => event.stopPropagation()}>To No One on Instagram <span className="font-body text-xs no-underline opacity-60">(placeholder)</span></a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className={`to-no-one-scroll ${flickbookCopyVisible ? 'is-visible' : ''}`}
                  disabled={!flickbookCopyVisible || !flickbookOpen}
                  onClick={(event) => { event.stopPropagation(); dismissFlickbookRef.current?.('next'); }}
                >
                  <span>Scroll for more</span><ArrowDown size={16} strokeWidth={1.25} aria-hidden="true" />
                </Button>
              </section>
            )}

            {/* SECTION 1: VIGNETTES - Slide in from sides with summary text */}
            <section 
              className={`absolute inset-0 ${showPopUpScene ? 'comics-shrine-section overflow-hidden' : ''}`}
              style={{ 
                // Pop-up mode: the sky page sits beneath the opening page so the
                // page-turn peel reveals it directly instead of dissolving.
                opacity: showPopUpScene ? 1 : vignetteOpacity,
                zIndex: showPopUpScene ? 1 : undefined,
                pointerEvents: (showPopUpScene ? skyPanVisible : vignetteVisible) ? 'auto' : 'none',
                transition: 'opacity 0.5s ease-out'
              }}
            >
              {showPopUpScene && (
              <>
              <div className={`comics-sky-pan ${currentSection >= 2 ? 'is-lower' : ''}`}>
                <img
                  src={comicsSeoulSkyline}
                  alt=""
                  aria-hidden="true"
                  className="comics-shrine-skyline"
                  fetchPriority="high"
                  onLoad={async (event) => {
                    const image = event.currentTarget;
                    try { await image.decode(); } catch { return; }
                    setPanoramaReady(true);
                  }}
                  width={1536}
                  height={2048}
                  loading="eager"
                  decoding="async"
                />

                {/* Original lush pop-up trees, with only the roots replaced by
                    continuous trunks that finish beyond the viewport. */}
                <div className={`comics-tree-rig ${shrineSceneActive ? 'is-open' : ''} ${phoneStack ? 'hidden' : ''}`} aria-hidden="true">
                  <div className="comics-tree comics-tree--left">
                    <img src={shrineTreeLeft} alt="" width={1024} height={1536} loading="eager" decoding="async" />
                  </div>
                  <div className="comics-tree comics-tree--right">
                    <img src={shrineTreeRight} alt="" width={1024} height={1536} loading="eager" decoding="async" />
                  </div>
                </div>

                <div className="comics-sky-half" onClick={() => { if (currentSection !== 1) return; if (isTransitioning) pendingTitleAdvanceRef.current = true; else advanceOpeningRef.current?.(); }}>
                <div ref={characterPopupRef} className={`comics-character-popup ${shrineSceneActive || currentSection >= 2 ? 'is-open' : ''} ${currentSection >= 2 ? 'is-departing' : ''}`} aria-hidden="true">
                  <img className="comics-character-men" src={godOfLiesPopupCharacters} alt="" width={768} height={1152} loading="eager" decoding="async" />
                  <img className="comics-character-dog" src={godOfLiesPopupDog} alt="" width={1312} height={1199} loading="eager" decoding="async" />
                </div>
                <div className={`comics-shrine-scene ${shrineSceneActive || currentSection >= 2 ? 'is-open' : ''}`} aria-hidden="true">
                  <div className="comics-shrine-vignette" />
                </div>

                <div ref={panoramaTitleRef} className={`comics-shrine-title ${shrineSceneActive || currentSection >= 2 ? 'is-open' : ''} ${currentSection >= 2 ? 'is-departing' : ''}`}>
                  <p className="comics-title-kicker font-body text-xs uppercase text-canvas-base/80">Featured</p>
                  <h2 className="comics-title-heading font-playfair text-6xl text-canvas-base lg:text-7xl xl:text-8xl" aria-label="God of Lies">
                    {['G', 'O', 'D'].map((ch, i) => (
                      <span key={`g${i}`} className="comics-title-letter" style={{ '--l': i } as React.CSSProperties} aria-hidden="true">{ch}</span>
                    ))}
                    <span className="comics-title-letter comics-title-of text-4xl italic font-normal lg:text-5xl xl:text-6xl" style={{ '--l': 3 } as React.CSSProperties} aria-hidden="true">of</span>
                    {['L', 'I', 'E', 'S'].map((ch, i) => (
                      <span key={`l${i}`} className="comics-title-letter" style={{ '--l': i + 4 } as React.CSSProperties} aria-hidden="true">{ch}</span>
                    ))}
                  </h2>
                  <div className="comics-title-rule h-0.5 w-20 bg-destructive" />
                  <p className="comics-title-sub max-w-sm text-center font-body text-sm text-canvas-base/85 sm:text-base">
                    A psychological manga of deception, betrayal and redemption
                  </p>
                </div>
                {phoneStack && (
                  <Button variant="ghost" className={`comics-phone-swipe comics-title-swipe ${currentSection === 1 && shrineSceneActive ? 'is-visible' : ''}`} tabIndex={currentSection === 1 ? 0 : -1} onClick={event => { event.stopPropagation(); if (currentSection !== 1) return; if (isTransitioning) pendingTitleAdvanceRef.current = true; else advanceOpeningRef.current?.(); }}>
                    <span>Swipe for more</span><ArrowDown size={16} strokeWidth={1.25} aria-hidden="true" />
                  </Button>
                )}
                </div>

                <div className="comics-sky-half comics-sky-lower">
                  {(() => {
                    const blurb = (<>
                      <h3 className="comics-story-title">God of Lies</h3>
                      <div className="comics-story-rule" />
                      <p className="comics-story-description">{renderBlurbSegments(blurbMain)}</p>
                      <p className="comics-story-teaser">A supernatural psychological manga packed with twists and reversals.</p>
                      <p className="comics-story-format">Manga • Webtoon</p>
                    </>);
                    return phoneStack
                      ? <ComicsPhoneStack comics={smallShelfComics} open={currentSection === 2}>{blurb}</ComicsPhoneStack>
                      : <ComicsLowerSlideshow comics={smallShelfComics} panorama={comicsSeoulSkyline} open={currentSection === 2} onScreenChange={handleLowerScreenChange}>{blurb}</ComicsLowerSlideshow>;
                  })()}
                </div>
              </div>
              </>
              )}

              {/* DESKTOP VIGNETTES LAYOUT - only large screens */}
              {!showPopUpScene && <div className="w-full h-full hidden lg:flex items-center px-4 sm:px-6 lg:px-8">
                
              {/* LEFT SIDE - Many Faces character collage (full height) */}
                <div 
                  className={`w-[40%] h-full flex items-center justify-center ${isWidescreen ? 'py-8 pt-16' : 'py-6'}`}
                  style={{
                    transform: `translateX(${currentSection >= 1 ? (currentSection >= 2 ? -150 * sectionProgress : 0) : -100}%)`,
                    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                <div className="relative h-full">
                  <img 
                    src={vignetteManyFaces}
                    alt="The many faces - God of Lies"
                    className="h-full w-auto object-contain"
                    style={{ maxHeight: isWidescreen ? 'calc(100vh - 80px)' : 'calc(100vh - 120px)' }}
                    width={1280}
                    height={1600}
                    loading="eager"
                    decoding="async"
                  />
                  {/* MANGA • WEBTOON label overlaid at bottom of left vignette */}
                  <div 
                    className="absolute bottom-20 left-8 right-0 flex justify-center"
                  >
                    <p 
                      className="text-[11px] sm:text-[12px] text-white uppercase px-3 py-1"
                      style={{ 
                        fontFamily: 'Playfair Display, Didot, "Bodoni MT", Georgia, serif',
                        fontWeight: 700,
                        letterSpacing: '0.25em',
                        textShadow: '0 1px 2px rgba(0,0,0,1), 0 2px 6px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.4)',
                        fontStyle: 'normal'
                      }}
                    >
                      MANGA <span className="mx-1.5 opacity-80" style={{ fontSize: '0.55em' }}>◆</span> WEBTOON
                    </p>
                  </div>
                </div>
                </div>
                
                {/* CENTER - Summary text with distinct vertical GOD OF LIES title */}
                <div 
                  className="w-[14%] h-full flex items-center justify-center px-2"
                  style={{
                    opacity: currentSection === 1 ? 1 : 0,
                    transform: `scale(${currentSection === 1 ? 1 : 0.8})`,
                    transition: 'opacity 0.5s ease-out 0.2s, transform 0.5s ease-out 0.2s'
                  }}
                >
                  <div className="text-center flex flex-col items-center justify-center h-full py-8">
                    <p 
                      className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-slate-500 mb-4"
                      style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
                    >
                      Featured
                    </p>
                    
                    {/* Vertical GOD OF LIES with distinct font */}
                    <div className="flex flex-col items-center gap-3 sm:gap-4 lg:gap-5 my-2">
                      <span 
                        className="text-2xl sm:text-3xl lg:text-5xl text-slate-900"
                        style={{ 
                          fontFamily: 'Playfair Display, Georgia, serif',
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          lineHeight: 1
                        }}
                      >
                        GOD
                      </span>
                      <span 
                        className="text-base sm:text-lg lg:text-2xl text-slate-600 italic"
                        style={{ 
                          fontFamily: 'Playfair Display, Georgia, serif',
                          fontWeight: 400,
                          letterSpacing: '0.2em',
                          lineHeight: 1
                        }}
                      >
                        of
                      </span>
                      <span 
                        className="text-2xl sm:text-3xl lg:text-5xl text-slate-900"
                        style={{ 
                          fontFamily: 'Playfair Display, Georgia, serif',
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          lineHeight: 1
                        }}
                      >
                        LIES
                      </span>
                    </div>
                    
                    <div className="w-8 sm:w-12 h-0.5 sm:h-1 bg-red-600 mx-auto my-3" />
                    <p 
                      className="text-[9px] sm:text-[11px] text-slate-600 leading-relaxed mb-2"
                      style={{ fontFamily: 'Georgia, serif' }}
                    >
                      A psychological manga of deception, betrayal and redemption
                    </p>
                    <p 
                      className="text-[8px] sm:text-[10px] text-blue-700 uppercase tracking-[0.15em]"
                      style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
                    >
                      New <span className="mx-1">•</span> 2026
                    </p>
                  </div>
                </div>
                
                {/* RIGHT SIDE - Two images stacked (apartments top, boardgame bottom) */}
                <div 
                  className={`w-[46%] h-full flex flex-col gap-2 sm:gap-3 ${isWidescreen ? 'py-6 pt-24' : 'py-6 pt-20'}`}
                  style={{
                    transform: `translateX(${currentSection >= 1 ? (currentSection >= 2 ? 150 * sectionProgress : 0) : 100}%)`,
                    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  {/* Top right - Apartments */}
                  <div className="flex-1 flex items-end justify-center overflow-hidden">
                    <img 
                      src={vignetteApartments}
                      alt="The neighborhood - God of Lies"
                      className="w-auto h-full object-contain"
                      style={{ maxHeight: isWidescreen ? '40vh' : '42vh' }}
                      width={1280}
                      height={1600}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                  {/* Bottom right - Boardgame (slightly larger to match top) */}
                  <div className="flex-1 flex items-start justify-center overflow-hidden">
                    <img 
                      src={vignetteBoardgame}
                      alt="Family moments - God of Lies"
                      className="w-auto h-full object-contain"
                      style={{ maxHeight: isWidescreen ? '42vh' : '44vh' }}
                      width={1280}
                      height={1600}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>}
              
              {/* MOBILE + SMALL IPAD VIGNETTES LAYOUT - Full screen image with overlaid text */}
              {!showPopUpScene && <div className="w-full h-full flex lg:hidden items-center justify-center relative">
                {/* Full page Many Faces image with padding */}
                <div 
                  className="absolute inset-0 flex items-center justify-center p-6"
                  style={{
                    opacity: currentSection >= 1 ? 1 : 0,
                    transform: `scale(${currentSection >= 1 ? 1 : 0.9})`,
                    transition: 'opacity 0.6s ease-out, transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <img 
                    src={godOfLiesCover}
                    alt="God of Lies comic cover"
                    className="comics-god-cover-mobile"
                    width={1024}
                    height={1536}
                    loading="eager"
                    decoding="async"
                  />
                </div>
                
                {/* Overlaid text at bottom */}
                <div 
                  className="absolute bottom-0 left-0 right-0 px-4 pb-16 pt-20"
                  style={{
                    background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.6) 50%, transparent 100%)',
                    opacity: currentSection === 1 ? 1 : 0,
                    transform: `translateY(${currentSection === 1 ? 0 : 30}px)`,
                    transition: 'opacity 0.5s ease-out 0.3s, transform 0.5s ease-out 0.3s'
                  }}
                >
                  <div className="text-center">
                    <p 
                      className="text-[10px] uppercase tracking-[0.3em] text-white/70 mb-2"
                      style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
                    >
                      Featured
                    </p>
                    
                    {/* Horizontal GOD OF LIES for mobile overlay */}
                    <h2 
                      className="text-3xl text-white mb-2"
                      style={{ 
                        fontFamily: 'Playfair Display, Georgia, serif',
                        fontWeight: 700,
                        letterSpacing: '0.1em'
                      }}
                    >
                      GOD <span className="italic font-normal text-xl">of</span> LIES
                    </h2>
                    
                    <div className="w-16 h-0.5 bg-red-500 mx-auto my-2" />
                    <p 
                      className="text-[11px] text-white/80 leading-relaxed mb-1"
                      style={{ fontFamily: 'Georgia, serif' }}
                    >
                      A psychological manga of deception, betrayal and redemption
                    </p>
                    <p 
                      className="text-[9px] text-blue-300 uppercase tracking-[0.15em]"
                      style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
                    >
                      New <span className="mx-1">•</span> 2026
                    </p>
                  </div>
                </div>
              </div>}
            </section>

            {/* SECTION 2: CREAM SCREEN - Street scene with description (LAST DISSOLVE SECTION) */}
            <section 
              className="absolute inset-0"
              style={{ 
                opacity: showPopUpScene ? 0 : creamOpacity,
                visibility: showPopUpScene ? 'hidden' : undefined,
                pointerEvents: creamVisible && !showPopUpScene ? 'auto' : 'none',
                background: 'linear-gradient(to bottom, #f5f0e1, #e8e0cc)',
                transition: 'opacity 0.5s ease-out'
              }}
            >
              <div className={`w-full h-full flex items-center justify-center px-4 sm:px-6 ${isWidescreen ? 'pt-8' : ''}`}>
                <div className={`w-full max-w-6xl flex flex-col lg:flex-row items-center ${isWidescreen ? 'gap-12 lg:gap-16' : 'gap-6 lg:gap-8'}`}>
                  
                  {/* Main Image - Slides in from LEFT */}
                  <div 
                    className="lg:w-1/2 flex justify-center"
                    style={{
                      transform: `translateX(${currentSection >= 2 ? 0 : -100}%)`,
                      opacity: currentSection >= 2 ? 1 : 0,
                      transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s ease-out'
                    }}
                  >
                    <div 
                      className="relative cursor-pointer group"
                      onClick={() => setZoomedImage({ src: godOfLiesStreetScene, alt: 'The Masked Figure' })}
                    >
                      <img 
                        src={godOfLiesStreetScene}
                        alt="The Masked Figure following"
                        className="max-h-[65vh] object-contain shadow-xl transition-transform duration-300 group-hover:scale-[1.02]"
                        width={2560}
                        height={1600}
                        loading="eager"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                        <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm">Click to enlarge</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Text Content - Slides in from RIGHT */}
                  <div 
                    className="lg:w-1/2"
                    style={{
                      transform: `translateX(${currentSection >= 2 ? 0 : 100}%)`,
                      opacity: currentSection >= 2 ? 1 : 0,
                      transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s, opacity 0.5s ease-out 0.1s'
                    }}
                  >
                    {/* Magazine-style title header */}
                    <div className="mb-2 sm:mb-4 lg:mb-6">
                      <h2 
                        className="text-[1.4rem] sm:text-3xl lg:text-4xl text-slate-800 mb-1.5 sm:mb-3"
                        style={{ 
                          fontFamily: 'Playfair Display, Georgia, serif',
                          fontWeight: 700,
                          letterSpacing: '0.08em'
                        }}
                      >
                        GOD <span className="italic font-normal text-[1.1rem] sm:text-xl lg:text-2xl">of</span> LIES
                      </h2>
                      <div className="w-full h-0.5 bg-red-600" />
                    </div>
                    
                    <p 
                      className="text-slate-700 text-[0.8rem] sm:text-base lg:text-lg leading-relaxed first-letter:text-[2rem] sm:first-letter:text-5xl lg:first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-1.5 sm:first-letter:mr-3 lg:first-letter:mr-3 first-letter:text-amber-800"
                      style={{ fontFamily: 'Georgia, serif' }}
                    >
                      Con-man <em>Yi Chang-Min</em> has had to lie and cheat to get by his whole life. Even his landlady—and the young woman who has just moved in with them—have no idea what he does for a living. But while impersonating a shaman for a bereaved couple, he inadvertently raises <em>Seok-seol</em>, the god of lies. As he struggles to rid himself of his less-than-divine companion, <em>Chang-min</em> realises that having a deity of illusion at his beck and call may not be the worst thing for someone who makes his living deceiving others...
                    </p>
                    <p 
                      className="text-slate-700 text-[0.8rem] sm:text-base lg:text-lg leading-relaxed mt-1.5 sm:mt-4 lg:mt-5 hidden sm:block"
                      style={{ fontFamily: 'Georgia, serif' }}
                    >
                      A supernatural psychological manga packed with twists and reversals.
                    </p>
                    <p 
                      className="text-amber-800 text-[11px] sm:text-sm uppercase tracking-widest mt-1.5 sm:mt-4 lg:mt-5"
                      style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
                    >
                      Manga • Webtoon • 2026
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Scroll hint at bottom of cream section */}
              <div 
                className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-amber-800/60 animate-bounce"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12l7 7 7-7"/>
                </svg>
              </div>
            </section>

            {/* Pendragon is now ONLY in scrollable content - dissolves from Cream, then scrolls */}

          </div>
        )}

        {/* SCROLLABLE CONTENT - Pendragon sits behind pinned container, revealed when scroll unlocks */}
        {!showPopUpScene && <div 
          ref={scrollableContentRef}
          className="mt-16 max-sm:mt-[4.5rem]"
        >
          {/* Pendragon - the ONLY instance, sits behind pinned dissolve container */}
          <section 
            className="relative w-full overflow-hidden cursor-pointer"
            onClick={() => setPendragonCaptionVisible(!pendragonCaptionVisible)}
          >
            {/* Desktop image - widescreen shows full image without cropping */}
            <img 
              src={surnamePendragonBanner}
              alt="Surname Pendragon"
              className={`hidden lg:block w-full ${isWidescreen ? 'h-auto object-contain' : 'h-[calc(100vh-64px)] object-cover'}`}
              style={{ objectPosition: isWidescreen ? undefined : 'center 20%' }}
              width={2560}
              height={960}
              loading="eager"
              decoding="async"
            />
            {/* Mobile + small iPad image - full width, top edge aligned with header bottom */}
            <img 
              src={surnamePendragonMobile}
              alt="Surname Pendragon"
              className="lg:hidden w-full h-auto object-contain block"
              width={800}
              height={1200}
              loading="eager"
              decoding="async"
            />
            {/* Gradient overlay - desktop only */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent hidden lg:block" />
            {/* Small iPad portrait: Caption overlay at bottom-left of image - no black box */}
            <div 
              className="absolute left-4 bottom-4 max-w-xs hidden sm:block lg:hidden"
              style={{
                textShadow: '0 2px 8px rgba(0,0,0,0.8), 0 1px 3px rgba(0,0,0,0.6)'
              }}
            >
              <h4 
                className="text-white/95 text-sm uppercase tracking-[0.25em] mb-1"
                style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
              >
                Screenplay Adaptation
              </h4>
              <h3 
                className="text-white text-2xl md:text-3xl font-light mb-1.5 tracking-wide"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Surname Pendragon
              </h3>
              <p 
                className="text-white/85 text-base md:text-lg leading-relaxed mb-2"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                A modern retelling of Arthurian legend. Invoking a very British mysticism, this high concept drama fuses 60s retro-future espionage with contemporary fantasy.
              </p>
              <p 
                className="text-white/85 text-base md:text-lg leading-relaxed mb-2"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Starting his new job at <em>Camelot Enterprises</em>, Arthur Drake has never cared much for career—or adventure—but that's about to change. After misplacing a set of sensitive documents and a chance encounter with a deranged homeless man, he is drawn into a bizarre netherworld and a legacy he'd rather avoid.
              </p>
              <p 
                className="text-white/70 text-xs uppercase tracking-widest"
                style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
              >
                Feature Film • Drama • In Development
              </p>
            </div>
            {/* Caption - positioned at bottom-left of image on DESKTOP ONLY */}
            <div 
              className="absolute left-12 max-w-sm transition-all duration-500 bottom-16 hidden lg:block"
              style={{
                opacity: pendragonCaptionVisible ? 1 : 0,
                transform: pendragonCaptionVisible ? 'translateX(0)' : 'translateX(-20px)',
                pointerEvents: pendragonCaptionVisible ? 'auto' : 'none'
              }}
            >
              <h4 
                className="text-white/90 text-base uppercase tracking-[0.3em] mb-3"
                style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
              >
                Screenplay Adaptation
              </h4>
              <h3 
                className="text-white text-3xl font-light mb-3 tracking-wide"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Surname Pendragon
              </h3>
              <p 
                className="text-white/70 text-base leading-relaxed mb-4"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                A modern retelling of Arthurian legend. Invoking a very British mysticism, this high concept drama fuses 60s retro-future espionage with contemporary fantasy.
              </p>
              <p 
                className="text-white/70 text-base leading-relaxed mb-4"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Starting his new job at <em>Camelot Enterprises</em>, Arthur Drake has never cared much for career—or adventure—but that's about to change. After misplacing a set of sensitive documents and a chance encounter with a deranged homeless man, he is drawn into a bizarre netherworld and a legacy he'd rather avoid.
              </p>
              <p 
                className="text-white/50 text-sm uppercase tracking-widest"
                style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
              >
                Feature Film • Drama • In Development
              </p>
            </div>
          </section>

          {/* Mobile phone ONLY Caption Panel - black background between Pendragon and Stories */}
          <section className="bg-black py-8 px-6 sm:hidden">
            <div className="max-w-md">
              <h4 
                className="text-white/90 text-sm uppercase tracking-[0.3em] mb-2"
                style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
              >
                Screenplay Adaptation
              </h4>
              <h3 
                className="text-white text-xl font-light mb-2 tracking-wide"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Surname Pendragon
              </h3>
              <p 
                className="text-white/70 text-sm leading-relaxed mb-3"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                A modern retelling of Arthurian legend. Invoking a very British mysticism, this high concept drama fuses 60s retro-future espionage with contemporary fantasy.
              </p>
              <p 
                className="text-white/70 text-sm leading-relaxed mb-3"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                Starting his new job at <em>Camelot Enterprises</em>, Arthur Drake has never cared much for career—or adventure—but that's about to change. After misplacing a set of sensitive documents and a chance encounter with a deranged homeless man, he is drawn into a bizarre netherworld and a legacy he'd rather avoid.
              </p>
              <p 
                className="text-white/50 text-xs uppercase tracking-widest"
                style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }}
              >
                Feature Film • Drama • In Development
              </p>
            </div>
          </section>

          {/* Stories Waiting to be Told - appears as Pendragon scrolls away */}
          <section ref={storiesSectionRef as React.RefObject<HTMLElement>} className="text-center py-16 sm:py-24 bg-white">
            <ScrollScale 
              initialScale={1.3} 
              finalScale={1} 
              initialBlur={3}
              className="text-center"
            >
              <h2 
                className="font-serif text-3xl sm:text-5xl lg:text-6xl text-black/80 italic leading-tight mb-6"
              >
                "Stories waiting to be told..."
              </h2>
              <div className="w-24 h-1 bg-amber-800 mx-auto rounded-full mb-2" />
              <div className="w-16 h-0.5 bg-amber-800/60 mx-auto rounded-full" />
            </ScrollScale>
          </section>

          {/* Forthcoming Comics Grid */}
          <section className="pb-4 sm:pb-8 lg:pb-24 px-4 sm:px-8 lg:px-6 bg-white relative">
            {topSectionsLoaded && (
              <div 
                ref={row1Ref}
                data-row="row1"
                className={`transition-all duration-700 ${
                  visibleRows.has('row1') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 xs:gap-4 sm:gap-5 lg:gap-6 max-w-4xl mx-auto">
                  {smallShelfComics.map((comic, index) => (
                    <div 
                      key={comic.title} 
                      className={`cursor-pointer overflow-visible ${
                        visibleRows.has('row1') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                      }`}
                      style={{ 
                        transition: 'opacity 0.7s ease, transform 0.7s ease',
                        transitionDelay: visibleRows.has('row1') ? `${index * 200}ms` : '0ms' 
                      }}
                      onClick={() => handleComicClick(comic)}
                    >
                      <img 
                        src={comic.cover}
                        alt={`${comic.title} comic cover`}
                        className="w-full shadow-lg transition-transform duration-200 ease-out hover:scale-[1.02] xs:hover:scale-[1.03] sm:hover:scale-105"
                        width={640}
                        height={960}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div ref={row2Ref} data-row="row2" className="hidden" />
          </section>
        </div>}
      </main>
      
      {!showPopUpScene && <Footer 
        variant="dark" 
        className={`mt-8 max-sm:mt-6 overflow-visible ${isScrollLocked ? 'hidden' : ''}`}
        beforeFooter={
          showFooterCharacter ? (
            <img 
              src={comicsFooterCharacter}
              alt="Comics mascot"
              className="absolute w-auto pointer-events-none z-10"
              style={{
                height: '8.5cm',
                bottom: '100%',
                right: '-10px'
              }}
              width={300}
              height={400}
              loading="lazy"
              decoding="async"
            />
          ) : null
        }
      />}

      {/* Comic Detail Modal - only renders when image is decoded and ready */}
      {selectedComic && modalReady && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 max-sm:p-4 cursor-pointer"
          onClick={handleCloseModal}
        >
          <div 
            className={`bg-white rounded-lg shadow-2xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 max-sm:gap-5 max-sm:max-h-[90vh] max-sm:overflow-y-auto animate-scale-in cursor-default ${
              isWidescreen 
                ? 'max-w-4xl max-h-[85vh] p-10' 
                : 'max-w-5xl p-8 max-sm:p-5'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-center max-sm:max-h-[40vh] ${
              isWidescreen ? 'max-h-[70vh]' : ''
            }`}>
              <img 
                src={selectedComic.cover}
                alt={`${selectedComic.title} comic cover`}
                className={`w-full shadow-xl max-sm:max-h-full max-sm:object-contain ${
                  isWidescreen 
                    ? 'max-w-sm max-h-[65vh] object-contain' 
                    : 'max-w-md'
                }`}
                width={640}
                height={960}
              />
            </div>
            <div className="flex flex-col justify-center">
              <h3 
                className="text-3xl md:text-4xl text-neutral-700 mb-5 max-sm:text-2xl tracking-wide"
                style={{ 
                  fontFamily: 'Georgia, Times New Roman, serif',
                  fontWeight: 400,
                  letterSpacing: '0.02em'
                }}
              >
                {selectedComic.title === "Gods!" ? "GODS!" : selectedComic.title}
              </h3>
              <p 
                className="text-neutral-600 text-sm md:text-base leading-relaxed max-sm:text-sm"
                style={{
                  fontFamily: 'Georgia, serif',
                  lineHeight: 1.7
                }}
              >
                {selectedComic.description}
              </p>
              {/* Close button - only visible on mobile phones */}
              <button
                onClick={handleCloseModal}
                className="hidden max-sm:block mt-6 text-neutral-500 text-sm italic self-center hover:text-neutral-700 transition-colors"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-6 cursor-pointer"
          onClick={() => setZoomedImage(null)}
        >
          <img 
            src={zoomedImage.src}
            alt={zoomedImage.alt}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default Comics;
