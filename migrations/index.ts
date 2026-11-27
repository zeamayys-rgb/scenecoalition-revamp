import * as migration_20261127_113853_initial from './20261127_113853_initial';

export const migrations = [
  {
    up: migration_20261127_113853_initial.up,
    down: migration_20261127_113853_initial.down,
    name: '20261127_113853_initial'
  },
];
