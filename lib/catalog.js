// Episode ordering: newest first, EP number = position in that list (EP 01 = newest).
export function buildCatalog(rawEpisodes) {
  const episodes = [...rawEpisodes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e, i) => ({ ...e, ep: i + 1 }));
  const epByNumber = Object.fromEntries(episodes.map((e) => [e.ep, e]));
  return { episodes, epByNumber };
}
