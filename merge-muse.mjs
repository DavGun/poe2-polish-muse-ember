import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
const repo='work/poe2-polish-patch';
const gzip=fs.readFileSync('work/translations.pl.json.gz');
const dict=JSON.parse(zlib.gunzipSync(gzip).toString('utf8'));
const add=JSON.parse(fs.readFileSync('outputs/poe2-polish-gaps-addendum.json','utf8'));
let replaced=0,missing=0,alreadyDifferent=0;
for(const [src,pl] of Object.entries(add)){if(!(src in dict)){missing++;continue;}if(dict[src]===src){dict[src]=pl;replaced++;}else if(dict[src]===pl){}else alreadyDifferent++;}
const cache=path.join(repo,'.cache');fs.mkdirSync(cache,{recursive:true});
fs.writeFileSync(path.join(cache,'translations.pl.json'),JSON.stringify(dict),'utf8');
fs.writeFileSync(path.join(cache,'manifest.json'),JSON.stringify({version:15,updated:'2026-06-12',count:Object.keys(dict).length,localMuseOverrides:replaced},null,2),'utf8');
console.log(JSON.stringify({dictionaryEntries:Object.keys(dict).length,addendumEntries:Object.keys(add).length,replaced,missing,alreadyDifferent,cache:cache},null,2));
