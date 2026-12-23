/**
 *  src/test/lib/01.00.utils.spec.js: grunt-call-npm
 *
 *  Tests for lib/utils.js
 *
 *  Covers:
 *  - the module loads
 *  - the exports of the module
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

describe( "01.00.utils.spec.js - Testing module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  describe( "Testing exports of module 'utils'", function () {
    [ "isNonEmptyString", "isPlainObject", "invalid", "isUnset", "object", "take",
      "rawOpts", "restore", "restoreInstances", "toSpawnError", "toExitError" ].forEach(( name ) => {
      it( `Function '${ name }' should exist (#181)`, function () {
          expect( utils[ name ] ).not.to.be( undefined  );
          expect( utils[ name ] ).not.to.be( null       );
          expect( utils[ name ] ).to.be.a(   "function" );
      });
    });
    it( "Constant 'KINDS' should exist (#181)", function () {
        expect( utils.KINDS ).not.to.be( undefined );
        expect( utils.KINDS ).not.to.be( null      );
        expect( utils.KINDS ).to.be.an(  "object"  );
    });
  });
});
