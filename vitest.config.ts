import { defineConfig } from 'vitest/config';
import path from 'path';
import fs from 'fs';

function angularJitResources(): any {
  return {
    name: 'angular-jit-resources',
    transform(code: string, id: string) {
      if (!id.endsWith('.ts') || id.endsWith('.spec.ts') || id.endsWith('vitest.setup.ts')) return;
      let changed = false;
      const dir = path.dirname(id);

      let result = code.replace(/templateUrl:\s*['"]([^'"]+)['"]/, (_: string, tpl: string) => {
        const tplPath = path.resolve(dir, tpl);
        if (fs.existsSync(tplPath)) {
          changed = true;
          const content = fs.readFileSync(tplPath, 'utf-8').replace(/`/g, '\\`').replace(/\$/g, '\\$');
          return `template: \`${content}\``;
        }
        return _;
      });

      result = result.replace(/styleUrl:\s*['"]([^'"]+)['"]/, (_: string, sty: string) => {
        const styPath = path.resolve(dir, sty);
        if (fs.existsSync(styPath)) {
          changed = true;
          return `styles: []`;
        }
        return _;
      });

      result = result.replace(/styleUrls:\s*\[[^\]]*\]/, (_: string) => {
        changed = true;
        return `styles: []`;
      });

      if (changed) return { code: result, map: null };
    },
  };
}

export default defineConfig({
  plugins: [angularJitResources()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['projects/**/*.spec.ts'],
    deps: {
      inline: [/@angular\/.*/],
    },
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
  },
  resolve: {
    alias: {
      'api-client': path.resolve(__dirname, 'dist/api-client'),
      'api-contracts': path.resolve(__dirname, 'dist/api-contracts'),
      'auth': path.resolve(__dirname, 'dist/auth'),
      'categories': path.resolve(__dirname, 'dist/categories'),
      'core': path.resolve(__dirname, 'dist/core'),
      'dashboard': path.resolve(__dirname, 'dist/dashboard'),
      'i18n': path.resolve(__dirname, 'dist/i18n'),
      'inventory': path.resolve(__dirname, 'dist/inventory'),
      'permissions': path.resolve(__dirname, 'dist/permissions'),
      'products': path.resolve(__dirname, 'dist/products'),
      'realtime': path.resolve(__dirname, 'dist/realtime'),
      'roles': path.resolve(__dirname, 'dist/roles'),
      'shared': path.resolve(__dirname, 'dist/shared'),
      'testing': path.resolve(__dirname, 'dist/testing'),
      'ui': path.resolve(__dirname, 'dist/ui'),
      'users': path.resolve(__dirname, 'dist/users'),
    },
  },
});
