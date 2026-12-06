import {
  getLegalDocumentPath,
  readLegalDocumentIdFromHash,
} from '~/utils/legalDocuments'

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
    if (window.location.pathname === path) {
      window.history.replaceState(
        window.history.state,
        '',
        `${path}${window.location.search}`,
      )
      return
    }

    void navigateTo({ path, hash: '' }, { replace: true })
  }

  redirectLegalHash()
  window.addEventListener('hashchange', redirectLegalHash)
})
