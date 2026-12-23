/**
 *  src/test/lib/01.03.utils.KINDS.spec.js: grunt-call-npm
 *
 *  Tests for constant KINDS of lib/utils.js
 *
 *  Covers:
 *  - the kinds and the valid values they name
 *  - the test of every kind with valid and invalid values, also null and undefined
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

describe( "01.03.utils.KINDS.spec.js - Testing constant 'KINDS' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  it( "should name the valid values of every kind (#181)", function () {
      expect( Object.keys( utils.KINDS )).to.eql([ "boolean", "string", "strings", "env", "stdio" ]);
      expect( utils.KINDS.boolean.expected ).to.be( "true or false"                   );
      expect( utils.KINDS.string.expected  ).to.be( "a non-empty string"              );
      expect( utils.KINDS.strings.expected ).to.be( "an array of strings"             );
      expect( utils.KINDS.env.expected     ).to.be( "an object"                       );
      expect( utils.KINDS.stdio.expected   ).to.be( "a non-empty string or an array"  );
  });

  // kind: [ valid values ], [ invalid values ]
  const table = {
    boolean:  [[ true, false ],                            [ "true", 0, [ ]]],
    string:   [[ "a" ],                                    [ "", new String( "a" ), [ "a" ]]],
    strings:  [[[ ], [ "a", "" ]],                         [ "a", [ "a", 1 ]]],
    env:      [[{ }, Object.create( null ), process.env ], [ [ ], new Map(), "a" ]],
    stdio:    [[ "pipe", [ "pipe", "inherit" ], [ ]],      [ "", { }, 1 ]]
  };

  Object.entries( table ).forEach(([ kind, [ valid, invalid ]]) => {
    [ null, undefined ].forEach(( value ) => {
      it( `test of kind '${ kind }' should return false if 'value' is ${ value } (#181)`, function () {
          expect( utils.KINDS[ kind ].test( value )).to.be( false );
      });
    });
    it( `test of kind '${ kind }' should return true for its valid values (#181)`, function () {
        valid.forEach(( value ) => { expect( utils.KINDS[ kind ].test( value )).to.be( true ); });
    });
    it( `test of kind '${ kind }' should return false for invalid values (#181)`, function () {
        invalid.forEach(( value ) => { expect( utils.KINDS[ kind ].test( value )).to.be( false ); });
    });
  });
});
