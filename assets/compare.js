(async () => {
  const root = document.getElementById("comparison");
  const base = document.body.dataset.base;
  const selection = window.shiftScopeComparison;
  const element = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  let tools;
  try {
    const response = await fetch(base + "data/tools.json");
    if (!response.ok) throw new Error("Failed to load directory");
    tools = await response.json();
  } catch {
    const message = element(
      "p",
      "The comparison data could not be loaded. You can still browse the individual tool profiles.",
    );
    const retry = element("button", "Try again", "button");
    retry.onclick = () => location.reload();
    const directory = element("a", "Open directory", "button");
    directory.href = base;
    root.replaceChildren(message, retry, directory);
    return;
  }
  const catalog = new Map(tools.map((t) => [t.slug, t]));
  const params = new URLSearchParams(location.search);
  const initial = params.has("tools") ? params.get("tools").split(",") : selection.selected();
  let ids = [...new Set(initial)].filter((id) => catalog.has(id)).slice(0, 3);
  const ordered = [...tools].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
  function profileLink(t, text, hash = "") {
    const a = element("a", text);
    a.href = base + "tools/" + encodeURIComponent(t.slug) + "/" + hash;
    return a;
  }
  function render(focusSelector) {
    selection.save(ids);
    const url = new URL(location.href);
    if (ids.length) url.searchParams.set("tools", ids.join(","));
    else url.searchParams.delete("tools");
    history.replaceState(null, "", url);
    root.replaceChildren();
    const bar = element("div", undefined, "comparison-controls");
    if (ids.length < 3) {
      const label = element("label", "Add a tool", "picker-label");
      const select = element("select");
      select.id = "add-tool";
      select.add(new Option("Choose a tool…", ""));
      for (const t of ordered) if (!ids.includes(t.slug)) select.add(new Option(t.name, t.slug));
      select.addEventListener("change", () => {
        if (!select.value) return;
        ids.push(select.value);
        render(ids.length < 3 ? "#add-tool" : ".remove-tool");
      });
      label.append(select);
      bar.append(label);
    }
    const note = element("p", ids.length + " of 3 tools selected", "selection-note");
    bar.append(note);
    root.append(bar);
    if (!ids.length) {
      root.append(
        element(
          "p",
          "Choose your first tool above, or select Compare beside a listing in the directory.",
          "empty-compare",
        ),
      );
      if (focusSelector) root.querySelector(focusSelector)?.focus({ preventScroll: true });
      return;
    }
    const chosen = ids.map((id) => catalog.get(id));
    const comparison = element("table", undefined, "compare-table");
    const caption = element("caption", "Tool comparison", "sr");
    const head = comparison.createTHead().insertRow();
    const first = element("th", "Listing details");
    first.scope = "col";
    head.append(first);
    for (const t of chosen) {
      const th = element("th");
      th.scope = "col";
      th.append(profileLink(t, t.name));
      const remove = element("button", "Remove", "text-button remove-tool");
      remove.setAttribute("aria-label", "Remove " + t.name);
      remove.onclick = () => {
        ids = ids.filter((id) => id !== t.slug);
        render("#add-tool");
      };
      th.append(remove);
      head.append(th);
    }
    const rows = [
      ["Company", (t) => t.company],
      ["EHR integrations", (t) => (t.ehr_integrations.length ? t.ehr_integrations.join(" · ") : "Unknown")],
      ["Public pricing", (t) => t.pricing],
      ["HIPAA / BAA", (t) => t.hipaa_baa],
      ["FDA status", (t) => t.fda_status],
      [
        "Linked studies",
        (t) =>
          t.studies.length
            ? profileLink(
                t,
                t.studies.length + (t.studies.length === 1 ? " linked study" : " linked studies"),
                "#evidence",
              )
            : "None linked",
      ],
      ["Physician review", () => "Pending"],
      ["Listing checked", (t) => t.last_verified],
    ];
    const body = comparison.createTBody();
    for (const [label, value] of rows) {
      const tr = body.insertRow();
      const th = element("th", label);
      th.scope = "row";
      tr.append(th);
      for (const t of chosen) {
        const cell = tr.insertCell();
        const mobileLabel = element("span", t.name, "mobile-tool-label");
        mobileLabel.setAttribute("aria-hidden", "true");
        cell.append(mobileLabel, value(t));
      }
    }
    comparison.prepend(caption);
    root.append(comparison);
    if (focusSelector) root.querySelector(focusSelector)?.focus({ preventScroll: true });
  }
  render();
})();
