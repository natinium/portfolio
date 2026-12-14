import * as migration_20261212_084035_init_content_model from './20261212_084035_init_content_model';
import * as migration_20261214_100743 from './20261214_100743';

export const migrations = [
  {
    up: migration_20261212_084035_init_content_model.up,
    down: migration_20261212_084035_init_content_model.down,
    name: '20261212_084035_init_content_model',
  },
  {
    up: migration_20261214_100743.up,
    down: migration_20261214_100743.down,
    name: '20261214_100743'
  },
];
