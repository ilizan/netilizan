// Keep local development and preview traffic out of the live site's counters.
export function track(page) {
  if (!import.meta.env.PROD || !['ilizan.cn', 'www.ilizan.cn'].includes(location.hostname)) return

  function load(src) {
    const script = document.createElement('script')
    script.async = true
    script.src = src
    document.head.append(script)
  }

  window._hmt ??= []
  load('https://hm.baidu.com/hm.js?45ade4bf8c82aab9f254c608065b1416')
  if (page === 'notes') {
    load('https://js.users.51.la/16469967.js')
    return
  }

  window.dataLayer ??= []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', 'G-M7M1B7K921')
  load('https://www.googletagmanager.com/gtag/js?id=G-M7M1B7K921')

  window.clarity ??= function () { (window.clarity.q ??= []).push(arguments) }
  load('https://www.clarity.ms/tag/lqqsj8cbtx')
}
