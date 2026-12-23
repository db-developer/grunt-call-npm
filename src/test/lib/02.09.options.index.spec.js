/**
 *  src/test/lib/02.09.options.index.spec.js: grunt-call-npm
 *
 *  Tests for lib/options/index.js
 *
 *  Covers:
 *  - the exports of lib/options/index.js
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Lint the whole code base with separate ESLint config sections
 *  - #5 Adapt AGENTS.md to this plugin
 *  - #58 test: drop the pre-Node-16 error messages, the async IIFEs and the console output in the tests
 *  - #42 test: align the spec files with the test conventions
 *  - #134 test: unify the file headers of the test files
 *  - #151 test: document the test suites: issues and covered test cases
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
const constants = require( "./00.00.constants" );

describe( "02.09.options.index.spec.js - Testing module 'lib/options/index.js'", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  const options = require( "../../lib/options" );

  describe( "Testing exports of module 'options'", function () {
    it( "Function 'toArgs' should exist (initial implementation)", function () {
        expect( options.toArgs ).not.to.be( undefined  );
        expect( options.toArgs ).not.to.be( null       );
        expect( options.toArgs ).to.be.a(   "function" );
    });
  });
});
