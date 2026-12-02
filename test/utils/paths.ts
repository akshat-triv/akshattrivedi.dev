import { APP_BASE_URL, resolvePublicAssetSrc } from '../../app/utils/site'

/** Prefix a root-relative path with the configured app base URL. */
export function withBase(path: string): string {
  return resolvePublicAssetSrc(path, APP_BASE_URL)
}
