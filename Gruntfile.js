/**
 *  © 2024 - 2026, db-developer.
 *  Licensed under the MIT license.
 */
"use strict";

const path          = require( "path"            );
const strings       = require( "./.config/strings" );

// The directories are joined with "/" (path.posix.join), not with the
// separator of the platform: the task configuration uses them as file system
// paths and in glob patterns, which know only "/" (see docs/grunt.md).
const env = {
  APIDIR:       path.posix.join( `${ strings.DOCS }`, `${ strings.API }.md`  ),
  BUILDDIR:     `${ strings.BUILD }`,
  CONFDIR:      `${ strings.DOT   }${ strings.CONFIG }`,
  COVERAGEDIR:  path.posix.join( `${ strings.DIST }`, `${ strings.COVERAGE }` ),
  DOCSDIR:      `${ strings.DOCS  }`,
  DISTDIR:      `${ strings.DIST  }`,
  LIBDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.LIB }`     ),
  PACKAGEDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }`, `${ strings.PACKAGE }` ),
  PKGTESTDIR:   path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.PACKAGE }` ),
  SRCDIR:       `${ strings.SRC   }`,
  STRINGS:      strings,
  TASKSDIR:     path.posix.join( `${ strings.SRC  }`, `${ strings.TASKS }`   ),
  TEMPLATEDIR:  path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TEMPLATES }` ),
  TESTDIR:      path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.LIB }` ),
  TMPDIR:       path.posix.join( `${ strings.SRC  }`, `${ strings.TEST  }`, `${ strings.TMP }` )
};

const GRUNTCONFDIR = path.join( process.cwd(), env.CONFDIR, strings.GRUNT );

module.exports = function( grunt ) {

  require( "load-grunt-config" )( grunt, { configPath: GRUNTCONFDIR, data: env });
  require( "load-grunt-tasks"  )( grunt );

  // run all: tests, API documentation, build and the test of the packed plugin
  grunt.registerTask( strings.ALL,     [ strings.TEST, strings.DOCS, strings.BUILD,
                                         strings.TESTPACKAGE ]);

  // run build: lint, then write the package into build/ (runs no tests)
  grunt.registerTask( strings.BUILD,   [ strings.ESLINT,   `${ strings.CLEAN }:build`,
                                         strings.MKDIR,    `${ strings.COPY  }:build`,
                                         strings.JSONFILE,  strings.BUILDRO ]);

  grunt.registerTask( strings.BUILDRO, [ strings.CALL_ROLLUP ]);

  // run coverage
  grunt.registerTask( strings.COVERAGE, [ strings.ESLINT, strings.CLEAN, strings.MKDIR,
                                          `${ strings.COPY }:test`,
                                          `${ strings.NYCMOCHA }:${ strings.TESTCOVER }` ]);

  // run default
  grunt.registerTask( strings.DEFAULT, [ strings.ALL ]);

  // run dist: clean dist and pack build into dist (npm pack --pack-destination)
  grunt.registerTask( strings.DIST,    [ `${ strings.CLEAN }:dist`, `${ strings.SHELL }:npm_pack` ]);

  // run docs
  grunt.registerTask( strings.DOCS,    [ strings.ESLINT, strings.JSDOC2MD ]);

  // run test
  grunt.registerTask( strings.TEST,    [ strings.CHKOUTDATED, strings.ESLINT, strings.CLEAN,
                                         strings.MKDIR, `${ strings.COPY }:test`,
                                         `${ strings.NYCMOCHA }:${ strings.TESTCOVER }` ]);

  // run test_package: pack build/ into dist/, install the tgz into an empty
  // project twice (the current and the lowest supported versions of the peer
  // dependencies) and run the plugin there; run build first. The installs run
  // with shell, not call_npm: this plugin does not run itself in its own build
  grunt.registerTask( strings.TESTPACKAGE, [ strings.DIST,
                                             `${ strings.CLEAN }:${ strings.PACKAGE }`,
                                             `${ strings.SHELL }:${ strings.CURRENT }`,
                                             `${ strings.SHELL }:${ strings.LOWEST  }`,
                                             `${ strings.NYCMOCHA }:${ strings.PACKAGE }` ]);
};
