(() => {
  const one = (sel) => document.querySelector(sel);
  const all = (sel) => [...document.querySelectorAll(sel)];
  const mobile = window.matchMedia("(max-width: 780px)");
  const base = document.body.dataset.base;
  document.documentElement.classList.add("enhanced");

  const menu = one(".nav-toggle");
  const nav = one("#nav");
  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  }
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (nav.classList.contains("open") && !event.target.closest(".topbar")) setMenu(false);
  });
  mobile.addEventListener("change", () => setMenu(false));

  // Keep comparison choices within the current tab. Shared links carry their own selection.
  const storageKey = "shiftscope:compare:" + base;
  let picks = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(saved)) picks = [...new Set(saved.filter((x) => typeof x === "string"))].slice(0, 3);
  } catch {
    /* Session storage may be disabled. */
  }
  const primaryCompare = one("[data-compare-link]");
  let tray,
    compareAbove = false;
  function updateTray() {
    if (tray) tray.hidden = !picks.length || !compareAbove;
  }
  if (primaryCompare && "IntersectionObserver" in window) {
    tray = document.createElement("aside");
    tray.className = "comparison-tray";
    tray.hidden = true;
    tray.setAttribute("aria-label", "Selected tools");
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "text-button";
    clear.textContent = "Clear selection";
    clear.addEventListener("click", () => {
      const lastChecked = all("[data-pick]:checked").find((input) => input.getBoundingClientRect().top >= 0);
      savePicks([]);
      (lastChecked || primaryCompare).focus();
      announcement.textContent = "Comparison selection cleared.";
    });
    tray.append(clear, primaryCompare.cloneNode(true));
    document.body.append(tray);
    new IntersectionObserver(([entry]) => {
      compareAbove = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      updateTray();
    }).observe(primaryCompare);
  }
  function renderPicks() {
    updateTray();
    const url = new URL(base + "compare/", location.origin);
    if (picks.length) url.searchParams.set("tools", picks.join(","));
    for (const a of all("[data-compare-link]")) {
      a.href = url.href;
      const count = a.querySelector(".compare-count");
      count.hidden = !picks.length;
      count.querySelector("[data-total]").textContent = picks.length;
    }
    for (const input of all("[data-pick]")) {
      input.checked = picks.includes(input.dataset.pick);
      input.disabled = !input.checked && picks.length >= 3;
      input.closest("label").title = input.disabled ? "Remove a selected tool to compare another" : "";
    }
  }
  function savePicks(next) {
    picks = [...new Set(next)].slice(0, 3);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(picks));
    } catch {
      /* URL still carries the choices. */
    }
    renderPicks();
  }
  window.shiftScopeComparison = { selected: () => [...picks], save: savePicks };
  const announcement = document.createElement("span");
  announcement.className = "sr";
  announcement.setAttribute("role", "status");
  document.body.append(announcement);
  for (const input of all("[data-pick]")) {
    input.addEventListener("change", () => {
      savePicks(
        input.checked ? [...picks, input.dataset.pick] : picks.filter((x) => x !== input.dataset.pick),
      );
      announcement.textContent = picks.length + " of 3 tools selected for comparison.";
    });
  }
  renderPicks();
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (Array.isArray(saved)) savePicks(saved);
    } catch {
      /* In-memory choices remain usable. */
    }
  });

  const grid = one("#grid");
  if (grid) {
    const rows = [...grid.querySelectorAll(".tool-row")];
    const byCat = all("[data-filter]");
    const facets = all("[data-facet]");
    const q = one("#q"),
      sort = one("#sort"),
      reset = one("#reset");
    const panel = one("#filter-panel"),
      toggle = one(".mobile-filters");
    const homePosition = document.createComment("workflow filters");
    panel.before(homePosition);
    const done = document.createElement("button");
    done.type = "button";
    done.className = "button primary apply-mobile";
    done.textContent = "Show results";
    panel.append(done);
    function closeFilters() {
      panel.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
    function placeFilters() {
      closeFilters();
      if (mobile.matches) one(".toolbar").after(panel);
      else homePosition.after(panel);
    }
    placeFilters();
    mobile.addEventListener("change", placeFilters);
    toggle.addEventListener("click", () => {
      const open = panel.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      if (open) panel.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
    });
    done.addEventListener("click", () => {
      closeFilters();
      toggle.focus();
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobile.matches) {
        closeFilters();
        toggle.focus();
      }
    });
    const params = new URLSearchParams(location.search);
    let category = byCat.some((b) => b.dataset.filter === params.get("cat")) ? params.get("cat") : "all";
    q.value = params.get("q") || "";
    sort.value = params.get("sort") === "az" ? "az" : "recent";
    facets.forEach((f) => {
      f.checked = params.get(f.dataset.facet) === "1";
    });
    const pageSize = 12;
    const pager = one("#pager");
    let page = Math.max(1, parseInt(params.get("page"), 10) || 1);
    let sorted = rows;
    let previousSort;
    function apply(updateUrl = true, resetPage = true) {
      if (resetPage) page = 1;
      const terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const active = facets.filter((f) => f.checked).map((f) => f.dataset.facet);
      if (sort.value !== previousSort) {
        sorted = [...rows].sort((a, b) =>
          sort.value === "az"
            ? a.dataset.name.localeCompare(b.dataset.name, "en", { sensitivity: "base" })
            : b.dataset.date.localeCompare(a.dataset.date),
        );
        grid.append(...sorted);
        previousSort = sort.value;
      }
      const matches = sorted.filter(
        (row) =>
          (category === "all" || row.dataset.cat === category) &&
          active.every((key) => row.dataset[key] === "true") &&
          terms.every((term) => row.dataset.text.includes(term)),
      );
      const shown = matches.length;
      const pages = Math.max(1, Math.ceil(shown / pageSize));
      page = Math.min(page, pages);
      const start = (page - 1) * pageSize;
      const visible = new Set(matches.slice(start, start + pageSize));
      for (const row of rows) row.hidden = !visible.has(row);
      pager.hidden = pages === 1;
      one("#page-range").textContent = "Page " + page + " of " + pages;
      one("#previous").disabled = page === 1;
      one("#next").disabled = page === pages;
      byCat.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === category)));
      const filterCount = active.length + Number(category !== "all");
      one("#filter-count").textContent = filterCount ? "(" + filterCount + ")" : "";
      one("#count").textContent = shown + (shown === 1 ? " tool" : " tools");
      one("#empty").hidden = shown !== 0;
      reset.hidden = !filterCount && !q.value;
      done.textContent = "Show " + shown + (shown === 1 ? " tool" : " tools");
      if (!updateUrl) return;
      const url = new URL(location.href);
      const state = {
        page: page === 1 ? "" : String(page),
        q: q.value.trim(),
        cat: category === "all" ? "" : category,
        sort: sort.value === "recent" ? "" : sort.value,
      };
      facets.forEach((f) => {
        state[f.dataset.facet] = f.checked ? "1" : "";
      });
      for (const [key, value] of Object.entries(state)) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      history.replaceState(null, "", url);
    }
    function clearFilters() {
      q.value = "";
      category = "all";
      facets.forEach((f) => {
        f.checked = false;
      });
      apply();
      q.focus();
    }
    reset.addEventListener("click", clearFilters);
    one("#empty-clear").addEventListener("click", clearFilters);
    q.addEventListener("input", () => apply());
    sort.addEventListener("change", () => apply());
    facets.forEach((f) => f.addEventListener("change", () => apply()));
    byCat.forEach((b) =>
      b.addEventListener("click", () => {
        category = b.dataset.filter;
        apply();
      }),
    );
    document.addEventListener("keydown", (event) => {
      if (
        event.key !== "/" ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.target.closest("input, select, textarea, [contenteditable]")
      )
        return;
      event.preventDefault();
      q.focus();
    });
    function goToPage(delta) {
      page += delta;
      apply(true, false);
      one("#directory-title").focus();
      one(".section-title").scrollIntoView({ block: "start" });
    }
    one("#previous").addEventListener("click", () => goToPage(-1));
    one("#next").addEventListener("click", () => goToPage(1));
    apply(false, false);
  }
})();
