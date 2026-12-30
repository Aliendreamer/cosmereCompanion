import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { getSecurityRules } from 'firebase-admin/security-rules';

import { announce, connect } from './firebase.ts';

// Puts the rules in firestore.rules in force.
const rules = readFileSync(join(import.meta.dirname, '../../firestore.rules'), 'utf8');
const app = connect();
announce(app);
await getSecurityRules(app).releaseFirestoreRulesetFromSource(rules);

console.log('The rules in firestore.rules are in force.');
