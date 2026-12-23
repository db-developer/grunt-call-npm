/**
 *  src/test/lib/10.00.plugin.spec.js: grunt-call-npm
 *
 *  Tests for the Grunt plugin interface tasks/tasks.js
 *
 *  Covers:
 *  - the Grunt plugin interface tasks/tasks.js: its export and the
 *    registration of the task call_npm
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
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
const plugin    = require( "../../tasks/tasks" );

describe( "10.00.plugin.spec.js - Testing grunt plugin interface 'tasks/tasks.js'", function () {
  let env;

  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(( value ) => { env = value; done(); })
                 .catch(( error ) => { done( error ); });
  });

  describe( "Testing exports of module 'tasks/tasks'", function () {
    it( "'plugin' should exist (initial implementation)", function () {
        expect( plugin ).not.to.be( undefined  );
        expect( plugin ).not.to.be( null       );
        expect( plugin ).to.be.a(   "function" );
    });
    it( "'plugin' should register the multitask 'call_npm'", function () {
        const calls = [ ];
        plugin({ registerMultiTask: ( ...args ) => { calls.push( args ); }});
        expect( calls.length    ).to.be( 1 );
        expect( calls[ 0 ][ 0 ] ).to.be( "call_npm" );
        expect( calls[ 0 ][ 1 ] ).to.be.a( "string"   );
        expect( calls[ 0 ][ 2 ] ).to.be.a( "function" );
    });
    it( "'plugin' should be callable with parameter 'grunt' {grunt}", function () {
        expect(() => { plugin( env.grunt ) }).not.to.throwException(/* ( error ) => { console.log( "....", error )} */);
    });
  });
});
