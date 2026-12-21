CHASE TRADERS - SETUP
1. Replace https://www.chasetraders.com with your real domain in: index.html, privacy.html, terms.html, thank-you.html, 404.html, robots.txt, sitemap.xml
2. FORMS (important): a static site cannot receive form data by itself. Create a free form at formspree.io (it validates on the server and filters spam; turn on its reCAPTCHA/hCaptcha option) and paste the URL into FORM_ENDPOINT in js/main.js. Until then the form only opens the visitor's email app.
3. Analytics: put your Google Analytics 4 ID in GA_ID in js/main.js. It loads only after a visitor clicks Accept.
4. Upload the whole folder to Netlify / Cloudflare Pages (uses _headers) or Vercel (uses vercel.json). GitHub Pages cannot set security headers - put Cloudflare in front of it. Keep 404.html in the root.
5. After going live, test the site at securityheaders.com and check the browser console (F12) for any blocked resources.
6. seeds.html was merged into agricultural-goods.html. Old links redirect automatically (_redirects for Netlify/Cloudflare, vercel.json for Vercel).
