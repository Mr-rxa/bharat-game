import { defineConfig } from 'vite'

// The pinned compat package embeds its entire wasm binary inside its JS initializer.
// For web builds, let the browser stream the matching binary beside the story chunk.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins:
    mode === 'offline'
      ? []
      : [
          {
            name: 'story-wasm',
            apply: 'build' as const,
            transform(code: string, id: string) {
              if (!id.endsWith('/rapier3d-compat/rapier.mjs')) return
              const init = /\w+\.toByteArray\("AGFzb[A-Za-z0-9+/=]+"\)\.buffer/
              if (!init.test(code))
                throw new Error('Review the Rapier initializer before packaging this version')
              return (
                'import binaryUrl from "./rapier_wasm3d_bg.wasm?url";\n' +
                code.replace(init, '{module_or_path:binaryUrl}')
              )
            },
          },
        ],
  build: { chunkSizeWarningLimit: mode === 'offline' ? 4000 : 850 },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
}))
