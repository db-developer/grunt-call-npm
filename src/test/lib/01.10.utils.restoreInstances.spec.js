/**
 *  src/test/lib/01.10.utils.restoreInstances.spec.js: grunt-call-npm
 *
 *  Tests for function restoreInstances of lib/utils.js
 *
 *  Covers:
 *  - the parameters opts and raw, also null and undefined
 *  - instances are restored per key, env stays as it is
 *  - opts is not changed
 *
 *//*
 *  Issues:
 *  - #181 refactor: helper functions of the options and tasks modules are not exported, against design-decisions.md
 *
 *  © 2024 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
"use strict";

const expect    = require( "expect.js" );

describe( "01.10.utils.restoreInstances.spec.js - Testing function 'restoreInstances' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( unset ) => {
    it( `should throw a TypeError if 'opts' is ${ unset } (#181)`, function () {
        expect(() => utils.restoreInstances( unset, { })).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should return a copy of 'opts' if 'raw' is ${ unset } (#181)`, function () {
        const opts   = { cwd: ".", quiet: true };
        const result = utils.restoreInstances( opts, unset );
        expect( result ).to.eql( opts );
        expect( result ).not.to.be( opts );
    });
  });
  it( "should take instances from 'raw' and keep the other values of 'opts' (#181)", function () {
      const signal = new AbortController().signal;
      const result = utils.restoreInstances({ cwd: "replaced", signal: { aborted: false }},
                                            { cwd: "<%= template %>", signal });
      expect( result.cwd    ).to.be( "replaced" );
      expect( result.signal ).to.be( signal     );
  });
  it( "should keep 'env', also if 'raw.env' is an instance such as process.env (#181)", function () {
      const env    = { PATH: "replaced" };
      const result = utils.restoreInstances({ env }, { env: process.env });
      expect( result.env ).to.be( env );
  });
  it( "should not change 'opts' (#181)", function () {
      const opts   = { signal: { aborted: false }};
      utils.restoreInstances( opts, { signal: new AbortController().signal });
      expect( opts ).to.eql({ signal: { aborted: false }});
  });
});
