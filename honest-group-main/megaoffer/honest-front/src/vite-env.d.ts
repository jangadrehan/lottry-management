/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Yahan hum TypeScript ko bata rahe hain ki hamare paas kaun kaun se custom env variables hain
  readonly VITE_API_BASE_URL: string;
  // Agar future me aur env variables aayenge, toh unhe yahan add karte jana
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
