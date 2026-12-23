/**
 *  src/test/package/90.01.package.spec.js: grunt-call-npm
 *
 *  Test of the packed plugin: 'grunt test_package' packs build/ into dist/
 *  and installs the tgz twice into an empty project below
 *  src/test/tmp/package/: with the current ("current") and with the lowest
 *  supported ("lowest") version of the peer dependency grunt. This test runs
 *  the plugin there through Grunt. It does not run with 'grunt test'.
 *
 *  Covers:
 *  - the installed plugin: tasks/tasks.js and lib/index.js
 *  - the peer dependencies: resolved inside the empty project, in the
 *    version of the stage
 *  - a target that runs npm, with its effect on package.json
 *  - the dry run: by the environment variable DRYRUN and by the option
 *    dryrun, both without an effect
 *  - the README example 'DRYRUN= grunt call_npm': an empty DRYRUN runs npm
 *  - an invalid option and a missing target, with their messages
 *
 *//*
 *  Issues:
 *  - #128 ci: test the packed plugin with the current and the lowest peer dependencies (test_package)
 *  - #162 docs: DRYRUN changed the behavior of 3.1.0, and the versioning rule does not cover environment variables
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

const fs                         = require( "fs"            );
const path                       = require( "path"          );
const { spawnSync }              = require( "child_process" );
const expect                     = require( "expect.js"     );
const { name, peerDependencies } = require( "../../../package.json" );

/**
 *  The directory of the empty projects, one per stage.
 *
 *  @type {string}
 */
const PACKAGEDIR  = path.resolve( __dirname, "../tmp/package" );

/**
 *  The files of the empty project: package.json, Gruntfile and run.js.
 *
 *  @type {string}
 */
const TEMPLATEDIR = path.resolve( __dirname, "../templates/package" );

/**
 *  Reads the version of a package below a node_modules directory. The
 *  package.json is read as a file: not every package exports it.
 *
 *  @param  {string} modules the node_modules directory
 *  @param  {string} peer    the name of the package
 *  @returns {string} the version of the package
 */
function versionOf( modules, peer ) {
  return JSON.parse( fs.readFileSync( path.join( modules, peer, "package.json" ), "utf8" )).version;
}

/**
 *  Reads package.json of the empty project.
 *
 *  @param  {string} cwd the directory of the empty project
 *  @returns {Object} the parsed package.json
 */
function packageOf( cwd ) {
  return JSON.parse( fs.readFileSync( path.join( cwd, "package.json" ), "utf8" ));
}

/**
 *  The expected version of a peer dependency per stage, as the task
 *  configuration shell installs it.
 *
 *  @type {Object<string, function(string): string>}
 */
const STAGES = {
  current: ( peer ) => versionOf( path.resolve( __dirname, "../../../node_modules" ), peer ),
  lowest:  ( peer ) => peerDependencies[ peer ].replace( /^>=/, "" )
};

/**
 *  Runs a target of the task call_npm in an empty project.
 *
 *  The environment variable DRYRUN of the test run is not passed on; the
 *  caller sets it with 'dryrun'.
 *
 *  @param  {string} cwd      the directory of the empty project
 *  @param  {string} target   the target of call_npm
 *  @param  {string} [dryrun] the value of DRYRUN for the run; not set if omitted
 *  @returns {{status: number, output: string}} exit code and the output
 */
function runGrunt( cwd, target, dryrun ) {
  const env = { ...process.env };
  delete env.DRYRUN;
  if ( dryrun !== undefined ) { env.DRYRUN = dryrun; }
  const result = spawnSync( process.execPath, [ "run.js", `call_npm:${ target }` ],
                            { cwd, env, encoding: "utf8" });
  return { status: result.status, output: `${ result.stdout }${ result.stderr }` };
}

for ( const [ stage, expected ] of Object.entries( STAGES )) {
  describe( `90.01.package.spec.js - Testing the packed plugin with the ${ stage } versions (#128)`, function() {
    this.timeout( 60000 );

    const cwd    = path.join( PACKAGEDIR, stage );
    const plugin = path.join( cwd, "node_modules", name );

    before(() => { fs.cpSync( TEMPLATEDIR, cwd, { recursive: true }); });

    it( "Plugin should be installed with 'tasks/tasks.js' and 'lib/index.js' (#128)", () => {
      expect( fs.existsSync( path.join( plugin, "tasks", "tasks.js" ))).to.be( true );
      expect( fs.existsSync( path.join( plugin, "lib",   "index.js" ))).to.be( true );
    });

    for ( const peer of Object.keys( peerDependencies )) {
      it( `'${ peer }' should resolve inside the empty project, in version ${ expected( peer ) } (#128)`, () => {
        const file = require.resolve( peer, { paths: [ plugin ]});
        expect( file.startsWith( path.join( cwd, "node_modules", peer ) + path.sep )).to.be( true );
        expect( versionOf( path.join( cwd, "node_modules" ), peer )).to.be( expected( peer ));
      });
    }

    // runs before target 'valid', which changes package.json
    it( "Target 'valid' with DRYRUN=true should succeed without changing package.json (#128)", () => {
      const result = runGrunt( cwd, "valid", "true" );
      expect( result.status ).to.be( 0 );
      expect( packageOf( cwd ).version ).to.be( "1.0.0" );
      expect( packageOf( cwd ).description ).to.be( undefined );
    });

    it( "Target 'dryrun' should succeed without changing package.json (#128)", () => {
      const result = runGrunt( cwd, "dryrun" );
      expect( result.status ).to.be( 0 );
      expect( packageOf( cwd ).version ).to.be( "1.0.0" );
    });

    it( "Target 'valid' should set version and description in package.json (#128)", () => {
      const result = runGrunt( cwd, "valid" );
      expect( result.status ).to.be( 0 );
      const pkg = packageOf( cwd );
      expect([ pkg.name, pkg.version, pkg.description ]).to.eql([ "consumer", "2.0.0", "two words" ]);
    });

    // the README example 'DRYRUN= grunt call_npm': an environment that sets
    // DRYRUN for another tool empties it for the Grunt run; package.json is
    // reset first, so that the change shows that npm ran
    it( "Target 'valid' with DRYRUN=\"\" should run npm and change package.json (#162)", () => {
      fs.copyFileSync( path.join( TEMPLATEDIR, "package.json" ), path.join( cwd, "package.json" ));
      const result = runGrunt( cwd, "valid", "" );
      expect( result.status ).to.be( 0 );
      expect( packageOf( cwd ).version ).to.be( "2.0.0" );
    });

    // the targets that must fail check the message as well: a task can also
    // fail for a reason that nobody expected
    it( "Target 'invalid' (option dryrun: \"true\") should fail with the reason (#128)", () => {
      const result = runGrunt( cwd, "invalid" );
      expect( result.status ).not.to.be( 0 );
      expect( result.output ).to.contain( "Invalid value for option 'dryrun': expected true or false, got 'true'" );
    });

    it( "Target 'missing' should fail with the message of Grunt (#128)", () => {
      const result = runGrunt( cwd, "missing" );
      expect( result.status ).not.to.be( 0 );
      expect( result.output ).to.contain( "Required config property \"call_npm.missing\" missing" );
    });
  });
}
