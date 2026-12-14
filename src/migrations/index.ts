import * as migration_20261212_084035_init_content_model from "./20261212_084035_init_content_model";

export const migrations = [
  {
    up: migration_20261212_084035_init_content_model.up,
    down: migration_20261212_084035_init_content_model.down,
    name: "20261212_084035_init_content_model",
  },
];
