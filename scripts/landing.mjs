import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "vite";

// Render the same React page with Vite's production asset URLs.
export async function renderLanding() {
  await build({
    configFile: false,
    publicDir: false,
    resolve: { alias: { "@": resolve("src") } },
    esbuild: { jsx: "automatic" },
    build: {
      ssr: "scripts/render-landing.tsx",
      outDir: "dist-ssr",
      rollupOptions: { output: { entryFileNames: "landing.mjs" } },
    },
  });
  const { default: render } = await import(resolve("dist-ssr/landing.mjs"));
  const html = await readFile("dist/index.html", "utf8");
  const shell = html
    .replace(/<!-- landing:start -->.*?<!-- landing:end -->/gs, "")
    .replace("</head>", "<title>Cardápio Fácil</title></head>");
  await writeFile("dist/app.html", shell);
  await writeFile("dist/index.html", html.replace('<div id="root"></div>', () => '<div id="root">' + render() + '</div>'));
}
