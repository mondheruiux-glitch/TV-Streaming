import { PEOPLE, signIn } from './people.mjs';

for (const person of PEOPLE) await signIn(person);
console.log('Local sign-in is ready. Made-up people are listed in backend/people.mjs. Press Ctrl+C to stop.');
if (process.argv.includes('--stay')) setInterval(() => {}, 1 << 30);
