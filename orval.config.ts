import { defineConfig } from 'orval';

export default defineConfig({
  vaultix: {
    input: './api/swagger.yaml',
    output: {
      mode: 'tags-split',
      target: 'src/app/core/api',
      client: 'angular',
      httpClient: 'http-client',
      biome: false,
      prettier: true,
      baseUrl: '/api',
      override: {
        angular: {
          provideIn: 'root',
        },
      },
    },
  },
});
