import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    TanStackRouterVite(), 
    tailwindcss(), 
    react({
      fastRefresh: {
        exclude: [/node_modules/],
      },
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // --- IMPROVED CHUNKING STRATEGY ---
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // 1. Core Framework (React & React-Dom)
            if (id.includes('react')) return 'framework';
            
            // 2. Routing Logic (TanStack Router & Plugins)
            if (id.includes('@tanstack')) return 'router';
            
            // 3. Icons (Lucide can be quite large)
            if (id.includes('lucide-react')) return 'icons';
            
            // 4. Backend (Supabase Client)
            if (id.includes('@supabase')) return 'supabase';
            
            // 5. Everything else goes into 'vendor'
            return 'vendor';
          }
        },
      },
    },
    // We increase this to 1600kB to avoid warnings for stable 
    // third-party bundles that are naturally large.
    chunkSizeWarningLimit: 1600, 
    
    // Minification settings to ensure the smallest possible footprint
    cssMinify: true,
    minify: 'esbuild',
  },
})