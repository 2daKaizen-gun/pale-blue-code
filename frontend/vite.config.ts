import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
//
// ─── sub-3-7 [perf] manualChunks ──────────────────────────────────
//   Diagnosis (Lighthouse mobile, /gravity): TBT red + LCP orange — the
//   classic "big JS bundle blocks the main thread" signature. The route is
//   already code-split (router.tsx 2-7), so three/r3f/drei load only on
//   /gravity — but they sat *inside* that one route chunk, so parsing +
//   executing the whole thing in one shot stalled the thread (TBT) and
//   delayed first paint (LCP).
//
//   Fix: split the heavy 3D vendor libs into their own chunks. Two wins:
//     - The browser fetches vendor + page chunks in parallel instead of one
//       monolith, and can parse them off the critical path.
//     - three/r3f/drei are shared across R3F routes (solar / gravity /
//       blackhole…), so once cached the second route reuses it — no re-download.
//
//   measurement-first (2-7): added only after the report showed TBT/bundle as
//   the bottleneck — not on spec. Re-measure after this; if 85+ we stop here.
export default defineConfig({
  plugins: [react()],
  build: {
    modulePreload: {
      resolveDependencies(_filename, deps, { hostType }) {
        if (hostType === 'html') {
          return deps.filter(
            (dep) => !dep.includes('vendor-three') && !dep.includes('vendor-r3f')
          )
        }
        return deps
      },
    },
    rolldownOptions: {
      output: {
        // Groups with an order, instead of manualChunks (13-4). A chunk also takes in what its
        // modules depend on, so vendor-r3f used to swallow React, and every page, the landing page
        // included, downloaded all of three.js just to get React. The group with the highest
        // priority picks first, so React is out of reach before the 3D code is collected.
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            { name: 'vendor-three', test: /[\\/]node_modules[\\/]three[\\/]/, priority: 20 },
            { name: 'vendor-r3f', test: /[\\/]node_modules[\\/]@react-three[\\/]/, priority: 10 },
            { name: 'vendor-d3', test: /[\\/]node_modules[\\/]d3/, priority: 10 },
          ],
        },
      },
    },
  },
})
