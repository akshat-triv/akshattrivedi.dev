import { toPublicPagePath } from '../../app/utils/normalizePageUrl'
import { APP_BASE_URL, resolvePublicAssetSrc } from '../../app/utils/site'

/** Prefix a root-relative path with the configured app base URL. */
export function withBase(path: string): string {
  return resolvePublicAssetSrc(path, APP_BASE_URL)
}

/** Public page href used by generated navigation links. */
export function withBasePage(path: string): string {
  return withBase(toPublicPagePath(path))
}
