/**
 *  © 2024, slashlib.org.
 */
"use strict";

const expect    = require( "expect.js"   );
const constants = require( "./00.00.constants" );

describe( "09.00.index.spec.js - Testing module 'lib/index.js'", function () {
  // mocha waits for the hook, so no test runs before the test environment is resolved (#58)
  before( function ( done ) {
    constants.env.then(() => { done(); })
                 .catch(( error ) => { done( error ); });
  });

  const idx     = require( "../../lib/index" );

  describe( "Testing exports of module 'index'", function () {
    it( "Function 'registerMultiTask' should exist", function () {
        expect( idx.registerMultiTask ).not.to.be( undefined  );
        expect( idx.registerMultiTask ).not.to.be( null       );
        expect( idx.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
