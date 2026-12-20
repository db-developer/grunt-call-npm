/**
 *  © 2024, slashlib.org.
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
    it( "'plugin' should exist", function () {
        expect( plugin ).not.to.be( undefined  );
        expect( plugin ).not.to.be( null       );
        expect( plugin ).to.be.a(   "function" );
    });
    it( "'plugin' should register", function () {
        expect(() => { plugin( env.grunt ) }).not.to.throwException(/* ( error ) => { console.log( "....", error )} */);
    });
  });
});
