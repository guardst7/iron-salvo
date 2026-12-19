(() => {
  'use strict';

  function createConfigurationLoader({ fetchJson = globalThis.fetch?.bind(globalThis), baseUrl = globalThis.document?.baseURI } = {}) {
    if (typeof fetchJson !== 'function') throw new Error('Configuration loader requires fetch.');
    if (typeof baseUrl !== 'string' || !baseUrl) throw new Error('Configuration loader requires a document base URL.');

    const parsedFiles = new Map();

    function resolvePath(resource, label) {
      if (typeof resource !== 'string' || !resource || resource.startsWith('/') ||
          /^[a-z][a-z\d+.-]*:/i.test(resource) || resource.includes('\\')) {
        throw new Error(`Configuration "${label}": use a project-relative JSON path.`);
      }
      let url;
      let base;
      try {
        base = new URL(baseUrl);
        url = new URL(resource, base);
      } catch (error) {
        throw new Error(`Configuration "${label}": invalid project URL (${error.message}).`);
      }
      const directory = new URL('.', base);
      if (url.origin !== directory.origin || !url.pathname.startsWith(directory.pathname)) {
        throw new Error(`Configuration "${label}": path must stay inside the application directory.`);
      }
      if (!url.pathname.toLowerCase().endsWith('.json')) {
        throw new Error(`Configuration "${label}": expected a .json file.`);
      }
      return url.href;
    }

    async function readJson(url, label) {
      if (!parsedFiles.has(url)) {
        const request = (async () => {
          let response;
          try {
            response = await fetchJson(url, { headers: { Accept: 'application/json' } });
          } catch (error) {
            throw new Error(`Configuration "${label}": request failed (${error.message}).`);
          }
          if (!response?.ok) {
            const status = response?.status ?? 'unknown';
            throw new Error(`Configuration "${label}": request returned HTTP ${status}.`);
          }
          let text;
          try {
            text = await response.text();
          } catch (error) {
            throw new Error(`Configuration "${label}": response could not be read (${error.message}).`);
          }
          try {
            return JSON.parse(text);
          } catch (error) {
            throw new Error(`Configuration "${label}": invalid JSON (${error.message}).`);
          }
        })();
        parsedFiles.set(url, request);
        request.catch(() => parsedFiles.delete(url));
      }
      return parsedFiles.get(url);
    }

    async function load(resource, { label = resource, validate } = {}) {
      if (typeof validate !== 'function') {
        throw new Error(`Configuration "${label}": a validator is required.`);
      }
      const url = resolvePath(resource, label);
      const value = await readJson(url, label);
      let issues;
      try {
        issues = validate(value);
      } catch (error) {
        throw new Error(`Configuration "${label}": validation failed (${error.message}).`);
      }
      if (issues === true) return value;
      if (!Array.isArray(issues)) {
        throw new Error(`Configuration "${label}": validator must return true or a list of errors.`);
      }
      if (issues.length) {
        throw new Error(`Configuration "${label}" is invalid: ${issues.join('; ')}.`);
      }
      return value;
    }

    return Object.freeze({ load });
  }

  globalThis.createConfigurationLoader = createConfigurationLoader;
})();
