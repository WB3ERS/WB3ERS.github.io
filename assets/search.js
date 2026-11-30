(async () => {
  const query = (new URLSearchParams(location.search).get("q") || "").trim();
  const status = document.getElementById("status");
  const results = document.getElementById("results");
  document.getElementById("q").value = query;
  if (!query) { status.textContent = "Type one or more words in the search box."; return; }

  const words = query.toLowerCase().split(/\s+/);
  const decode = (s) => new DOMParser().parseFromString(s, "text/html").documentElement.textContent;
  const count = (s, w) => s.toLowerCase().split(w).length - 1;

  // Append text to an element, wrapping every matched word in <mark>.
  const pattern = new RegExp("(" + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
  const highlight = (el, text) => text.split(pattern).forEach((part, i) => {
    if (i % 2) { el.appendChild(document.createElement("mark")).textContent = part; }
    else { el.append(part); }
  });

  let pages;
  try {
    const response = await fetch("/search.json");
    if (!response.ok) throw new Error(response.status);
    pages = await response.json();
  } catch (e) {
    status.textContent = "The search index could not be loaded.";
    return;
  }

  // Every word must appear; title and subject matches rank above body matches.
  const hits = pages.map((p) => {
    const text = decode(p.text);
    const scores = words.map((w) => 10 * count(p.title, w) + 5 * count(p.subjects, w) + count(text, w));
    return { ...p, text, score: scores.every(Boolean) ? scores.reduce((a, b) => a + b) : 0 };
  }).filter((p) => p.score).sort((a, b) => b.score - a.score);

  status.textContent = `${hits.length} result${hits.length === 1 ? "" : "s"} for “${query}”`;
  for (const p of hits) {
    const entry = results.appendChild(document.createElement("article"));
    entry.className = "entry";
    const link = entry.appendChild(document.createElement("h2")).appendChild(document.createElement("a"));
    link.href = p.url;
    highlight(link, p.title);

    const at = Math.max(0, p.text.search(pattern) - 80);
    const start = at ? p.text.indexOf(" ", at) + 1 : 0;
    const snippet = p.text.slice(start, start + 260);
    highlight(entry.appendChild(document.createElement("p")),
      (start ? "… " : "") + snippet + (start + 260 < p.text.length ? " …" : ""));
  }
})();
