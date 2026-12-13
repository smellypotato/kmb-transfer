import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchTransfer, recordSurvey, submitSurvey } from "../api.js";
import { normalizeToken } from "../lib/routes.js";
import { readRecent } from "../lib/recentRoutes.js";
import { ROUTE_PATTERN, readUrlSearch, writeUrlSearch } from "../lib/searchQuery.js";
import { visibleSections } from "../lib/transfer.js";
import { useRecentRoutes } from "./useRecentRoutes.js";

const urlHasRoute = new URLSearchParams(window.location.search).has("route");

function freshNavigation() {
  const entry = performance.getEntriesByType("navigation")[0];
  if (entry && typeof entry.type === "string") return entry.type === "navigate";
  return performance.navigation?.type === 0;
}

// The address keeps the route after a search. A reload or restored tab still
// searches that route, but only a fresh navigation counts as a shared link.
const openedFromLink = urlHasRoute && freshNavigation();

function openingSearch() {
  if (urlHasRoute) return readUrlSearch();
  return readRecent()[0] ?? null;
}

const FIRST_SEARCH_KEY = "kmb.firstSearch";
let firstSearchInFlight = false;
let linkSurveySent = false;

function recordFirstSearch(route, secondary) {
  if (firstSearchInFlight) return;
  try {
    if (localStorage.getItem(FIRST_SEARCH_KEY)) return;
  } catch {
    return;
  }
  firstSearchInFlight = true;
  submitSurvey({ type: "device", value: "first_search", route, secondary })
    .then(() => {
      try {
        localStorage.setItem(FIRST_SEARCH_KEY, "1");
      } catch {
        // The row is already stored. Leave the guard set for this page.
      }
    })
    .catch(() => {
      firstSearchInFlight = false;
    });
}

function transferRoutesOf(route, filters) {
  return filters
    .map(normalizeToken)
    .filter((item, index, list) => ROUTE_PATTERN.test(item) && item !== route && list.indexOf(item) === index);
}

export function useTransferSearch() {
  const { recent, remember } = useRecentRoutes();
  const [opening] = useState(openingSearch);
  const [query, setQuery] = useState(opening?.route ?? "");
  const [secondary, setSecondary] = useState(opening?.secondary ?? []);
  const [result, setResult] = useState(null);
  const [openSectionId, setOpenSectionId] = useState(null);
  const [openRows, setOpenRows] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [searched, setSearched] = useState(null);
  const request = useRef(0);

  const search = useCallback(
    async (route, filters = []) => {
      const normalized = normalizeToken(route);
      const transferRoutes = transferRoutesOf(normalized, filters);
      setQuery(normalized);
      setSecondary(transferRoutes);
      setSearched(null);
      if (!ROUTE_PATTERN.test(normalized)) {
        setResult(null);
        setOpenSectionId(null);
        setOpenRows({});
        setStatus("empty");
        setMessage("沒有轉乘計劃");
        return;
      }

      recordFirstSearch(normalized, transferRoutes);
      writeUrlSearch(normalized, transferRoutes);
      const requestId = request.current + 1;
      request.current = requestId;
      setStatus("loading");
      setMessage("");
      setResult(null);
      setOpenSectionId(null);
      setOpenRows({});
      try {
        const data = await fetchTransfer(normalized, transferRoutes);
        if (request.current !== requestId) return;
        const hasRows = Boolean(data?.sections.some((section) => section.rows.length > 0));
        setResult(hasRows ? data : null);
        setSearched({ id: requestId, route: normalized, secondary: transferRoutes });
        setStatus(hasRows ? "ready" : "empty");
        setMessage(hasRows ? "" : "沒有轉乘計劃");
        if (data) remember(normalized, transferRoutes);
      } catch {
        if (request.current !== requestId) return;
        setResult(null);
        setStatus("error");
        setMessage("搜尋失敗，請稍後再試。");
      }
    },
    [remember],
  );

  useEffect(() => {
    if (!opening) return;
    if (openedFromLink && !linkSurveySent) {
      linkSurveySent = true;
      recordSurvey({
        type: "search_type",
        value: "link",
        route: opening.route,
        secondary: opening.secondary,
      });
    }
    search(opening.route, opening.secondary);
  }, [opening, search]);

  const sections = useMemo(() => visibleSections(result), [result]);

  const toggleSection = useCallback((id) => {
    setOpenSectionId((current) => (current === id ? null : id));
  }, []);

  const openSection = useCallback((id) => {
    setOpenSectionId(id);
  }, []);

  const toggleRow = useCallback((key) => {
    setOpenRows((current) => ({ ...current, [key]: !current[key] }));
  }, []);

  return {
    query,
    setQuery,
    secondary,
    setSecondary,
    result,
    status,
    message,
    sections,
    openSectionId,
    openSection,
    toggleSection,
    openRows,
    toggleRow,
    search,
    recent,
    searched,
  };
}
