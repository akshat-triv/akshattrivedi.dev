import {
  getLegalDocumentPath,
  readLegalDocumentIdFromHash,
} from '~/utils/legalDocuments'
import { toContentPath, toPublicPagePath } from '~/utils/normalizePageUrl'

/**
 * Redirect legacy `#privacy-policy` / `#terms-of-use` fragments to dedicated
 * legal pages so old bookmarks and links keep working.
 */
export default defineNuxtPlugin(() => {
  const redirectLegalHash = () => {
    const id = readLegalDocumentIdFromHash(window.location.hash)
    if (!id) {
      return
    }

    const path = getLegalDocumentPath(id)
    const publicPath = toPublicPagePath(path)
    if (toContentPath(window.location.pathname) === path) {
      window.history.replaceState(
        window.history.state,
        '',
        `${publicPath}${window.location.search}`,
      )
      return
    }

    void navigateTo({ path: publicPath, hash: '' }, { replace: true })
  }

  redirectLegalHash()
  window.addEventListener('hashchange', redirectLegalHash)
})
