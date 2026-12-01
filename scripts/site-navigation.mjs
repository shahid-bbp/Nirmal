const googleHeadTags = [
  {
    marker: 'name="google-site-verification"',
    markup: '<meta name="google-site-verification" content="Jb9Kp8A-JXCf7A7Ik4-pPWPw--JXT6u_c_feXAxkPNw">'
  },
  {
    marker: 'src="https://www.googletagmanager.com/gtm.js?id=GTM-KVLGRS2L"',
    markup: '<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KVLGRS2L"></script>'
  },
  {
    marker: 'function gtag(){dataLayer.push(arguments);}',
    markup: `<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>`
  }
];

export function withGoogleHead(html) {
  if (!/<head\b/i.test(html)) return html;
  const missingTags = googleHeadTags
    .filter(({ marker }) => !html.includes(marker))
    .map(({ markup }) => markup);
  if (missingTags.length === 0) return html;
  return html.replace(/<\/head>/i, `  ${missingTags.join('\n  ')}\n</head>`);
}

export function withoutGoogleHead(html) {
  return html
    .replace(/^[ \t]*<meta name="google-site-verification" content="Jb9Kp8A-JXCf7A7Ik4-pPWPw--JXT6u_c_feXAxkPNw">[ \t]*\r?\n?/gm, '')
    .replace(/^[ \t]*<script async src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-KVLGRS2L"><\/script>[ \t]*\r?\n?/gm, '')
    .replace(/^[ \t]*<script>\r?\n[ \t]*window\.dataLayer = window\.dataLayer \|\| \[\];\r?\n[ \t]*function gtag\(\)\{dataLayer\.push\(arguments\);\}\r?\n[ \t]*gtag\('js', new Date\(\)\);\r?\n[ \t]*<\/script>[ \t]*\r?\n?/gm, '');
}

// Keep navigation in the HTML so every destination also works without JavaScript.
export function withNavigation(html, page) {
  const link = (file, label) => `<a href="${file === 'index' ? '/' : file}"${page === file ? ' aria-current="page"' : ''}>${label}</a>`;
  const submenu = `<div class="nav-about${['about','corporate-strategy','faq'].includes(page) ? ' nav-about-active' : ''}">${link('about','About us')}<details class="about-dropdown"><summary aria-label="About submenu"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></summary><div class="about-submenu">${link('corporate-strategy','Corporate strategy')}${link('faq','FAQ')}</div></details></div>`;
  const nav = (mobile = false) => `<nav class="${mobile ? 'mobile-nav' : 'desktop-nav'}"${mobile ? ' id="mobile-nav"' : ''} aria-label="${mobile ? 'Mobile' : 'Main'} navigation">${link('index','Home')}${submenu}${link('our-story','Our story')}${link('process',mobile ? 'Our process' : 'Process')}${link('products','Products')}${link('blog','Blogs')}${link('contact','Contact us')}</nav>`;
  const header = `<header class="site-header" id="site-header">
    <a class="brand" href="/" aria-label="Keerthi Nirmal home"><img src="assets/our-story/logo.webp" width="158" height="74" alt="Keerthi Nirmal"></a>
    ${nav()}
    <button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu"><span></span><span></span></button>
    ${nav(true)}
    <div class="header-progress" aria-hidden="true"><span></span></div>
  </header>`;
  const updated = html.replace(/<header class="site-header"[^>]*>[\s\S]*?<\/header>/, header)
    .replace(/href="([a-z0-9-]+)\.html([^"]*)"/gi, (_, route, suffix) => `href="${route === 'index' ? '/' : route}${suffix}"`)
    .replace(/href="([^"]*)""+/g, 'href="$1"')
    .replace(/href="([^"]*)"/g, (_, href) => `href="${href.replace(/##+/g, '#').replace(/\?\?+/g, '?')}"`)
    .replaceAll('href="index#faq"', 'href="faq"')
    .replaceAll('href="index"', 'href="/"');
  const styled = updated.includes('href="header.css"')
    ? updated
    : updated.replace('</head>', '  <link rel="stylesheet" href="header.css">\n</head>');
  const navigated = page === 'index' || styled.includes('href="responsive.css"')
    ? styled
    : styled.replace('</head>', '  <link rel="stylesheet" href="responsive.css">\n</head>');
  return page === 'index' ? withGoogleHead(navigated) : withoutGoogleHead(navigated);
}
