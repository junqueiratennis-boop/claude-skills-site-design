X=$1; rm -f $X.out.js; (echo -n "window.DATA=";cat w.json)>data.js
npx esbuild $X.js --bundle --minify --format=iife --outfile=$X.out.js --log-level=warning
echo "<meta charset=utf-8><style>@font-face{font-family:Fr;src:url(fredoka-latin-700-normal.woff2);font-weight:700}@font-face{font-family:Fr;src:url(fredoka-latin-600-normal.woff2);font-weight:600}</style><canvas id=c width=1080 height=1920></canvas><script src=data.js></script><script src=$X.out.js></script>">$X.html
