const CLIENT = String(import.meta.env.VITE_ADSENSE_CLIENT || '')
const SLOT = String(import.meta.env.VITE_ADSENSE_SLOT || '')

export function adsReady() {
  return /^ca-pub-\d+$/.test(CLIENT) && /^\d{6,}$/.test(SLOT)
}

function loadAdsScript() {
  if (!adsReady() || document.querySelector('script[data-adsense="true"]')) return
  const script = document.createElement('script')
  script.async = true
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`
  script.crossOrigin = 'anonymous'
  script.dataset.adsense = 'true'
  document.head.appendChild(script)
}

export default function AdSlot() {
  if (!adsReady()) return null

  return (
    <aside className="ad-slot" aria-label="Advertisement">
      <p className="ad-label">Advertisement</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={CLIENT}
        data-ad-slot={SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
        ref={(node) => {
          if (!node || node.dataset.filled === 'true') return
          loadAdsScript()
          node.dataset.filled = 'true'
          try {
            window.adsbygoogle = window.adsbygoogle || []
            window.adsbygoogle.push({})
          } catch {
            node.dataset.filled = 'false'
          }
        }}
      />
    </aside>
  )
}
