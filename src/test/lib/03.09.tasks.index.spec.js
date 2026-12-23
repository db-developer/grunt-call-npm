/**
 *  src/test/lib/03.09.tasks.index.spec.js: grunt-call-npm
 *
 *  Tests for lib/tasks/index.js
 *
 *  Covers:
 *  - the exports of lib/tasks/index.js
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

const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );

describe( "03.09.tasks.index.spec.js - Testing module 'lib/tasks/index.js'", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  const tasks   = require( "../../lib/tasks" );

  describe( "Testing exports of module 'tasks'", function () {
    it( "Function 'registerMultiTask' should exist (initial implementation)", function () {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
