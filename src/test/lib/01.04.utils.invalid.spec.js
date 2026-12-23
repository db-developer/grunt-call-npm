/**
 *  src/test/lib/01.04.utils.invalid.spec.js: grunt-call-npm
 *
 *  Tests for function invalid of lib/utils.js
 *
 *  Covers:
 *  - the parameters path, expected and value, also null and undefined
 *  - the type and the message of the returned error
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

describe( "01.04.utils.invalid.spec.js - Testing function 'invalid' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should name 'path' as ${ value } if it is ${ value } (#181)`, function () {
        expect( utils.invalid( value, "true or false", 1 ).message )
              .to.be( `Invalid value for option '${ value }': expected true or false, got 1` );
    });
    it( `should name 'expected' as ${ value } if it is ${ value } (#181)`, function () {
        expect( utils.invalid( "dryrun", value, 1 ).message )
              .to.be( `Invalid value for option 'dryrun': expected ${ value }, got 1` );
    });
    it( `should name 'value' as ${ value } if it is ${ value } (#181)`, function () {
        expect( utils.invalid( "dryrun", "true or false", value ).message )
              .to.be( `Invalid value for option 'dryrun': expected true or false, got ${ value }` );
    });
  });
  it( "should return a TypeError, not throw it (#181)", function () {
      expect( utils.invalid( "cmd", "a non-empty string", "" )).to.be.a( TypeError );
  });
  it( "should show the value as util.inspect does (#181)", function () {
      expect( utils.invalid( "opts.cwd", "a non-empty string", "" ).message )
            .to.be( "Invalid value for option 'opts.cwd': expected a non-empty string, got ''" );
      expect( utils.invalid( "args", "an array of strings", [ "a", 1 ]).message )
            .to.be( "Invalid value for option 'args': expected an array of strings, got [ 'a', 1 ]" );
  });
});
