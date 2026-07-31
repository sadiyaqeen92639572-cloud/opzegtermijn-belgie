// Automated check: JSON-LD FAQPage question count must match visible FAQ_ITEMS count.
// Run before every deploy: node research/check-faq-sync.js
// (pension-alimentaire-belgique shipped with these desynced once — never eyeball this again)
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!jsonLdMatch) { console.error('FAIL: no JSON-LD script block found'); process.exit(1); }
const jsonLd = JSON.parse(jsonLdMatch[1]);
const faqNode = jsonLd['@graph'].find(n => n['@type'] === 'FAQPage');
if (!faqNode) { console.error('FAIL: no FAQPage node in JSON-LD @graph'); process.exit(1); }
const jsonLdCount = faqNode.mainEntity.length;

const faqItemsMatch = html.match(/const FAQ_ITEMS = (\[[\s\S]*?\]);/);
if (!faqItemsMatch) { console.error('FAIL: no FAQ_ITEMS array found in <script>'); process.exit(1); }
const faqItems = eval(faqItemsMatch[1]);
const visibleCount = faqItems.length;

if (jsonLdCount !== visibleCount) {
  console.error(`FAIL: FAQ count mismatch — JSON-LD has ${jsonLdCount}, visible FAQ_ITEMS has ${visibleCount}`);
  process.exit(1);
}

// Also check question text matches 1:1, not just count
let mismatches = 0;
faqNode.mainEntity.forEach((q, i) => {
  if (!faqItems[i] || faqItems[i][0] !== q.name) {
    console.error(`FAIL: question ${i} text mismatch — JSON-LD: "${q.name}" vs visible: "${faqItems[i] ? faqItems[i][0] : '(missing)'}"`);
    mismatches++;
  }
});
if (mismatches > 0) process.exit(1);

console.log(`PASS: ${jsonLdCount} FAQ questions in sync (JSON-LD = visible), text matches 1:1.`);
