#!/usr/bin/env node
// Keep one entry per URL in a recorded HAR, and drop what replay does not need
// (cookies, timings, the recording machine's headers). Run after recording
// tests/fixtures/fonts.har; see tests/support/record-fonts.spec.ts.
import fs from 'node:fs';

const file = process.argv[2] || 'tests/fixtures/fonts.har';
const har = JSON.parse(fs.readFileSync(file, 'utf8'));
const seen = new Set();
const keepHeader = new Set(['content-type', 'access-control-allow-origin', 'cache-control']);
har.log.entries = har.log.entries
  .filter((entry) => !seen.has(entry.request.url) && seen.add(entry.request.url))
  .map((entry) => ({
    startedDateTime: entry.startedDateTime,
    time: 0,
    request: { method: entry.request.method, url: entry.request.url, httpVersion: 'HTTP/2.0', cookies: [], headers: [], queryString: [], headersSize: -1, bodySize: 0 },
    response: {
      status: entry.response.status,
      statusText: entry.response.statusText,
      httpVersion: 'HTTP/2.0',
      cookies: [],
      headers: entry.response.headers.filter((header) => keepHeader.has(header.name.toLowerCase())),
      content: entry.response.content,
      headersSize: -1,
      bodySize: -1,
      redirectURL: '',
    },
    cache: {},
    timings: { send: -1, wait: -1, receive: -1 },
  }));
delete har.log.pages;
har.log.browser = undefined;
fs.writeFileSync(file, JSON.stringify(har, null, 1) + '\n');
console.log(`${file}: ${har.log.entries.length} entries`);
for (const entry of har.log.entries) console.log(`  ${entry.response.status} ${entry.request.url}`);
