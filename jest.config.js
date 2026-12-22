const { realpathSync } = require('fs');

// En Windows, una terminal abierta en "c:\" en vez de "C:\" hace que Jest vea dos
// rutas para cada módulo y cargue React dos veces. Esto unifica la ruta.
process.chdir(realpathSync.native(__dirname));

/** @type {import('jest').Config} */
module.exports = {
  rootDir: process.cwd(),
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/__tests__/**'],
  // La primera ejecución, sin caché, puede superar los 5 s por defecto.
  testTimeout: 30_000,
};
