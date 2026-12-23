/**
 *  © 2024 - 2026, db-developer.
 *  Licensed under the MIT license.
 */

module.exports = function ( grunt, options ) {
  return {
    npm_pack:  {
      command: `npm pack ./${ options.BUILDDIR } --pack-destination ./${ options.DISTDIR }`
    }
  }
};
