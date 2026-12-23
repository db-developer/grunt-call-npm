/**
 *  © 2024 - 2026, db-developer.
 *  Licensed under the MIT license.
 */

// Generates the API documentation (npx grunt docs).
module.exports = function ( grunt, options ) {
  return {
    api: {
      src:      `${ options.LIBDIR }/**/*.js`,
      dest:     `${ options.APIDIR }/`,
      options: {
        index: {
          dest: `${ options.APIDIR }/../api.index.md`
        }
      }
    }
  };
};
