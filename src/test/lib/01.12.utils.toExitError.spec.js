/**
 *  src/test/lib/01.12.utils.toExitError.spec.js: grunt-call-npm
 *
 *  Tests for function toExitError of lib/utils.js
 *
 *  Covers:
 *  - the parameters error, child and npmcmd, also null and undefined
 *  - the message names the npm command and the exit code or the signal
 *  - the output of stderr is appended, the original error is kept in cause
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

describe( "01.12.utils.toExitError.spec.js - Testing function 'toExitError' of module 'lib/utils.js'", function () {
  const utils  = require( "../../lib/utils" );
  // stands in for the child process that grunt.util.spawn returns
  const exited = { exitCode: 1, signalCode: null };
  const killed = { exitCode: null, signalCode: "SIGTERM" };

  [ null, undefined ].forEach(( unset ) => {
    it( `should throw a TypeError if 'error' is ${ unset } and 'child' is set (#181)`, function () {
        expect(() => utils.toExitError( unset, exited, "run" )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should return 'error' unchanged if 'child' is ${ unset } (#181)`, function () {
        const error = new Error( "not found" );
        expect( utils.toExitError( error, unset, "run" )).to.be( error );
    });
    it( `should name only npm if 'npmcmd' is ${ unset } (#181)`, function () {
        expect( utils.toExitError( new Error( "" ), exited, unset ).message ).to.be( "npm failed with exit code 1" );
    });
  });
  it( "should name the npm command and the exit code and keep the error in 'cause' (#181)", function () {
      const error  = new Error( "" );
      const result = utils.toExitError( error, exited, "run" );
      expect( result         ).to.be.an( Error );
      expect( result.message ).to.be( "'npm run' failed with exit code 1" );
      expect( result.cause   ).to.be( error );
  });
  it( "should name the signal that ended the process (#181)", function () {
      expect( utils.toExitError( new Error( "" ), killed, "run" ).message ).to.be( "'npm run' was ended by signal SIGTERM" );
  });
  it( "should append the message of 'error' (#181)", function () {
      expect( utils.toExitError( new Error( "some reason" ), exited, "run" ).message )
            .to.be( "'npm run' failed with exit code 1:\nsome reason" );
  });
});
