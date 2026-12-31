'use strict';
/* Run: node --test js/leads.test.js */
var test = require('node:test');
var assert = require('node:assert/strict');
var fs = require('node:fs');
var path = require('node:path');

var source = fs.readFileSync(path.join(__dirname, '../functions/api/leads.js'), 'utf8');
var leads = import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

/* Sends a body through the real handler with Cortado stubbed out. */
async function sentToCortado(body) {
  var handler = (await leads).onRequestPost;
  var realFetch = globalThis.fetch;
  var sent = null;
  globalThis.fetch = async function (url, options) {
    sent = JSON.parse(options.body);
    return new Response(JSON.stringify({ submission_id: 'test' }), { status: 202 });
  };
  try {
    var request = new Request('https://example.com/api/leads', {
      method: 'POST',
      body: JSON.stringify(Object.assign({
        customer_email: 'guest@example.com',
        event_date: '2027-03-05'
      }, body))
    });
    var response = await handler({ request: request, env: { CORTADO_API_KEY: 'test' } });
    assert.equal(response.status, 202);
  } finally {
    globalThis.fetch = realFetch;
  }
  return sent;
}

['Solo', 'Duo', 'Signature', 'custom'].forEach(function (setup) {
  test(setup + ' setup is sent as Signature and kept in the notes', async function () {
    var sent = await sentToCortado({ event_type: setup, tier: setup.toLowerCase(), tier_label: setup });
    assert.equal(sent.event_type, 'Signature');
    assert.match(sent.additional_info, new RegExp('^Setup: ' + setup + '$', 'm'));
    assert.doesNotMatch(sent.additional_info, /Event type:/);
  });
});

test('a tier alone is sent as Signature', async function () {
  var sent = await sentToCortado({ tier: 'duo' });
  assert.equal(sent.event_type, 'Signature');
  assert.match(sent.additional_info, /Setup: duo/);
});

test('a real event type is sent using the Cortado identifier', async function () {
  assert.equal((await sentToCortado({ event_type: 'wedding', tier_label: 'Duo' })).event_type, 'Wedding');
  assert.equal((await sentToCortado({ event_type: 'NonProfit' })).event_type, 'NonProfit');
});

test('a message with no event type is sent as Signature', async function () {
  assert.equal((await sentToCortado({ message: 'Hello' })).event_type, 'Signature');
});

test('an unknown event type is kept in the notes', async function () {
  var sent = await sentToCortado({ event_type: 'Golf tournament' });
  assert.equal(sent.event_type, 'Signature');
  assert.match(sent.additional_info, /Event type: Golf tournament/);
});
