import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';

// DB2 exports include quoted commas, line breaks and escaped double quotes.
function csv(text) {
 const rows=[];
 let row=[], field='', quoted=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){
   if(ch==='"'&&text[i+1]==='"'){field+='"';i++;}
   else if(ch==='"')quoted=false;
   else field+=ch;
  }else if(ch==='"'&&field==='')quoted=true;
  else if(ch===','){row.push(field);field='';}
  else if(ch==='\n'){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field='';}
  else field+=ch;
 }
 if(row.length||field)rows.push([...row,field]);
 return rows;
}
const tables={items:['ItemSparse','Display_lang'],spells:['SpellName','Name_lang'],enchants:['SpellItemEnchantment','Name_lang']};
const version='1.60.1.71139';
export function link(table,locale='koKR'){
 return `https://wago.tools/db2/${tables[table][0]}/csv?build=${version}&locale=${locale}`;
}
export const clean=name=>name?.normalize('NFC').replace(/’/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
export const isKo=name=>!!name&&/[가-힣]/u.test(name)&&!/[<>\[\]{}]/u.test(name)&&!name.includes('|');
const readTable=(table,lang)=>csv(gunzipSync(fs.readFileSync(`research/v2/${table}-${lang}.csv.gz`)).toString('utf8'));
export function data(table, lang){
 const [header,...rows]=readTable(table,lang);
 const col=header.indexOf(tables[table][1]);
 return new Map(rows.map(r=>[Number(r[0]),r[col]]));
}
export function enchantPoints(){
 const [header,...rows]=readTable('enchants','en');
 const cols=[0,1,2].map(n=>header.indexOf(`EffectPointsMin_${n}`));
 return new Map(rows.map(r=>[Number(r[0]),cols.map(i=>r[i])]));
}
