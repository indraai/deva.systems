// Systems Deva test file
// Copyright ©2000-2026 Quinn Michaels; All rights reserved.  
// Owner Signature Required For Lawful Use.  
// Distributed under VLA:24296120490769123430 LICENSE.md
// Saturday, November 28, 2026 - 6:15:10 AM PST

const {expect} = require('chai')
const SystemsDeva = require('./index.js');

describe(SystemsDeva.me.name, () => {
  beforeEach(() => {
    return SystemsDeva.init()
  });
  it('Check the DEVA Object', () => {
    expect(SystemsDeva).to.be.an('object');
    expect(SystemsDeva).to.have.property('agent');
    expect(SystemsDeva).to.have.property('vars');
    expect(SystemsDeva).to.have.property('listeners');
    expect(SystemsDeva).to.have.property('methods');
    expect(SystemsDeva).to.have.property('modules');
  });
})
