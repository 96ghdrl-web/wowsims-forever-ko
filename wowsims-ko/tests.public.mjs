import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metadataFile,verifyMetadata} from './check-release.mjs';

const source=readFileSync('wowsims-forever-ko.user.js','utf8');
const meta=metadataFile(source);
verifyMetadata(Buffer.from(source),Buffer.from(meta));
assert.match(meta,/^\/\/ @version\s+\d+\.\d+\.\d+$/m);
const expected=JSON.parse(readFileSync('wowsims-ko/coffee-public.json','utf8'));
const embedded='const {url,key}='+JSON.stringify(expected)+';';
assert.equal(source.split(embedded).length,2);
assert.match(expected.url,/^https:\/\/[a-z0-9]{20}\.supabase\.co\/rest\/v1\/rpc\/ko_coffee_prod_v1$/);
assert.match(expected.key,/^sb_publishable_[\w-]+$/);
const checkedSource=source.replace(embedded,'');
for(const forbidden of [
  /supabase\.co|\/functions\/v1\/report-ingest|\/wowko-admin-api/i,
  /report-preview|auto-collection|collector-backlog|mock-releases|DO-NOT-PUBLISH|ko_admin_coffee|ko_coffee_preview/,
  /sb_(?:publishable|secret)_[\w-]+|BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[\w]{28,}/,
  /wowsims-forever-ko-admin\b|가상 예금주|가상은행|공개 금지|한글 패치 개선에 참여해 주세요/,
]){
  assert.doesNotMatch(checkedSource,forbidden);
}
assert.match(source,/function mountCoffee/);
console.log('Public package metadata, TEST isolation, and read-only public endpoint passed.');
