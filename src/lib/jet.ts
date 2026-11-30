import { Jet } from '@jet-admin/jet-sdk';

const PUBLIC_API_TOKEN = '6SB9VyOcKEwsi8dAjr2IxIpp049SxZpoLhxi2fS9';

export const RESOURCE_ID = 'jet_database';
export const STORAGE_RESOURCE_ID = '__jet_app__';
export const STORAGE_ID = 'storage';

export const jet = new Jet({
  env: import.meta.env,
});

export const publicJet = new Jet({
  env: import.meta.env,
  apiToken: PUBLIC_API_TOKEN,
});
