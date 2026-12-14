(() => {
  "use strict";

  const menus = Array.from(document.querySelectorAll("details.global-explorations, details.global-mobile-menu"));
  if (!menus.length) return;

  function setMenuState(menu) {
    const summary = menu.querySelector("summary");
    if (!summary) return;
    summary.setAttribute("aria-expanded", String(menu.open));
    if (menu.classList.contains("global-mobile-menu")) {
      summary.setAttribute("aria-label", menu.open ? "Close navigation" : "Open navigation");
    }
  }

  function closeMenu(menu, restoreFocus = false) {
    if (!menu.open) return;
    menu.open = false;
    setMenuState(menu);
    if (restoreFocus) menu.querySelector("summary")?.focus();
  }

  menus.forEach((menu) => {
    setMenuState(menu);
    menu.addEventListener("toggle", () => {
      setMenuState(menu);
      if (!menu.open) return;
      menus.forEach((otherMenu) => {
        if (otherMenu !== menu) closeMenu(otherMenu);
      });
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu(menu));
    });
  });

  document.addEventListener("pointerdown", (event) => {
    menus.forEach((menu) => {
      if (!menu.contains(event.target)) closeMenu(menu);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openMenu = menus.find((menu) => menu.open);
    if (openMenu) closeMenu(openMenu, true);
  });
})();
