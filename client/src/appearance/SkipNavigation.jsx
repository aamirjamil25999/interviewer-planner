// The bookshelf uses hash routing, so moving focus must not change the URL.
export default function SkipNavigation() {
  function skip() {
    const target = document.querySelector('main > header.siteHeader + :not(footer)') || document.querySelector('main')
    if (!target) return
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }
  return <button className="ip-skip" type="button" onClick={skip}>Skip to content</button>
}
