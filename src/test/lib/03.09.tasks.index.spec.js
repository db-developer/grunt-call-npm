/**
 *  © 2024, slashlib.org.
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
    it( "Function 'registerMultiTask' should exist", function () {
        expect( tasks.registerMultiTask ).not.to.be( undefined  );
        expect( tasks.registerMultiTask ).not.to.be( null       );
        expect( tasks.registerMultiTask ).to.be.a(   "function" );
    });
  });
});
