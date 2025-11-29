import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import path from "path";

// Fix CommonJS dependency import issues (keccak / fetch-retry) for @zama-fhe/relayer-sdk in Vite
const fixCommonJSImports = () => ({
  name: "fix-commonjs-imports",
  transform(code: string, id: string) {
    if (id.includes("@zama-fhe/relayer-sdk/lib/web.js")) {
      let fixed = code;

      // Fix keccak import
      fixed = fixed.replace(
        /import\s+(\w+)\s+from\s+['"]keccak['"]/g,
        "import * as $1Module from 'keccak'; const $1 = $1Module.default || $1Module",
      );

      // Fix fetch-retry import
      fixed = fixed.replace(
        /import\s+(\w+)\s+from\s+['"]fetch-retry['"]/g,
        "import * as $1Module from 'fetch-retry'; const $1 = $1Module.default || $1Module",
      );

      return { code: fixed, map: null };
    }

    return null;
  },
});

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  const plugins = [nodePolyfills({ protocolImports: true }), react(), fixCommonJSImports()];

  if (mode === "development") {
    try {
      const { componentTagger } = await import("lovable-tagger");
      plugins.push(componentTagger());
    } catch (error) {
      console.warn("[vite] lovable-tagger failed to load, skipping component tagger plugin.", error);
    }
  }

  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins,
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    define: {
      // FHE SDK and its dependencies may use global, need polyfill
      global: "globalThis",
    },
    optimizeDeps: {
      exclude: ["@zama-fhe/relayer-sdk"],
      include: ["keccak", "fetch-retry"],
      esbuildOptions: {
        target: "esnext",
        define: {
          global: "globalThis",
        },
      },
    },
    build: {
      target: "esnext",
      commonjsOptions: {
        include: [/keccak/, /fetch-retry/, /node_modules/],
        transformMixedEsModules: true,
      },
    },
  };
});
