let archiveData = [];
let currentPage = 1;
const archiveTableQuery = window.matchMedia("(min-width: 53.75em)");
let itemsPerPage = archiveTableQuery.matches ? 8 : 4;

archiveTableQuery.addEventListener("change", (event) => {
  const firstItemIndex = (currentPage - 1) * itemsPerPage;
  itemsPerPage = event.matches ? 8 : 4;
  currentPage = Math.floor(firstItemIndex / itemsPerPage) + 1;
  const bookmark = document.getElementById("archive-list-bookmark");
  if (bookmark) bookmark.style.minHeight = "";
  if (archiveData.length) renderArchive();
});

const CLS_TABLE_ROW = "archive-table-row";
const CLS_CELL_BASE = "archive-table-cell";
const CLS_CELL_TITLE = "archive-table-cell archive-table-cell--title";
const CLS_CELL_SHARE = "archive-table-cell archive-table-cell--share";

const CLS_MOBILE_CARD = "archive-mobile-card";
const CLS_MOBILE_BADGE = "archive-mobile-card__badge";
const CLS_MOBILE_SUB = "archive-mobile-card__details";

const CLS_BTN_ACTIVE = "archive-page-button archive-page-button--current";
const CLS_BTN_DEFAULT = "archive-page-button";
const CLS_BTN_ICON_DISABLED = "archive-page-button archive-page-button--disabled";
const CLS_BTN_ICON_ACTIVE = "archive-page-button archive-page-button--icon";

async function loadArchiveData() {
  try {
    const response = await fetch("/assets/data/archive.json");
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    archiveData = await response.json();
    renderArchive();
  } catch (error) {
    console.error("Failed to load archive data:", error);
  }
}

function renderArchive() {
  const tbody = document.getElementById("archive-table-body");
  const mobileList = document.getElementById("archive-mobile-list");
  const paginationInfo = document.getElementById("pagination-info");
  const paginationButtons = document.getElementById("pagination-buttons");

  if (!tbody) return;

  const totalPages = Math.ceil(archiveData.length / itemsPerPage);
  if (currentPage > totalPages) currentPage = totalPages || 1;

  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const currentItems = archiveData.slice(startIdx, endIdx);
  const firstItem = archiveData.length === 0 ? 0 : startIdx + 1;
  const lastItem = Math.min(endIdx, archiveData.length);

  tbody.innerHTML = currentItems
    .map(
      (item) => `
        <tr class="${CLS_TABLE_ROW}">
          <td class="${CLS_CELL_TITLE}">${item.title}</td>
          <td class="${CLS_CELL_BASE}">${item.period}</td>
          <td class="${CLS_CELL_BASE}">${item.role}</td>
          <td class="${CLS_CELL_BASE}">${item.tech}</td>
          <td class="${CLS_CELL_SHARE}">${item.share}</td>
        </tr>
    `,
    )
    .join("");

  mobileList.innerHTML = currentItems
    .map(
      (item) => `
        <div class="${CLS_MOBILE_CARD}">
          <div class="archive-mobile-card__header">
            <span class="archive-mobile-card__title">${item.title}</span>
            <span class="${CLS_MOBILE_BADGE}">${item.share}</span>
          </div>
          <div class="archive-mobile-card__meta">${item.period} | ${item.role}</div>
          <div class="${CLS_MOBILE_SUB}">기술환경: ${item.tech}</div>
        </div>
    `,
    )
    .join("");

  paginationInfo.textContent = `Showing ${firstItem}-${lastItem} of ${archiveData.length} projects`;

  let buttonsHTML = `
    <div class="pagination-arrow-group">
    <button onclick="changePage(1)" aria-label="첫 페이지" ${currentPage === 1 ? `disabled class="pagination-page pagination-icon-button ${CLS_BTN_ICON_DISABLED}"` : `class="pagination-page pagination-icon-button ${CLS_BTN_ICON_ACTIVE}"`}>
      <svg aria-hidden="true" class="pagination-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 18l-6-6 6-6M12 18L6 12l6-6"></path></svg>
    </button>
    <button onclick="changePage(${currentPage - 1})" aria-label="이전 페이지" ${currentPage === 1 ? `disabled class="pagination-page pagination-icon-button ${CLS_BTN_ICON_DISABLED}"` : `class="pagination-page pagination-icon-button ${CLS_BTN_ICON_ACTIVE}"`}>
      <svg aria-hidden="true" class="pagination-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 18l-6-6 6-6"></path></svg>
    </button>
    </div>
    `;

  buttonsHTML += `
    <label class="pagination-mobile-position">
      <input type="number" min="1" max="${totalPages}" value="${currentPage}" aria-label="페이지 번호 입력" onchange="changePageFromInput(this)" onkeydown="if(event.key === 'Enter'){event.preventDefault();changePageFromInput(this)}">
      <span>/ ${totalPages}</span>
    </label>
    `;

  for (let i = 1; i <= totalPages; i++) {
    buttonsHTML += `
      <button onclick="changePage(${i})" class="pagination-page ${i === currentPage ? `pagination-current ${CLS_BTN_ACTIVE}` : CLS_BTN_DEFAULT}" ${i === currentPage ? 'aria-current="page"' : ""}>${i}</button>
    `;
  }

  buttonsHTML += `
    <div class="pagination-arrow-group">
    <button onclick="changePage(${currentPage + 1})" aria-label="다음 페이지" ${currentPage === totalPages ? `disabled class="pagination-page pagination-icon-button ${CLS_BTN_ICON_DISABLED}"` : `class="pagination-page pagination-icon-button ${CLS_BTN_ICON_ACTIVE}"`}>
      <svg aria-hidden="true" class="pagination-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 6l6 6-6 6"></path></svg>
    </button>
    <button onclick="changePage(${totalPages})" aria-label="마지막 페이지" ${currentPage === totalPages ? `disabled class="pagination-page pagination-icon-button ${CLS_BTN_ICON_DISABLED}"` : `class="pagination-page pagination-icon-button ${CLS_BTN_ICON_ACTIVE}"`}>
      <svg aria-hidden="true" class="pagination-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 6l6 6-6 6M12 6l6 6-6 6"></path></svg>
    </button>
    </div>
    `;

  paginationButtons.innerHTML = buttonsHTML;
}

function changePageFromInput(input) {
  const page = input.valueAsNumber;
  const totalPages = Math.ceil(archiveData.length / itemsPerPage);

  if (!Number.isInteger(page) || page < 1 || page > totalPages) {
    input.value = currentPage;
    return;
  }

  const restoreFocus = document.activeElement === input;
  changePage(page, true);
  if (restoreFocus) {
    document.querySelector(".pagination-mobile-position input")?.focus({ preventScroll: true });
  }
}

function changePage(page, preserveScrollPosition = false) {
  const totalPages = Math.ceil(archiveData.length / itemsPerPage);
  if (page < 1 || page > totalPages) return;

  const scrollPosition = window.scrollY;
  const scrollLeft = window.scrollX;
  const bookmark = document.getElementById("archive-list-bookmark");
  if (bookmark) {
    // Keep a shorter final page from shrinking the document and shifting the viewport.
    bookmark.style.minHeight = preserveScrollPosition
      ? `${bookmark.getBoundingClientRect().height}px`
      : "";
  }
  currentPage = page;
  renderArchive();

  if (preserveScrollPosition) {
    window.scrollTo({ left: scrollLeft, top: scrollPosition, behavior: "instant" });
    return;
  }

  if (bookmark) {
    const header = document.querySelector("header");
    const headerOffset = header ? header.getBoundingClientRect().height : 0;
    const bookmarkTop = bookmark.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo(window.scrollX, bookmarkTop);
    return;
  }

  window.scrollTo(window.scrollX, scrollPosition);
}

function initializeMobileNavigation() {
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileNavigation = document.getElementById("mobile-navigation");
  const header = document.querySelector("header");

  if (!menuToggle || !mobileNavigation || !header) return;

  const closeMenu = (restoreFocus = false) => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "메뉴 열기");
    mobileNavigation.hidden = true;
    if (restoreFocus) menuToggle.focus();
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "메뉴 열기" : "메뉴 닫기");
    mobileNavigation.hidden = isExpanded;
  });

  mobileNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (menuToggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu(true);
    }
  });

  window.matchMedia("(min-width: 53.75em)").addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });
}

function initializeProjectsCarousel() {
  const carousel = document.querySelector(".projects-card-list");
  if (!carousel) return;

  let touchStart = null;

  carousel.addEventListener(
    "touchstart",
    (event) => {
      if (!window.matchMedia("(max-width: 42.5em)").matches || event.touches.length !== 1) {
        touchStart = null;
        return;
      }

      const touch = event.changedTouches[0];
      if (!touch) return;

      const carouselLeft = carousel.getBoundingClientRect().left;
      const cards = [...carousel.children];
      if (cards.length === 0) return;

      const startIndex = cards.reduce((closestIndex, card, index) => {
        const closestCard = cards[closestIndex];
        return Math.abs(card.getBoundingClientRect().left - carouselLeft) <
          Math.abs(closestCard.getBoundingClientRect().left - carouselLeft)
          ? index
          : closestIndex;
      }, 0);

      touchStart = {
        identifier: touch.identifier,
        x: touch.clientX,
        y: touch.clientY,
        index: startIndex,
      };
    },
    { passive: true },
  );

  carousel.addEventListener(
    "touchend",
    (event) => {
      if (!touchStart || !window.matchMedia("(max-width: 42.5em)").matches) return;

      const touch = [...event.changedTouches].find(
        ({ identifier }) => identifier === touchStart.identifier,
      );
      if (!touch) return;

      const start = touchStart;
      touchStart = null;
      const swipeDistance = start.x - touch.clientX;
      const verticalDistance = start.y - touch.clientY;
      if (Math.abs(swipeDistance) < 40 || Math.abs(swipeDistance) <= Math.abs(verticalDistance)) return;

      const cards = [...carousel.children];
      if (cards.length === 0) return;
      const nextIndex = Math.max(
        0,
        Math.min(cards.length - 1, start.index + (swipeDistance > 0 ? 1 : -1)),
      );
      const carouselLeft = carousel.getBoundingClientRect().left;
      const cardLeft = cards[nextIndex].getBoundingClientRect().left;

      carousel.scrollTo({
        left: carousel.scrollLeft + cardLeft - carouselLeft,
        behavior: "smooth",
      });
    },
    { passive: true },
  );

  carousel.addEventListener("touchcancel", () => {
    touchStart = null;
  }, { passive: true });
}

function initializeSectionMotion() {
  const { gsap, ScrollToPlugin } = window;
  if (!gsap || !ScrollToPlugin) return;

  const sections = [...document.querySelectorAll("main > section[id]")];
  const header = document.querySelector("header");
  const navigationLinks = header.querySelectorAll('nav a[href^="#"]');
  const root = document.documentElement;
  const wheelQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const controls = "button, input, select, textarea, [contenteditable]:not([contenteditable='false'])";
  gsap.registerPlugin(ScrollToPlugin);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const listeners = new AbortController();
    const { signal } = listeners;
    const edgeTolerance = 2;
    let activeSection;
    let transition;
    let frame = 0;
    let lastWheelAt = -Infinity;
    let wheelPaging = false;

    root.classList.add("has-section-motion");

    function revealSection(section) {
      activeSection = section;

      navigationLinks.forEach((link) => {
        if (link.hash === "#" + section.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    function updateSection() {
      frame = 0;
      const viewportHeight = root.clientHeight;
      const section = sections.findLast((item) => item.getBoundingClientRect().top <= viewportHeight / 2);
      if (section && section !== activeSection) revealSection(section);
    }

    function queueSectionUpdate() {
      if (!frame) frame = requestAnimationFrame(updateSection);
    }

    function scrollToPosition(top, onComplete) {
      transition?.kill();
      transition = gsap.to(window, {
        scrollTo: { y: top, autoKill: true },
        duration: 0.8,
        ease: "power3.inOut",
        onComplete,
      });
    }

    function pageScroll(event, direction, distance) {
      if (transition?.isActive() || (event.type === "wheel" && wheelPaging)) {
        event.preventDefault();
        return;
      }

      const scrollY = window.scrollY;
      const viewportHeight = root.clientHeight;
      const maxScroll = root.scrollHeight - viewportHeight;
      const bounds = sections.map((section) => section.getBoundingClientRect());
      const index = Math.max(0, bounds.findLastIndex(({ top }) => top <= edgeTolerance));
      const { top, bottom } = bounds[index];
      const atFooter = index === sections.length - 1 && bottom < viewportHeight - edgeTolerance;
      const room = direction > 0 ? bottom - viewportHeight : -top;

      // Let long sections scroll normally and stop at their edge before paging.
      if (!atFooter && room > edgeTolerance) {
        if (distance >= room) {
          event.preventDefault();
          window.scrollTo(0, scrollY + direction * room);
        }
        return;
      }

      const adjacent = bounds[index + direction];
      let destination = direction > 0 ? maxScroll : 0;
      if (atFooter && direction < 0) {
        destination = scrollY + Math.max(top, bottom - viewportHeight);
      } else if (adjacent) {
        const edge = direction > 0 ? adjacent.top : Math.max(adjacent.top, adjacent.bottom - viewportHeight);
        destination = scrollY + edge;
      }

      destination = gsap.utils.clamp(0, maxScroll, destination);
      if (Math.abs(destination - scrollY) <= edgeTolerance) return;

      event.preventDefault();
      if (event.type === "wheel") wheelPaging = true;
      scrollToPosition(destination);
    }

    window.addEventListener("wheel", (event) => {
      if (!wheelQuery.matches || !event.cancelable || event.defaultPrevented || event.ctrlKey ||
          event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
          event.target.closest(controls)) return;

      const now = performance.now();
      if (now - lastWheelAt > 180) wheelPaging = false;
      lastWheelAt = now;
      const unit = [1, 16, root.clientHeight][event.deltaMode] ?? 1;
      pageScroll(event, Math.sign(event.deltaY), Math.abs(event.deltaY) * unit);
    }, { passive: false, signal });

    document.addEventListener("keydown", (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          event.target.closest(controls + ", .mobile-navigation") ||
          (event.key === " " && event.target.closest("a"))) return;

      const direction = {
        ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, " ": event.shiftKey ? -1 : 1,
      }[event.key];
      if (direction !== 1 && direction !== -1) return;
      const distance = event.key.startsWith("Arrow") ? 40 : root.clientHeight * 0.875;
      pageScroll(event, direction, distance);
    }, { signal });

    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
          event.metaKey || event.shiftKey) return;

      const link = event.target.closest('a[href^="#"]');
      const section = link && sections.find((item) => link.hash === "#" + item.id);
      if (!section) return;

      event.preventDefault();
      if (window.location.hash !== link.hash) history.pushState(null, "", link.hash);
      const heading = section.querySelector("h1, h2");
      heading.tabIndex = -1;
      scrollToPosition(window.scrollY + section.getBoundingClientRect().top, () => {
        heading.focus({ preventScroll: true });
      });
    }, { signal });

    window.addEventListener("popstate", () => transition?.kill(), { signal });
    window.addEventListener("scroll", queueSectionUpdate, { passive: true, signal });
    window.addEventListener("resize", queueSectionUpdate, { signal });
    updateSection();

    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      transition?.kill();
      root.classList.remove("has-section-motion");
      navigationLinks.forEach((link) => link.removeAttribute("aria-current"));
    };
  });
}

function initializeContentMotion() {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const targetSelector = [
    "main h1",
    "main h2",
    "main h3",
    "main h4",
    "main h5",
    "main h6",
    "main > section p",
    "main > section .section-copy > span",
    "#hero .ui-inline-flex",
    "#hero .ui-flex-wrap",
    ".portfolio-card",
    "#archive-table-body > tr",
    "#archive-mobile-list > .archive-mobile-card",
    "#pagination-info",
    "#pagination-buttons .pagination-page:not(.pagination-icon-button)",
    ".pagination-mobile-position span",
    "#contact .character-layout > .ui-lg-col-span-7",
    "#contact .character-layout > .ui-lg-col-span-5",
  ].join(", ");
  const groupedTargetSelector = [
    ".portfolio-card",
    "#archive-table-body > tr",
    "#archive-mobile-list > .archive-mobile-card",
    "#contact .character-layout > .ui-lg-col-span-7",
    "#contact .character-layout > .ui-lg-col-span-5",
  ].join(", ");
  const excludedSelector = "h1,h2,h3,h4,h5,h6,img";
  const headingSelector = "main h1,main h2,main h3,main h4,main h5,main h6";
  const contactPanelSelector = "#contact .character-layout > .ui-lg-col-span-7, #contact .character-layout > .ui-lg-col-span-5";

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const sectionReveals = new Map();
    const revealedTargets = new WeakSet();
    const archiveList = document.getElementById("archive-list-bookmark");

    function isVisible(target) {
      return target.isConnected && target.getClientRects().length > 0 && target.textContent.trim();
    }

    function buildSectionGroups(items) {
      const groups = new Map();
      items.forEach((item) => {
        const section = item.closest("main > section");
        if (!groups.has(section)) groups.set(section, []);
        groups.get(section).push(item);
      });
      return groups;
    }

    function refreshReveals() {
      const targets = [...document.querySelectorAll(targetSelector)].filter((target) => {
        const isGroupedTarget = target.matches(groupedTargetSelector);
        const isContactPanel = target.matches(contactPanelSelector);
        return isVisible(target) &&
          (!target.closest(".portfolio-card") || target.matches(".portfolio-card")) &&
          (!target.closest("#contact .character-layout") || isContactPanel) &&
          (isGroupedTarget || target.matches(headingSelector) ||
            (!target.matches(excludedSelector) && !target.querySelector(excludedSelector)));
      });
      const groups = buildSectionGroups(targets);

      sectionReveals.forEach((entry, section) => {
        const nextItems = groups.get(section);
        const unchanged = nextItems && entry.items.length === nextItems.length &&
          entry.items.every((item, index) => item === nextItems[index]);
        if (unchanged) return;
        entry.tween?.scrollTrigger?.kill();
        entry.tween?.kill();
        sectionReveals.delete(section);
      });

      groups.forEach((items, section) => {
        if (sectionReveals.has(section)) return;
        const pendingItems = items.filter((item) => !revealedTargets.has(item));
        if (!pendingItems.length) {
          sectionReveals.set(section, { items, tween: null });
          return;
        }
        const tween = gsap.fromTo(pendingItems, {
          y: 40,
          opacity: 0,
        }, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          clearProps: "transform,opacity",
          onComplete: () => pendingItems.forEach((item) => revealedTargets.add(item)),
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            toggleActions: "play none none none",
            once: true,
          },
        });
        sectionReveals.set(section, { items, tween });
      });

      ScrollTrigger.refresh();
    }

    const archiveObserver = new MutationObserver(refreshReveals);
    if (archiveList) archiveObserver.observe(archiveList, { childList: true, subtree: true, characterData: true });
    window.addEventListener("resize", refreshReveals);
    refreshReveals();

    return () => {
      archiveObserver.disconnect();
      window.removeEventListener("resize", refreshReveals);
      sectionReveals.forEach(({ tween }) => {
        tween?.scrollTrigger?.kill();
        tween?.kill();
      });
    };
  });
}

function initializeGradientMotion() {
  const { gsap } = window;
  if (!gsap) return;

  gsap.matchMedia().add(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    () => {
      const cleanups = [];
      document.querySelectorAll("main > .hero-gradient, main > .line-gradient").forEach((section) => {
        // Reuse two tweens so pointer events do not create new animations.
        const xTo = gsap.quickTo(section, "--gradient-x", { duration: 0.55, ease: "power2.out" });
        const yTo = gsap.quickTo(section, "--gradient-y", { duration: 0.55, ease: "power2.out" });
        const followPointer = (event) => {
          if (event.pointerType === "touch") return;
          const bounds = section.getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          const x = gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width);
          const y = gsap.utils.clamp(0, 1, (event.clientY - bounds.top) / bounds.height);
          // Keep the highlight close to the center while following pointer movement.
          xTo(42 + x * 16);
          yTo(42 + y * 16);
        };
        const returnToCenter = () => {
          xTo(50);
          yTo(50);
        };
        section.addEventListener("pointermove", followPointer, { passive: true });
        section.addEventListener("pointerleave", returnToCenter);
        cleanups.push(() => {
          section.removeEventListener("pointermove", followPointer);
          section.removeEventListener("pointerleave", returnToCenter);
        });
      });
      // matchMedia also reverts the tweens and inline styles when preferences change.
      return () => cleanups.forEach((cleanup) => cleanup());
    },
  );
}

window.addEventListener("DOMContentLoaded", () => {
  initializeMobileNavigation();
  initializeProjectsCarousel();
  loadArchiveData();
  initializeGradientMotion();
  initializeSectionMotion();
  initializeContentMotion();
});
