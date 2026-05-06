import React, { useEffect, useRef } from "react";
import { createApp, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import { setAccessToken } from "./services/stats.service";

let vueApp: VueApp<Element> | null = null;

interface AdminAppProps {
  accessToken: string | null;
}

export default function AdminApp({
  accessToken,
}: AdminAppProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);

  // Keep the module-level token in sync whenever the shell rotates the access token.
  // This runs BEFORE the mount effect so the token is available when Vue's onMounted fires.
  useEffect(() => {
    setAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    if (!containerRef.current) return;

    const host = document.createElement("div");
    host.id = "admin-vue-host";
    containerRef.current.appendChild(host);

    vueApp = createApp(App);
    vueApp.use(createPinia());
    vueApp.mount(host);

    return () => {
      vueApp?.unmount();
      vueApp = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, []);

  return React.createElement("div", {
    ref: containerRef,
    style: { width: "100%", height: "100%" },
    "data-testid": "admin-app-container",
  });
}
