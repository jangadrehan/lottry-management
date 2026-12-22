import { useEffect } from "react";
import { useSettings } from "../Hooks/useSettings";

const DocumentTitle = () => {
  const { settings, loading } = useSettings();

  useEffect(() => {
    if (loading || !settings) return;

    /* ================= TITLE ================= */
    const title =
      settings.application_title ||
      settings.website_title ||
      "Academy Website";

    document.title = title;

    /* ================= FAVICON ================= */
    if (settings.favicon_url) {
      let link = document.querySelector(
        "link[rel='icon']"
      ) as HTMLLinkElement | null;

      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }

      // Prevent browser caching
      link.href =
        settings.favicon_url + "?v=" + new Date().getTime();
    }
  }, [settings, loading]);

  return null;
};

export default DocumentTitle;
