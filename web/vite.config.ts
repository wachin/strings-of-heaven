import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Get base path for GitHub Pages deployment
 * Repository name is extracted from GITHUB_REPOSITORY environment variable
 * or can be set manually via VITE_BASE_PATH
 */
function getBasePath(): string {
  // Manual override
  if (process.env.VITE_BASE_PATH) {
    return process.env.VITE_BASE_PATH;
  }
  
  // GitHub Pages automatic detection
  if (process.env.GITHUB_REPOSITORY) {
    const repoName = process.env.GITHUB_REPOSITORY.split('/')[1];
    return `/${repoName}/`;
  }
  
  // Local development or custom deployment
  return '/';
}

/**
 * GitHub Pages has no SPA rewrite: any path that is not a real file returns a
 * 404. Copying the built index.html to 404.html makes deep links such as
 * /song/<id> boot the app at the requested URL (the client-side router then
 * resolves it) instead of showing the Pages 404 page.
 *
 * This is base-path agnostic: the copy keeps the same absolute asset URLs as
 * index.html, so it works at "/" and at "/<repo>/" alike.
 */
function spaFallback(): Plugin {
  return {
    name: 'soh-spa-fallback',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      const index = path.join(dist, 'index.html');
      if (!fs.existsSync(index)) return;
      fs.copyFileSync(index, path.join(dist, '404.html'));
      // Serve the published artifact as-is, without Jekyll processing.
      fs.writeFileSync(path.join(dist, '.nojekyll'), '');
    },
  };
}

/**
 * The song catalog lives outside the Vite root (`../shared/data/catalog`), so
 * the dev server does not watch it. Without this plugin, saving a song with the
 * desktop editor shows nothing in the browser until the server is restarted.
 */
function catalogWatch(): Plugin {
  return {
    name: 'soh-catalog-watch',
    apply: 'serve',
    configureServer(server) {
      const catalogDir = path.resolve(__dirname, '../shared/data/catalog');
      if (!fs.existsSync(catalogDir)) return;

      server.watcher.add(catalogDir);

      const onCatalogChange = (file: string) => {
        if (!file.endsWith('.json')) return;

        // The glob in catalogSongs.ts decided its imports at transform time;
        // invalidate it so the next load sees the added/removed file.
        for (const mod of server.moduleGraph.idToModuleMap.values()) {
          if (mod.id && mod.id.includes('catalogSongs')) {
            server.moduleGraph.invalidateModule(mod);
          }
        }
        server.ws.send({ type: 'full-reload' });
      };

      server.watcher.on('add', onCatalogChange);
      server.watcher.on('change', onCatalogChange);
      server.watcher.on('unlink', onCatalogChange);
    },
  };
}

export default defineConfig({
  plugins: [react(), spaFallback(), catalogWatch()],
  
  // GitHub Pages base path configuration
  base: getBasePath(),
  
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../shared'),
    },
  },
  
  server: {
    // Listen on IPv4 *and* IPv6. Without this, Node may bind "localhost" to
    // [::1] only, so http://127.0.0.1:5173/ refuses the connection even though
    // the server is running.
    host: true,
    fs: {
      allow: [path.resolve(__dirname), path.resolve(__dirname, '..')],
    },
  },
  
  // Build configuration for GitHub Pages
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Ensure proper asset paths for GitHub Pages
    rollupOptions: {
      output: {
        // Keep the published song catalog in its own chunk: it is data, not
        // code. Adding a song should not invalidate the app bundle, and the app
        // bundle must not grow every time the catalog does.
        manualChunks(id) {
          if (id.includes('/shared/data/catalog/')) return 'catalog';
          if (id.includes('node_modules/@supabase/')) return 'supabase';
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/')
          ) {
            return 'vendor';
          }
          if (
            id.includes('node_modules/@reduxjs/toolkit/') ||
            id.includes('node_modules/react-redux/')
          ) {
            return 'ui';
          }
          return undefined;
        },
      },
    },
  },
  
  // Define environment variables
  define: {
    // Pass base path to the application
    __VITE_BASE_PATH__: JSON.stringify(getBasePath()),

    // shared/config.ts reads `process.env.*`, but `process` does not exist in
    // the browser. In dev Vite does not substitute these, so that module threw
    // "ReferenceError: process is not defined" and the page stayed blank.
    // Replacing the exact expressions statically fixes dev while keeping the
    // file valid under Node/Jest (where `process` does exist).
    'process.env.VITE_API_BASE_URL': JSON.stringify(process.env.VITE_API_BASE_URL ?? ''),
    'process.env.VITE_BASE_PATH': JSON.stringify(process.env.VITE_BASE_PATH ?? ''),
  },
  
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
