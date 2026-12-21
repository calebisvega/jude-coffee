'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var calc = require('./booking-calculator.js');

function quote(tier, guests, hours, roundTripMiles, addOnCount) {
  return calc.calculate({
    tier: tier,
    guestCount: guests,
    durationHours: hours,
    roundTripMiles: roundTripMiles == null ? 0 : roundTripMiles,
    addOnCount: addOnCount || 0
  });
}

var MI = 108; // round-trip miles used in the earlier spec vectors

test('Duo, 75 guests, 1 hr, 108 mi RT uses two staff at the Standard rate', function () {
  var q = quote('duo', 75, 1, MI);
  assert.equal(q.breakdown.staffCount, 2);
  assert.equal(q.breakdown.resourceCount, 1);
  assert.equal(q.breakdown.staffing, 90);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.breakdown.perGuest, 450);
  assert.equal(q.breakdown.travel, 82.08);
  assert.equal(q.quotedSubtotal, 922.08);
  assert.equal(q.tax, 64.55);
  assert.equal(q.total, 986.63);
  assert.equal(q.overCapacity, true);
});

test('Solo, 75 guests, 1 hr, 108 mi RT uses one staff at the Standard rate', function () {
  var q = quote('solo', 75, 1, MI);
  assert.equal(q.breakdown.staffCount, 1);
  assert.equal(q.breakdown.resourceCount, 1);
  assert.equal(q.breakdown.staffing, 45);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.breakdown.perGuest, 450);
  assert.equal(q.breakdown.travel, 82.08);
  assert.equal(q.quotedSubtotal, 877.08);
  assert.equal(q.tax, 61.4);
  assert.equal(q.total, 938.48);
});

test('Duo, 75 guests, 3 hr, 108 mi RT', function () {
  var q = quote('duo', 75, 3, MI);
  assert.equal(q.breakdown.staffing, 270);
  assert.equal(q.quotedSubtotal, 1102.08);
  assert.equal(q.tax, 77.15);
  assert.equal(q.total, 1179.23);
});

test('Solo, 75 guests, 3 hr, 108 mi RT', function () {
  var q = quote('solo', 75, 3, MI);
  assert.equal(q.breakdown.staffing, 135);
  assert.equal(q.quotedSubtotal, 967.08);
  assert.equal(q.tax, 67.7);
  assert.equal(q.total, 1034.78);
});

test('missing tier defaults to Duo', function () {
  var q = quote(undefined, 75, 3, MI);
  assert.equal(q.breakdown.staffCount, 2);
  assert.equal(q.breakdown.staffing, 270);
  assert.equal(q.total, 1179.23);
});

test('former Lean and Premium tiers use Duo staffing and Standard rates', function () {
  ['lean', 'premium', 'standard'].forEach(function (tier) {
    var q = quote(tier, 75, 3, MI, 1);
    assert.equal(q.breakdown.staffCount, 2);
    assert.equal(q.breakdown.resourceFee, 300);
    assert.equal(q.breakdown.perGuest, 450);
    assert.equal(q.breakdown.addOns, 0);
    assert.equal(q.quotedSubtotal, 1102.08);
    assert.equal(q.total, 1179.23);
  });
});

test('Solo and Duo differ only by staffing', function () {
  var solo = quote('solo', 75, 2, MI);
  var duo = quote('duo', 75, 2, MI);
  assert.equal(duo.breakdown.staffing - solo.breakdown.staffing, 90);
  assert.equal(duo.breakdown.resourceFee, solo.breakdown.resourceFee);
  assert.equal(duo.breakdown.perGuest, solo.breakdown.perGuest);
  assert.equal(duo.breakdown.travel, solo.breakdown.travel);
  assert.equal(duo.quotedSubtotal - solo.quotedSubtotal, 90);
});

test('Solo floor: 25 guests, 1 hr, 0 mi -> $500 + tax', function () {
  var q = quote('solo', 25, 1, 0);
  assert.equal(q.breakdown.staffing, 45);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.breakdown.minimumApplied, true);
  assert.equal(q.quotedSubtotal, 500);
  assert.equal(q.tax, 35);
  assert.equal(q.total, 535);
});

test('Solo stays at one barista through 100 guests', function () {
  assert.equal(calc.staffCount('solo', 100), 1);
  var solo = quote('solo', 100, 2, 0);
  assert.equal(solo.breakdown.staffCount, 1);
  assert.equal(solo.breakdown.staffing, 90);
  assert.equal(calc.effectiveTier('solo', 100), 'solo');
});

test('over 100 guests uses two baristas even when Solo is selected', function () {
  assert.equal(calc.staffCount('solo', 101), 2);
  assert.equal(calc.effectiveTier('solo', 101), 'duo');
  var solo = quote('solo', 101, 2, 0);
  var duo = quote('duo', 101, 2, 0);
  assert.equal(solo.breakdown.staffCount, 2);
  assert.equal(solo.breakdown.staffing, 180);
  assert.equal(solo.quotedSubtotal, duo.quotedSubtotal);
  assert.equal(solo.breakdown.resourceCount, 1);

  var large = quote('solo', 150, 2, 0);
  assert.equal(large.breakdown.staffCount, 2);
  assert.equal(large.breakdown.staffing, 180);
});

test('Duo uses two baristas at 100 guests and below', function () {
  assert.equal(calc.staffCount('duo', 100), 2);
  var duo = quote('duo', 50, 2, 0);
  assert.equal(duo.breakdown.staffCount, 2);
  assert.equal(duo.breakdown.staffing, 180);
});

test('resources stay at one above 100 guests, and capacity note remains', function () {
  assert.equal(calc.resourceCount(100), 1);
  assert.equal(calc.resourceCount(101), 1);
  var q = quote('duo', 101, 3, 0);
  assert.equal(q.breakdown.resourceCount, 1);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.overCapacity, true);
});

test('starting-at values floor to $500 minimum', function () {
  assert.equal(calc.startingAmount('solo'), 500);
  assert.equal(calc.startingAmount('duo'), 500);
});

test('travel uses round-trip miles at $0.76', function () {
  assert.equal(calc.travelFeeFromRoundTrip(108), 82.08);
  assert.equal(calc.travelFeeFromOneWay(54), 82.08);
});
