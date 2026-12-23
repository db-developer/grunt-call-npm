/**
 *  src/test/lib/01.07.utils.take.spec.js: grunt-call-npm
 *
 *  Tests for function take of lib/utils.js
 *
 *  Covers:
 *  - the parameters source, prefix, defaults and schema, also null and undefined
 *  - set values replace the defaults, unset values keep them, unknown keys are ignored
 *  - arrays are copied, invalid values throw with the path of the option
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

describe( "01.07.utils.take.spec.js - Testing function 'take' of module 'lib/utils.js'", function () {
  const utils  = require( "../../lib/utils" );
  const schema = { cmd: "string", args: "strings" };

  [ null, undefined ].forEach(( value ) => {
    it( `should throw a TypeError if 'source' is ${ value } (#181)`, function () {
        expect(() => utils.take( value, "", { }, schema )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should put ${ value } in front of the key in the error if 'prefix' is ${ value } (#181)`, function () {
        expect(() => utils.take({ cmd: "" }, value, { }, schema )).to.throwException(( error ) => {
          expect( error.message ).to.be( `Invalid value for option '${ value }cmd': expected a non-empty string, got ''` );
        });
    });
    it( `should throw a TypeError if 'defaults' is ${ value } and a value is set (#181)`, function () {
        expect(() => utils.take({ cmd: "pack" }, "", value, schema )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
    it( `should throw a TypeError if 'schema' is ${ value } (#181)`, function () {
        expect(() => utils.take({ cmd: "pack" }, "", { }, value )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
  });
  it( "should return 'defaults' itself with the set values (#181)", function () {
      const defaults = { cmd: "help", args: [ ]};
      const result   = utils.take({ cmd: "pack" }, "", defaults, schema );
      expect( result ).to.be(  defaults );
      expect( result ).to.eql({ cmd: "pack", args: [ ]});
  });
  [ null, undefined ].forEach(( value ) => {
    it( `should keep the default if a value is ${ value } (#181)`, function () {
        expect( utils.take({ cmd: value }, "", { cmd: "help" }, schema )).to.eql({ cmd: "help" });
    });
  });
  it( "should ignore keys that are not in 'schema' (#181)", function () {
      expect( utils.take({ cmd: "pack", other: 1 }, "", { }, schema )).to.eql({ cmd: "pack" });
  });
  it( "should copy arrays (#181)", function () {
      const args   = [ "a" ];
      const result = utils.take({ args }, "", { }, schema );
      expect( result.args ).to.eql([ "a" ]);
      expect( result.args ).not.to.be( args );
  });
  it( "should throw a TypeError with the path of an invalid option (#181)", function () {
      expect(() => utils.take({ args: [ 1 ]}, "opts.", { }, schema )).to.throwException(( error ) => {
        expect( error ).to.be.a( TypeError );
        expect( error.message ).to.be( "Invalid value for option 'opts.args': expected an array of strings, got [ 1 ]" );
      });
  });
});
