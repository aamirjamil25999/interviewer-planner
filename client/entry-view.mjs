// The two entry points have different global styles. Only warm the selected
// page and its static dependencies, never the other UI or the code runners.
export function entryView(manifest, path) {
  const library = path === '/learn' || path.startsWith('/learn/')
  const entry = manifest['index.html'].dynamicImports
    .map((key) => manifest[key])
    .find((chunk) => chunk.name === (library ? 'app' : 'portal'))
  const font = manifest['src/appearance/manrope-latin-wght-normal.woff2'].file
  // The map is a CSS background. Start just the viewport-appropriate image
  // with the homepage HTML instead of waiting for React to insert the scene.
  // Load the route's styles before painting the static text. Other routes
  // keep that readable text on screen until React takes over.
  const images = path !== '/' ? [] : [
    ['harbour-small', '(max-width: 760px)'],
    ['harbour', '(width > 760px)'],
  ]
  const links = [
    `<link rel="preload" as="font" href="/${font}" type="font/woff2" crossorigin>`,
    ...entry.css.map((css) => `<link rel="stylesheet" href="/${css}" crossorigin>`),
    ...[entry, ...entry.imports.map((key) => manifest[key])]
      .filter((chunk) => !chunk.isEntry)
      .map((chunk) => `<link rel="modulepreload" href="/${chunk.file}" crossorigin>`),
    ...images.map(([name, media]) => {
      const image = manifest['src/bookshelf/' + name + '.webp'].file
      return `<link rel="preload" as="image" href="/${image}" media="${media}">`
    }),
  ].join('')
  const header = library ? 'topbar wrap' : 'topbar planner-header'
  if (path !== '/' && !library) return { links, opening: '' }
  const opening = `<div id="route-opening" hidden>
    <div class="${library ? 'siteHeader' : ''}"><div class="${header}">
      <a href="/" class="brand" aria-label="InterviewPlanner home">
        <span class="brand-mark"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 8-4 4 4 4m12-8 4 4-4 4M14.5 4l-5 16"/></svg></span>
        ${library ? 'InterviewPlanner' : '<span>InterviewPlanner</span>'}
      </a>
    </div></div>
    <div class="opening-status" role="status">
      <span aria-hidden="true"><i></i><i></i><i></i></span>
      ${library ? 'Opening bookshelf' : 'Opening InterviewPlanner'}…
    </div>
  </div>`
  return { links, opening }
}
