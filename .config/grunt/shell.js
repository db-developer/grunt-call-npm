/**
 *  © 2024 - 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Grunt configuration of the task "shell": packs build/ into dist/ (npm
 *  pack --pack-destination), and installs the packed tgz into an empty
 *  project for the task "test_package", once with the current and once with
 *  the lowest supported versions of the peer dependencies. The other grunt
 *  plugins use the task "call_npm" for this; this plugin is "call_npm" and
 *  does not run itself in its own build (see docs/design-decisions.md).
 */

module.exports = function ( grunt, options ) {
  const { CURRENT, INSTALL, LOWEST } = options.STRINGS;
  const { name, version, peerDependencies } = options.package;
  const tgz   = `${ name }-${ version }.tgz`;
  const peers = Object.keys( peerDependencies );

  // the versions of the peer dependencies per stage: "current" are the
  // installed devDependencies, "lowest" are the lower bounds ">=X.Y.Z";
  // package.json is read as a file, not every package exports it
  const versions = {
    [ CURRENT ]: ( peer ) => grunt.file.readJSON( `node_modules/${ peer }/package.json` ).version,
    [ LOWEST  ]: ( peer ) => peerDependencies[ peer ].replace( /^>=/, "" )
  };

  /**
   *  Returns the target that installs the tgz and the peer dependencies in
   *  the versions of a stage into its own directory below PACKAGEDIR.
   *
   *  @param  {string} stage "current" or "lowest"
   *  @returns {object} the target configuration
   */
  function install( stage ) {
    return {
      command: [ "npm", INSTALL, `./${ options.DISTDIR }/${ tgz }`,
                 ...peers.map(( peer ) => `${ peer }@${ versions[ stage ]( peer ) }`),
                 "--prefix", `./${ options.PACKAGEDIR }/${ stage }`,
                 "--no-save", "--no-package-lock", "--no-audit", "--no-fund" ].join( " " )
    };
  }

  return {
    npm_pack:  {
      command: `npm pack ./${ options.BUILDDIR } --pack-destination ./${ options.DISTDIR }`
    },
    [ CURRENT ]: install( CURRENT ),
    [ LOWEST  ]: install( LOWEST  )
  }
};
