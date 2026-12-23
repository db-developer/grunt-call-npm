/**
 *  src/test/lib/01.09.utils.restore.spec.js: grunt-call-npm
 *
 *  Tests for function restore of lib/utils.js
 *
 *  Covers:
 *  - the parameters value and raw, also null and undefined
 *  - instances of classes are taken from raw, everything else from value
 *  - the entries of arrays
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

describe( "01.09.utils.restore.spec.js - Testing function 'restore' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( unset ) => {
    it( `should return 'value' if 'raw' is ${ unset } (#181)`, function () {
        const value = { a: 1 };
        expect( utils.restore( value, unset )).to.be( value );
    });
    it( `should return ${ unset } if 'value' is ${ unset } and 'raw' is no instance (#181)`, function () {
        expect( utils.restore( unset, { a: 1 })).to.be( unset );
    });
    it( `should return 'raw' if 'value' is ${ unset } and 'raw' is an instance (#181)`, function () {
        const raw = new AbortController().signal;
        expect( utils.restore( unset, raw )).to.be( raw );
    });
  });
  it( "should return 'raw' if it is an instance of a class (#181)", function () {
      const raw = new AbortController().signal;
      expect( utils.restore({ aborted: false }, raw )).to.be( raw );
  });
  it( "should return 'value' if 'raw' is a plain object (#181)", function () {
      const value = { a: "replaced" };
      expect( utils.restore( value, { a: "<%= template %>" })).to.be( value );
      expect( utils.restore( value, Object.create( null ))).to.be( value );
  });
  it( "should return 'value' if 'raw' is a primitive (#181)", function () {
      expect( utils.restore( "replaced", "<%= template %>" )).to.be( "replaced" );
  });
  it( "should return 'value' if 'raw' is an array and 'value' is not (#181)", function () {
      const value = { a: 1 };
      expect( utils.restore( value, [ new AbortController().signal ])).to.be( value );
  });
  it( "should restore the entries of arrays (#181)", function () {
      const signal = new AbortController().signal;
      const result = utils.restore([ "pipe", { }, "inherit" ], [ "pipe", signal ]);
      expect( result ).to.have.length( 3 );
      expect( result[ 0 ]).to.be( "pipe"    );
      expect( result[ 1 ]).to.be( signal    );
      expect( result[ 2 ]).to.be( "inherit" );
  });
});
