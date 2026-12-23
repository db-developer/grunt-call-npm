/**
 *  src/test/lib/01.01.utils.isNonEmptyString.spec.js: grunt-call-npm
 *
 *  Tests for function isNonEmptyString of lib/utils.js
 *
 *  Covers:
 *  - the parameter value, also null and undefined
 *  - strings with and without characters, boxed strings, other types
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

describe( "01.01.utils.isNonEmptyString.spec.js - Testing function 'isNonEmptyString' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should return false if 'value' is ${ value } (#181)`, function () {
        expect( utils.isNonEmptyString( value )).to.be( false );
    });
  });
  it( "should return true for a string with characters (#181)", function () {
      expect( utils.isNonEmptyString( "a" )).to.be( true );
      expect( utils.isNonEmptyString( " " )).to.be( true );
  });
  it( "should return false for an empty string (#181)", function () {
      expect( utils.isNonEmptyString( "" )).to.be( false );
  });
  it( "should return false for a boxed string (#181)", function () {
      expect( utils.isNonEmptyString( new String( "a" ))).to.be( false );
  });
  [ 1, true, [ "a" ], { }].forEach(( value ) => {
    it( `should return false for ${ JSON.stringify( value )} (#181)`, function () {
        expect( utils.isNonEmptyString( value )).to.be( false );
    });
  });
});
