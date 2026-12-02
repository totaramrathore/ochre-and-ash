import { useState } from "react";

// Pagination state that resets to page 1 whenever the active filters change.
// The reset is derived during render (page is only honoured while the filter
// key it was chosen under is still current) rather than synced in an effect,
// so there is never a render with a stale page number and new filters.
export function useFilteredPage(filterKey) {
  const [state, setState] = useState({ key: filterKey, page: 1 });
  const page = state.key === filterKey ? state.page : 1;
  const setPage = (nextPage) => setState({ key: filterKey, page: nextPage });
  return [page, setPage];
}
