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

test('Standard, 75 guests, 1 hr, 108 mi RT', function () {
  var q = quote('standard', 75, 1, MI);
  assert.equal(q.breakdown.staffCount, 1);
  assert.equal(q.breakdown.resourceCount, 1);
  assert.equal(q.breakdown.staffing, 45);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.breakdown.perGuest, 450);
  assert.equal(q.breakdown.travel, 82.08);
  assert.equal(q.quotedSubtotal, 877.08);
  assert.equal(q.tax, 61.4);
  assert.equal(q.total, 938.48);
  assert.equal(q.overCapacity, true);
});

test('Standard, 75 guests, 2 hr, 108 mi RT', function () {
  var q = quote('standard', 75, 2, MI);
  assert.equal(q.breakdown.staffing, 90);
  assert.equal(q.quotedSubtotal, 922.08);
  assert.equal(q.tax, 64.55);
  assert.equal(q.total, 986.63);
});

test('Standard, 75 guests, 3 hr, 108 mi RT', function () {
  var q = quote('standard', 75, 3, MI);
  assert.equal(q.breakdown.staffing, 135);
  assert.equal(q.quotedSubtotal, 967.08);
  assert.equal(q.tax, 67.7);
  assert.equal(q.total, 1034.78);
});

test('Lean, 75 guests, 3 hr, 108 mi RT', function () {
  var q = quote('lean', 75, 3, MI);
  assert.equal(q.breakdown.staffing, 135);
  assert.equal(q.breakdown.resourceFee, 200);
  assert.equal(q.breakdown.perGuest, 243.75);
  assert.equal(q.quotedSubtotal, 660.83);
  assert.equal(q.tax, 46.26);
  assert.equal(q.total, 707.09);
});

test('Premium + 1 add-on, 75 guests, 3 hr, 108 mi RT', function () {
  var q = quote('premium', 75, 3, MI, 1);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.breakdown.perGuest, 450);
  assert.equal(q.breakdown.addOns, 250);
  assert.equal(q.quotedSubtotal, 1217.08);
  assert.equal(q.tax, 85.2);
  assert.equal(q.total, 1302.28);
});

test('Lean floor: 25 guests, 1 hr, 0 mi -> $500 + tax', function () {
  var q = quote('lean', 25, 1, 0);
  assert.equal(q.breakdown.staffing, 45);
  assert.equal(q.breakdown.minimumApplied, true);
  assert.equal(q.quotedSubtotal, 500);
  assert.equal(q.tax, 35);
  assert.equal(q.total, 535);
});

test('staffing stays at one person above 75 guests', function () {
  assert.equal(calc.staffCount(75), 1);
  assert.equal(calc.staffCount(76), 1);
  assert.equal(calc.staffCount(150), 1);
  var q = quote('standard', 150, 2, 0);
  assert.equal(q.breakdown.staffCount, 1);
  assert.equal(q.breakdown.staffing, 90);
});

test('resources stay at one above 100 guests, and capacity note remains', function () {
  assert.equal(calc.resourceCount(100), 1);
  assert.equal(calc.resourceCount(101), 1);
  var q = quote('standard', 101, 3, 0);
  assert.equal(q.breakdown.resourceCount, 1);
  assert.equal(q.breakdown.resourceFee, 300);
  assert.equal(q.overCapacity, true);
});

test('starting-at values floor to $500 minimum', function () {
  assert.equal(calc.startingAmount('lean'), 500);
  assert.equal(calc.startingAmount('standard'), 500);
  assert.equal(calc.startingAmount('premium'), 500);
});

test('travel uses round-trip miles at $0.76', function () {
  assert.equal(calc.travelFeeFromRoundTrip(108), 82.08);
  assert.equal(calc.travelFeeFromOneWay(54), 82.08);
});
