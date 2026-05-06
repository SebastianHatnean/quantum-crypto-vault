// Zone.js is imported here too because when the shell loads this module via MF,
// main.ts never runs — this is the first module executed in that context.
// webpack deduplicates it, so it only loads once even if main.ts already ran.
import 'zone.js';
// See main.ts: the shell loads this file directly, so the compiler fallback must
// be available here too before any Angular framework modules initialize.
import '@angular/compiler';
import './styles.css';

import React, { useEffect, useRef } from 'react';
import type { ApplicationRef } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { TokenService } from './app/services/token.service';

// Module-level ref so cleanup can destroy the app on StrictMode double-mount.
let angularAppRef: ApplicationRef | null = null;

interface VaultAppProps {
  accessToken: string | null;
}

// Default export is a React component — the shell loads it via React.lazy().
// It acts as a thin bridge that mounts the Angular app into a React-managed div.
export default function VaultApp({ accessToken }: VaultAppProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const tokenServiceRef = useRef<TokenService | null>(null);

  useEffect(() => {
    if (!tokenServiceRef.current) return;

    if (accessToken) {
      tokenServiceRef.current.setToken(accessToken);
    } else {
      tokenServiceRef.current.clearToken();
    }
  }, [accessToken]);

  useEffect(() => {
    if (!containerRef.current) return;

    // cancelled guards the race where StrictMode cleanup fires before
    // bootstrapApplication resolves. Without it, the stale promise overwrites
    // angularAppRef after the new effect has already started a fresh bootstrap.
    let cancelled = false;

    const host = document.createElement('vault-app-root');
    containerRef.current.appendChild(host);

    createApplication(appConfig)
      .then((ref) => {
        if (cancelled) {
          // Application creation completed after cleanup — destroy immediately to avoid
          // leaving a zombie Angular app running behind the new mount.
          ref.destroy();
          return;
        }
        const tokenService = ref.injector.get(TokenService);
        if (accessToken) {
          tokenService.setToken(accessToken);
        }
        tokenServiceRef.current = tokenService;
        ref.bootstrap(AppComponent, host);
        angularAppRef = ref;
      })
      .catch(console.error);

    return () => {
      cancelled = true;
      angularAppRef?.destroy();
      angularAppRef = null;
      tokenServiceRef.current = null;
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return React.createElement('div', {
    ref: containerRef,
    style: { width: '100%', height: '100%' },
    'data-testid': 'vault-app-container',
  });
}
