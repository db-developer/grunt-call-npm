/**
 *  src/test/lib/01.05.utils.isUnset.spec.js: grunt-call-npm
 *
 *  Tests for function isUnset of lib/utils.js
 *
 *  Covers:
 *  - the parameter value: null and undefined count as not set, falsy values do not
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

describe( "01.05.utils.isUnset.spec.js - Testing function 'isUnset' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should return true if 'value' is ${ value } (#181)`, function () {
        expect( utils.isUnset( value )).to.be( true );
    });
  });
  [ false, 0, "", NaN, [ ], { }].forEach(( value ) => {
    it( `should return false for ${ String( value ) || JSON.stringify( value )} (#181)`, function () {
        expect( utils.isUnset( value )).to.be( false );
    });
  });
});
