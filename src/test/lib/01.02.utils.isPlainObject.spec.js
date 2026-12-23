/**
 *  src/test/lib/01.02.utils.isPlainObject.spec.js: grunt-call-npm
 *
 *  Tests for function isPlainObject of lib/utils.js
 *
 *  Covers:
 *  - the parameter value, also null and undefined
 *  - object literals, objects without prototype, instances, arrays, primitives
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

describe( "01.02.utils.isPlainObject.spec.js - Testing function 'isPlainObject' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  [ null, undefined ].forEach(( value ) => {
    it( `should return false if 'value' is ${ value } (#181)`, function () {
        expect( utils.isPlainObject( value )).to.be( false );
    });
  });
  it( "should return true for an object literal (#181)", function () {
      expect( utils.isPlainObject({ })).to.be( true );
      expect( utils.isPlainObject({ a: 1 })).to.be( true );
  });
  it( "should return true for an object without prototype (#181)", function () {
      expect( utils.isPlainObject( Object.create( null ))).to.be( true );
  });
  it( "should return false for an array (#181)", function () {
      expect( utils.isPlainObject([ ])).to.be( false );
  });
  it( "should return false for instances of classes (#181)", function () {
      class Foo { }
      expect( utils.isPlainObject( new Foo())).to.be( false );
      expect( utils.isPlainObject( new Date())).to.be( false );
      expect( utils.isPlainObject( new AbortController().signal )).to.be( false );
  });
  it( "should return false for process.env, which has a prototype of its own (#181)", function () {
      expect( utils.isPlainObject( process.env )).to.be( false );
  });
  [ "a", 1, true ].forEach(( value ) => {
    it( `should return false for ${ JSON.stringify( value )} (#181)`, function () {
        expect( utils.isPlainObject( value )).to.be( false );
    });
  });
  it( "should return false for a function (#181)", function () {
      expect( utils.isPlainObject( function () { })).to.be( false );
  });
});
