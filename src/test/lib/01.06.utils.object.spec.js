/**
 *  src/test/lib/01.06.utils.object.spec.js: grunt-call-npm
 *
 *  Tests for function object of lib/utils.js
 *
 *  Covers:
 *  - the parameters value and path, also null and undefined
 *  - plain objects are returned unchanged, anything else throws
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

describe( "01.06.utils.object.spec.js - Testing function 'object' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( unset ) => {
    it( `should return a new empty object if 'value' is ${ unset } (#181)`, function () {
        const first = utils.object( unset, "opts" );
        expect( first ).to.eql({ });
        expect( utils.object( unset, "opts" )).not.to.be( first );
    });
    it( `should return a plain object if 'path' is ${ unset } (#181)`, function () {
        const value = { cwd: "." };
        expect( utils.object( value, unset )).to.be( value );
    });
    it( `should name 'path' as ${ unset } in the error if it is ${ unset } (#181)`, function () {
        expect(() => utils.object( 1, unset )).to.throwException(( error ) => {
          expect( error.message ).to.be( `Invalid value for option '${ unset }': expected an object, got 1` );
        });
    });
  });
  it( "should return a plain object itself, not a copy (#181)", function () {
      const value = { cwd: "." };
      expect( utils.object( value, "opts" )).to.be( value );
  });
  [ [ ], "a", 1, new Map() ].forEach(( value ) => {
    it( `should throw a TypeError for ${ value?.constructor?.name } (#181)`, function () {
        expect(() => utils.object( value, "opts" )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
          expect( error.message ).to.match( /^Invalid value for option 'opts': expected an object, got / );
        });
    });
  });
});
