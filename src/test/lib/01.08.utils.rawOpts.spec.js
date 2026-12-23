/**
 *  src/test/lib/01.08.utils.rawOpts.spec.js: grunt-call-npm
 *
 *  Tests for function rawOpts of lib/utils.js
 *
 *  Covers:
 *  - the parameters grunt and task, also null and undefined
 *  - opts of the target replaces opts of the task level
 *  - templates as target or options, tasks without a name
 *
 *  The raw configuration comes from a hand-written stub of 'grunt.config.getRaw';
 *  02.02.options.instances.spec.js tests the same with real Grunt tasks.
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

describe( "01.08.utils.rawOpts.spec.js - Testing function 'rawOpts' of module 'lib/utils.js'", function () {
  const utils = require( "../../lib/utils" );

  // a stub of grunt whose raw configuration is 'config'
  const gruntstub = ( config ) => ({ config: { getRaw: ( keys ) => keys.reduce(( value, key ) => value?.[ key ], config )}});
  const task      = { name: "call_npm", target: "t" };

  [ null, undefined ].forEach(( value ) => {
    it( `should return undefined if 'grunt' is ${ value } (#181)`, function () {
        expect( utils.rawOpts( value, task )).to.be( undefined );
        expect( utils.rawOpts( value, value )).to.be( undefined );
    });
    it( `should throw a TypeError if 'task' is ${ value } and 'grunt' is set (#181)`, function () {
        expect(() => utils.rawOpts( gruntstub({ }), value )).to.throwException(( error ) => {
          expect( error ).to.be.a( TypeError );
        });
    });
  });
  it( "should return undefined for a task without a name (#181)", function () {
      expect( utils.rawOpts( gruntstub({ }), { target: "t" })).to.be( undefined );
  });
  it( "should return opts of the target (#181)", function () {
      const opts = { cwd: "target" };
      const grunt = gruntstub({ call_npm: { options: { opts: { cwd: "task" }}, t: { options: { opts }}}});
      expect( utils.rawOpts( grunt, task )).to.be( opts );
  });
  it( "should return opts of the task level if the target has none (#181)", function () {
      const opts  = { cwd: "task" };
      const grunt = gruntstub({ call_npm: { options: { opts }, t: { options: { cmd: "pack" }}}});
      expect( utils.rawOpts( grunt, task )).to.be( opts );
      expect( utils.rawOpts( gruntstub({ call_npm: { options: { opts }, t: { }}}), task )).to.be( opts );
  });
  it( "should return undefined if neither the target nor the task level has opts (#181)", function () {
      expect( utils.rawOpts( gruntstub({ call_npm: { t: { }}}), task )).to.be( undefined );
      expect( utils.rawOpts( gruntstub({ }), task )).to.be( undefined );
  });
  it( "should return undefined if the target is a template (#181)", function () {
      const grunt = gruntstub({ call_npm: { options: { opts: { cwd: "task" }}, t: "<%= other %>" }});
      expect( utils.rawOpts( grunt, task )).to.be( undefined );
  });
  it( "should return undefined if the options of the target are a template (#181)", function () {
      const grunt = gruntstub({ call_npm: { options: { opts: { cwd: "task" }}, t: { options: "<%= other %>" }}});
      expect( utils.rawOpts( grunt, task )).to.be( undefined );
  });
});
