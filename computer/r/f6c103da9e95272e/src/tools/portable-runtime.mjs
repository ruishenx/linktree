export const portableMount = '/cs-book-portable-mount';

// Vite and Starlight emit a literal BASE_URL in the search and preload code.
// At renderChunk time that code is still part of the content hash. All browser
// entry modules are direct children of assets/, one level below the book root.
export function portableRuntime() {
  let serverBundle = false;
  return {
    name: 'computer-portable-browser-root',
    enforce: 'post',
    configResolved(config) { serverBundle = Boolean(config.build.ssr); },
    renderChunk(code) {
      if (serverBundle || !code.includes(portableMount)) return null;
      const runtimeRoot = "(new URL('../', import.meta.url).pathname)";
      return {
        code: code.replaceAll(JSON.stringify(portableMount + '/'), runtimeRoot)
          .replaceAll(JSON.stringify(portableMount), runtimeRoot + ".replace(/\\/$/,'')"),
        map: null
      };
    }
  };
}
