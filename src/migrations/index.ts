import * as migration_20261212_084035_init_content_model from './20261212_084035_init_content_model';
import * as migration_20261214_100743 from './20261214_100743';
import * as migration_20261214_114924_drop_legacy_single_page_fields from './20261214_114924_drop_legacy_single_page_fields';
import * as migration_20261214_114938_add_taxonomy_and_profile_extensions from './20261214_114938_add_taxonomy_and_profile_extensions';
import * as migration_20261215_083630 from './20261215_083630';
import * as migration_20261215_115849_add_object_key_column_for_r2_storage from './20261215_115849_add_object_key_column_for_r2_storage';

export const migrations = [
  {
    up: migration_20261212_084035_init_content_model.up,
    down: migration_20261212_084035_init_content_model.down,
    name: '20261212_084035_init_content_model',
  },
  {
    up: migration_20261214_100743.up,
    down: migration_20261214_100743.down,
    name: '20261214_100743',
  },
  {
    up: migration_20261214_114924_drop_legacy_single_page_fields.up,
    down: migration_20261214_114924_drop_legacy_single_page_fields.down,
    name: '20261214_114924_drop_legacy_single_page_fields',
  },
  {
    up: migration_20261214_114938_add_taxonomy_and_profile_extensions.up,
    down: migration_20261214_114938_add_taxonomy_and_profile_extensions.down,
    name: '20261214_114938_add_taxonomy_and_profile_extensions',
  },
  {
    up: migration_20261215_083630.up,
    down: migration_20261215_083630.down,
    name: '20261215_083630',
  },
  {
    up: migration_20261215_115849_add_object_key_column_for_r2_storage.up,
    down: migration_20261215_115849_add_object_key_column_for_r2_storage.down,
    name: '20261215_115849_add_object_key_column_for_r2_storage'
  },
];
