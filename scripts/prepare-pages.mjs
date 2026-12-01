// Retain hashed JavaScript/CSS/font for people with an older tab open. In particular,
// a lazy map import must not become a missing file after a deployment.
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
if(!existsSync('dist/index.html'))throw Error('Run npm run build before preparing Pages.');
writeFileSync('dist/.nojekyll','');
// This branch is an already-built GitHub Pages artifact, not Vercel's source.
// Vercel must deploy the Vite project from main instead of rebuilding this branch.
writeFileSync('dist/vercel.json',JSON.stringify({git:{deploymentEnabled:false}},null,2)+'\n');
let retained=0;
for(const suffix of ['', '^', '^^']){
 const ref='refs/remotes/origin/gh-pages'+suffix;
 let files=[];
 try{files=execFileSync('git',['ls-tree','-r','--name-only',ref,'--','assets'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split('\n');}catch{continue;}
 for(const file of files){
  if(!/^assets\/[A-Za-z0-9_-]+\.(js|css|woff2)$/.test(file))continue;
  const target=join('dist',file);if(existsSync(target))continue;
  mkdirSync('dist/assets',{recursive:true});
  writeFileSync(target,execFileSync('git',['show',`${ref}:${file}`],{maxBuffer:10*1024*1024}));retained++;
 }
}
console.log(`Prepared Pages with ${retained} previous JavaScript/CSS/font assets retained.`);
