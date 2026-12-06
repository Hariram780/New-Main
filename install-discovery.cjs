const fs=require('node:fs');const path=require('node:path');
const root=process.cwd(), html=path.join(root,'index.html');
if(!fs.existsSync(html)||!fs.existsSync(path.join(root,'app.js')))throw Error('Run from Echo project root');
let text=fs.readFileSync(html,'utf8');if(!text.includes('forgotten-heading'))throw Error('Expected Echo section not found; no changes made');
if(!text.includes('forgotten-discovery.js')){if(!/<\/body>/i.test(text))throw Error('Missing body end');fs.copyFileSync(html,html+'.discovery-backup');text=text.replace(/<\/body>/i,'  <script src="forgotten-discovery.js"></script>\n</body>');fs.writeFileSync(html,text);}
console.log('Discovery installed. Refresh Echo.');
