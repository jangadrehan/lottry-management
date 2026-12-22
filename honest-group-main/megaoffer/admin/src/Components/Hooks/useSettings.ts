// import { useEffect, useState } from "react";
// import { APIClient } from "../../helpers/api_helper";

// export interface Setting {
//   system_name?: string;
//   application_title?: string;
//   website_title?: string;
//   admin_logo?: string;
//   favicon_url?: string;
// }

// const api = new APIClient();

// export const useSettings = () => {
//   const [settings, setSettings] = useState<Setting | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);

//   useEffect(() => {
//     let mounted = true;

//     api
//       .get<{ data: Setting } | Setting>("/api/settings")
//       .then((res) => {
//         if (!mounted) return;

//         // ✅ Handle both { data: {...} } and flat response shapes
//         const data = (res as any)?.data ?? res;
//         setSettings(data);
//       })
//       .catch((err) => {
//         console.error("Failed to load settings", err);
//       })
//       .finally(() => {
//         if (mounted) setLoading(false);
//       });

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   return { settings, loading };
// };

import { useEffect, useState } from "react";
import { APIClient } from "../../helpers/api_helper";

export interface Setting {
  system_name?: string;
  application_title?: string;
  website_title?: string;
  admin_logo?: string;
  favicon_url?: string;
}

const api = new APIClient();

export const useSettings = () => {
  const [settings, setSettings] = useState<Setting | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;

    api
      .get<{ data: Setting } | Setting>("/api/admin/settings")
      .then((res) => {
        if (!mounted) return;
        const data = (res as any)?.data ?? res;
        setSettings(data);
      })
      .catch(() => {
        // ✅ Route not found ya koi bhi error — silently ignore
        // NEVER logout here — 404 should not kick user out
        if (mounted) setSettings(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { settings, loading };
};
