/**
 *  © 2024, slashlib.org.
 *
 *  Initial tests - to be run in advance to any other test.
 *
 */
"use strict";

const assert    = require( "assert" ); // use nodes default assertions
const constants = require( "./00.00.constants" );

describe( "00.01.initial.spec.js", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  describe( "Testing for prerequisites.", function () {
    it( "Check for availability of assertion library 'expect.js'", function () {
        assert.doesNotThrow(() => {
           require( "expect.js" );
        }, undefined, "Missing assertion framework 'expect.js'" );
    });
  });
});
