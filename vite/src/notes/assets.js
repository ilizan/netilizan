// Only reference media from the original notes. Keep archived HTML and CSS out of dist.
const files = import.meta.glob('../../archive/cmd/**/*.{png,jpg,pdf,pptx,msi}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function asset(path) {
  return files['../../archive/cmd/' + path]
}
