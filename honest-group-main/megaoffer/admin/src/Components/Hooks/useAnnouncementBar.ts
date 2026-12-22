import { useState, useEffect, useCallback } from "react";
import { APIClient } from "../../helpers/api_helper";

const api = new APIClient();

/* ================= TYPES ================= */

export interface HeaderSetting {
  header_title: string | null;
  drive_link:   string | null;
  title_color:  string | null;
}

/* ================= DEFAULTS ================= */

const DEFAULT_HEADER: HeaderSetting = {
  header_title: null,
  drive_link:   null,
  title_color:  "#d61f1f",
};

/* ================= HOOK ================= */

const useAnnouncementBar = () => {
  const [data, setData]           = useState<HeaderSetting>(DEFAULT_HEADER);
  const [loading, setLoading]     = useState<boolean>(true);
  const [saving, setSaving]       = useState<boolean>(false);
  const [error, setError]         = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false); // ✅ false by default — show only after fetch confirms title exists.

  /* ── Fetch ── */
  const fetchHeader = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<any>("/api/header");

      // ✅ res = { success: true, data: { header_title, ... } }
      const fetched: HeaderSetting = res?.data ?? res;

      // ✅ Normalize — only pick fields we need
      const normalized: HeaderSetting = {
        header_title: fetched?.header_title ?? null,
        drive_link:   fetched?.drive_link   ?? null,
        title_color:  fetched?.title_color  ?? "#d61f1f",
      };

      setData(normalized);

      // ✅ KEY FIX — use normalized.header_title with .trim()
      const hasTitle = Boolean(normalized.header_title?.trim());
      setIsVisible(hasTitle);

    } catch (err) {
      console.error("fetchHeader error →", err);
      setError("Failed to load announcement bar");
      setData(DEFAULT_HEADER);
      setIsVisible(false);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── Save ── */
  const saveHeader = useCallback(
    async (payload: Partial<HeaderSetting>) => {
      setSaving(true);
      setError(null);
      try {
        const res     = await api.post<any>("/api/admin/header", payload);
        const updated = (res?.data ?? res) as HeaderSetting;
        setData((prev) => ({ ...prev, ...updated }));

        // ✅ Update visibility after save too
        const hasTitle = Boolean(updated?.header_title?.trim());
        setIsVisible(hasTitle);

        return updated;
      } catch {
        setError("Failed to save announcement bar");
        return null;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  /* ── Visibility ── */
  const hide = useCallback(() => setIsVisible(false), []);
  const show = useCallback(() => setIsVisible(true),  []);
  const toggleVisibility = useCallback(
    () => setIsVisible((prev) => !prev),
    []
  );

  /* ── Computed ── */
  // ✅ Use .trim() to avoid whitespace-only strings passing as true
  const hasContent = Boolean(data?.header_title?.trim());
  const shouldShow = isVisible && hasContent;

  /* ── Mount ── */
  useEffect(() => {
    fetchHeader();
  }, [fetchHeader]);

  return {
    data,
    loading,
    saving,
    error,
    isVisible,
    shouldShow,
    hasContent,
    hide,
    show,
    toggleVisibility,
    fetchHeader,
    saveHeader,
  };
};

export default useAnnouncementBar;