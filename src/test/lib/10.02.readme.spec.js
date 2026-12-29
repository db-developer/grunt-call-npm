/**
 *  src/test/lib/10.02.readme.spec.js: grunt-call-npm
 *
 *  Compares the code examples in README.md with their tested copies, so that
 *  a change of only one side fails. The copies are run by
 *  10.01.readme.examples.spec.js and src/test/package/90.01.package.spec.js.
 *
 *  Covers:
 *  - every code block of the README has a tested copy or is an exception
 *    with a reason
 *  - the other direction: a changed example, a missing copy, an unknown block
 *    and an outdated exception are reported
 *
 *//*
 *  Issues:
 *  - #249 test: compare the README examples with their tested copies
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

const fs     = require( "fs"        );
const path   = require( "path"      );
const expect = require( "expect.js" );

const README = fs.readFileSync( path.resolve( __dirname, "../../../README.md" ), "utf8" );

/** The files with the tested copies of the examples, normalized. */
const COPIES = [ "10.01.readme.examples.spec.js",
                 "../templates/readme/call_npm.js",
                 "../templates/package/Gruntfile.js" ]
               .map(( file ) => normalize( fs.readFileSync( path.resolve( __dirname, file ), "utf8" )));

/** The blocks without a tested copy; each entry is the whole code of exactly one block. */
const EXCEPTIONS = [
  { language: "bash", code: "npm install grunt-call-npm --save-dev", reason: "installation" },
  { language: "bash", code: "grunt call_npm",                        reason: "90.01 runs the task: target 'valid'" },
  { language: "bash", code: "DRYRUN=true grunt call_npm",            reason: "90.01 runs the task: target 'valid' with DRYRUN=true" },
  { language: "bash", code: "DRYRUN= grunt call_npm",                reason: "90.01 runs the task: target 'valid' with DRYRUN=\"\"" }
];

/**
 *  Returns the fenced code blocks of a Markdown text, also indented ones.
 *
 *  @param  {string} markdown the Markdown text
 *  @return {Array<{language: string, code: string, line: number}>} the blocks
 *          with the line of their opening fence
 */
function getBlocks( markdown ) {
  return [ ...markdown.matchAll( /^[ \t]*(`{3,}|~{3,})[ \t]*([^\s`]*)[^\n]*\n([\s\S]*?)^[ \t]*\1[`~]*[ \t]*\r?$/gm )]
         .map(( match ) => ({ language: match[ 2 ], code: match[ 3 ],
                              line:     markdown.slice( 0, match.index ).split( "\n" ).length }));
}

/**
 *  Returns JavaScript code without comments and white space.
 *
 *  @param  {string} code the code of an example or of a copy
 *  @return {string} the normalized code
 */
function normalize( code ) {
  return code.replace( /\/\*[\s\S]*?\*\//g, "" ).replace( /\/\/.*$/gm, "" ).replace( /\s+/g, "" );
}

/**
 *  Returns the parts of an example. A line with nothing but '// ...' says that
 *  the example leaves out code there, which the copy adds.
 *
 *  @param  {string} code the code of an example
 *  @return {Array<string>} the parts, not normalized
 */
function getParts( code ) {
  return code.split( /^[ \t]*\/\/ \.\.\.[ \t]*\r?$/m );
}

/**
 *  Checks whether a copy contains all parts of an example, in their order.
 *
 *  @param  {string} copy the normalized code of the copy
 *  @param  {string} code the code of the example
 *  @return {boolean} false also for a part without code
 */
function hasExample( copy, code ) {
  let from = 0;
  return getParts( code ).map( normalize ).every(( part ) => {
    const index = copy.indexOf( part, from );
    from = index + part.length;
    return part !== "" && index >= 0;
  });
}

/**
 *  Checks whether an exception names a block.
 *
 *  @param  {Object} exception an entry of EXCEPTIONS
 *  @param  {Object} block     a block of 'getBlocks'
 *  @return {boolean} true, if language and code are the same
 */
function isException( exception, block ) {
  return exception.language === block.language && exception.code === block.code.trim();
}

/**
 *  Checks that every code block is accounted for.
 *
 *  @param  {string}        markdown   the Markdown text
 *  @param  {Array<string>} copies     the normalized code of the copies
 *  @param  {Array<Object>} exceptions the blocks without a copy
 *  @return {Array<string>} a message for every block without a copy and for
 *          every exception that does not match exactly one block
 */
function findProblems( markdown, copies, exceptions ) {
  const blocks = getBlocks( markdown );
  return [
    ...blocks.filter(( block ) => !exceptions.some(( exception ) => isException( exception, block )))
             .filter(( block ) => !copies.some(( copy ) => hasExample( copy, block.code )))
             .map(( block ) => `README.md:${ block.line } (${ block.language }) differs from its tested copy`),
    ...exceptions.filter(( exception ) => blocks.filter(( block ) => isException( exception, block )).length !== 1 )
                 .map(( exception ) => `the exception '${ exception.code }' does not match exactly one block`)
  ];
}

describe( "10.02.readme.spec.js", function () {
  const examples = getBlocks( README ).filter(( block ) => !EXCEPTIONS.some(( exception ) => isException( exception, block )));

  describe( "Testing the examples of the README (#249)", function () {
    it( "should find examples with a copy (#249)", function () {
        expect( examples ).not.to.be.empty();
    });
    it( "every code block should have a tested copy or be an exception (#249)", function () {
        expect( findProblems( README, COPIES, EXCEPTIONS )).to.eql([]);
    });
  });

  describe( "Testing that a change of the README is reported (#249)", function () {
    examples.forEach(({ language, code, line }) => {
      getParts( code ).forEach(( part, index ) => {
        it( `line ${ line } (${ language }), part ${ index + 1 } should differ from its copy, if it is changed (#249)`, function () {
            const changed = README.replace( part, () => part.replace( /[({]/, "$&changed" ));

            expect( changed ).not.to.be( README );
            expect( findProblems( changed, COPIES, EXCEPTIONS ))
              .to.eql([ `README.md:${ line } (${ language }) differs from its tested copy` ]);
        });
      });
    });
    EXCEPTIONS.forEach(({ language, code }) => {
      it( `'${ code }' should be unknown and its exception outdated, if it is changed (#249)`, function () {
          const { line } = getBlocks( README ).find(( block ) => isException({ language, code }, block ));
          const changed  = README.replace( `\n${ code }\n`, () => `\n${ code } changed\n` )
                                 .replace( `\n${ code }\r\n`, () => `\n${ code } changed\r\n` );

          expect( findProblems( changed, COPIES, EXCEPTIONS ))
            .to.eql([ `README.md:${ line } (${ language }) differs from its tested copy`,
                      `the exception '${ code }' does not match exactly one block` ]);
      });
    });
  });

  describe( "Testing the comparison (#249)", function () {
    const BLOCK     = "```bash\nrun\n```\n";
    const EXCEPTION = { language: "bash", code: "run", reason: "test" };
    const OUTDATED  = "the exception 'run' does not match exactly one block";

    it( "a missing copy should be reported (#249)", function () {
        expect( findProblems( README, [], EXCEPTIONS ).length ).to.be( examples.length );
    });
    [[ "without a language",               "```\nunknown( 1 );\n```\n",                1, ""   ],
     [ "with a space before the language", "text\n\n``` js\nunknown( 1 );\n```\n",     3, "js" ],
     [ "in a list",                        "- text\n\n  ```js\n  unknown( 1 );\n  ```\n", 3, "js" ],
     [ "with tildes",                      "~~~js\nunknown( 1 );\n~~~\n",              1, "js" ],
     [ "with CRLF",                        "```js\r\nunknown( 1 );\r\n```\r\n",        1, "js" ],
     [ "with nothing but a comment",       "```js\n// unknown\n```\n",                 1, "js" ]].forEach(([ title, markdown, line, language ]) => {
      it( `an unknown block ${ title } should be reported (#249)`, function () {
          expect( findProblems( markdown, COPIES, []))
            .to.eql([ `README.md:${ line } (${ language }) differs from its tested copy` ]);
      });
    });
    it( "an exception that does not match exactly one block should be reported (#249)", function () {
        expect( findProblems( BLOCK,              [], [ EXCEPTION ])).to.eql([]);
        expect( findProblems( "",                 [], [ EXCEPTION ])).to.eql([ OUTDATED ]);
        expect( findProblems( `${ BLOCK }${ BLOCK }`, [], [ EXCEPTION ])).to.eql([ OUTDATED ]);
    });
    it( "comments, white space and line endings should not matter (#249)", function () {
        expect( normalize( "/* why */ run( 1, // one\r\n     2 );\r\n" )).to.be( "run(1,2);" );
    });
    it( "a copy that is commented out should not count (#249)", function () {
        expect( hasExample( normalize( "/* run( 1 ); */\n// run( 1 );\n" ), "run( 1 );" )).to.be( false );
    });
    it( "the parts of an example should be in the copy in their order (#249)", function () {
        const example = "first();\n// ...\nsecond();\n";

        expect( hasExample( "first();added();second();", example )).to.be( true  );
        expect( hasExample( "second();added();first();", example )).to.be( false );
        expect( hasExample( "first();added();",          example )).to.be( false );
    });
  });
});
