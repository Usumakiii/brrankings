const PROTOCOL_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;

export const toExternalUrl = (value: string | undefined | null): string => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) return '';
  if (PROTOCOL_PATTERN.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, '')}`;
};
