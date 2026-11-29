import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const dest=path.resolve(process.env.OUTPUT_DIR||'dist');fs.mkdirSync(dest,{recursive:true});
const result=await build({
  entryPoints:['src/main.js'], bundle:true, format:'iife', write:false, outdir:'build',
  minify:true, target:['chrome110'], legalComments:'inline', loader:{'.webp':'dataurl'},
  plugins:[{
    name:'embedded-mp3',
    setup(build) {
      build.onLoad({filter:/\.mp3$/}, ({path: filename}) => ({
        contents: 'export default '+JSON.stringify('data:audio/mpeg;base64,'+fs.readFileSync(filename).toString('base64')),
        loader:'js'
      }));
    }
  }]
});
const js=result.outputFiles.find(f=>f.path.endsWith('.js')).text;
const css=result.outputFiles.find(f=>f.path.endsWith('.css'))?.text||'';
let html=fs.readFileSync('index.html','utf8').replace(/<script\s+type="module"\s+src="\/src\/main\.js"><\/script>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>');
const notice=fs.readFileSync('THIRD_PARTY_NOTICES.md','utf8')+'\n\nThree.js license:\n'+fs.readFileSync('node_modules/three/LICENSE','utf8');
html=html.replace('</head>',()=>'<style>'+css+'</style>\n<!--\n'+notice.replace(/-->/g,'-- >')+'\n-->\n</head>');
const filename=process.env.OUTPUT_NAME||'花间慢行_吊灯交互修复版.html';
fs.writeFileSync(path.join(dest,filename),html);
fs.writeFileSync(path.join(dest,'index.html'),html);
console.log('Standalone offline HTML saved:',path.join(dest,filename),Math.round(Buffer.byteLength(html)/1024)+'KB');
