
<br><a name="module_grunt-call-npm/options/callnpm"></a>

## grunt-call-npm/options/callnpm
> src/lib/options/callnpm.js: grunt-call-npm
> 
>  Provides default options and arguments for executing npm commands
>  from Grunt tasks.


* [grunt-call-npm/options/callnpm](#module_grunt-call-npm/options/callnpm)
    * [.getArguments()](#module_grunt-call-npm/options/callnpm.getArguments) ⇒ <code>Object</code>
    * [.getDryrun([value])](#module_grunt-call-npm/options/callnpm.getDryrun) ⇒ <code>boolean</code>
    * [.getOptions()](#module_grunt-call-npm/options/callnpm.getOptions) ⇒ <code>Object</code>
    * [.getNpmCli([env], [execPath], [platform], [exists])](#module_grunt-call-npm/options/callnpm.getNpmCli) ⇒ <code>string</code> \| <code>null</code>
    * [.toCommand(npmcli, cmd, [args])](#module_grunt-call-npm/options/callnpm.toCommand) ⇒ <code>Object</code>
    * [.getTaskOptions(task, [grunt])](#module_grunt-call-npm/options/callnpm.getTaskOptions) ⇒ <code>Object</code>
    * [.toArgs(grunt, task, [options])](#module_grunt-call-npm/options/callnpm.toArgs) ⇒ <code>Object</code>


<br><a name="module_grunt-call-npm/options/callnpm.getArguments"></a>

### grunt-call-npm/options/callnpm.getArguments() ⇒ <code>Object</code>
> Returns the default arguments for call_npm task.

**Returns**: <code>Object</code> - Default arguments { cmd, args, dryrun }  

<br><a name="module_grunt-call-npm/options/callnpm.getDryrun"></a>

### grunt-call-npm/options/callnpm.getDryrun([value]) ⇒ <code>boolean</code>
> Determines whether the task runs as a dry run (#127). The first of
>  these that is set applies:
> 
>  1. the option `dryrun`: `true` or `false`; `null` and `undefined`
>     count as not set;
>  2. the environment variable `DRYRUN`: `"true"` or `"false"`; not set
>     or `""` counts as not set;
>  3. the default `false`.
> 
>  `DRYRUN` is read only if the option is not set.

**Returns**: <code>boolean</code> - `true` for a dry run  
**Throws**:

- <code>TypeError</code> If `value` is neither `true`, `false`,
                                  `null` nor `undefined`, or if the option
                                  is not set and `DRYRUN` is neither
                                  `"true"`, `"false"` nor `""`. Strings
                                  are not accepted as option values.


| Param | Type | Description |
| --- | --- | --- |
| [value] | <code>boolean</code>, <code>null</code> | The value of the option `dryrun` |


<br><a name="module_grunt-call-npm/options/callnpm.getOptions"></a>

### grunt-call-npm/options/callnpm.getOptions() ⇒ <code>Object</code>
> Returns the default options for the `call_npm` task.
> 
>  These defaults are used as a base and will be merged with
>  task-specific options provided via `task.options()`.

**Returns**: <code>Object</code> - default options object  
**Properties**

| Name | Type | Description |
| --- | --- | --- |
| cwd | <code>string</code> | Path to `current working directory` |
| env | <code>Object</code> | default environment |
| quiet | <code>boolean</code> | run in quiet mode |
| stdio | <code>string</code> | how to handle io between parent and child process  There is no `shell` default: npm is spawned without a shell (see `toCommand`). |


<br><a name="module_grunt-call-npm/options/callnpm.getNpmCli"></a>

### grunt-call-npm/options/callnpm.getNpmCli([env], [execPath], [platform], [exists]) ⇒ <code>string</code> \| <code>null</code>
> Returns the path of npm's command line script `npm-cli.js`.
> 
>  The script is searched in this order:
>    1. `env.npm_execpath`, if it names an existing `npm-cli.js` (npm sets
>       it when it runs Grunt; `npx` may set it to `npx-cli.js` instead).
>    2. Next to the Node.js binary: `<dir>/node_modules/npm/bin/npm-cli.js`
>       on Windows, `<dir>/../lib/node_modules/npm/bin/npm-cli.js` elsewhere.
> 
>  A parameter that is `null` or `undefined` falls back to the current
>  process (`process.env`, `process.execPath`, `process.platform`) and to
>  `fs.existsSync`.

**Returns**: <code>string</code> \| <code>null</code> - Path of `npm-cli.js`, or `null` if it is not
                                found and the platform is not Windows (then
                                `npm` itself can be spawned without a shell)  
**Throws**:

- <code>Error</code> If `npm-cli.js` is not found on Windows


| Param | Type | Description |
| --- | --- | --- |
| [env] | <code>Object</code> | Environment variables |
| [execPath] | <code>string</code> | Path of the Node.js binary |
| [platform] | <code>string</code> | Operating system platform |
| [exists] | <code>function</code> | Returns true if a file exists |


<br><a name="module_grunt-call-npm/options/callnpm.toCommand"></a>

### grunt-call-npm/options/callnpm.toCommand(npmcli, cmd, [args]) ⇒ <code>Object</code>
> Returns the command and arguments that run `npm <cmd> <args>` without
>  a shell, which avoids the deprecation warning DEP0190 (issue #6).

**Returns**: <code>Object</code> - `{ cmd, args }` for `grunt.util.spawn`  

| Param | Type | Description |
| --- | --- | --- |
| npmcli | <code>string</code>, <code>null</code> | Path of `npm-cli.js` (see `getNpmCli`);                                if missing, `npm` is spawned directly |
| cmd | <code>string</code> | The npm command, e.g. `pack` |
| [args] | <code>Array</code> | Arguments passed after `cmd` |


<br><a name="module_grunt-call-npm/options/callnpm.getTaskOptions"></a>

### grunt-call-npm/options/callnpm.getTaskOptions(task, [grunt]) ⇒ <code>Object</code>
> Returns task-specific options for the `call_npm` task.
> 
>  The returned object is a merge of the default options and the
>  options provided via `task.options()`.
> 
>  Note:
>  - The options of the task, except `opts`, are copied with
>    `structuredClone` first (#178): a function anywhere in them, also under
>    a key the task does not know, throws a `DataCloneError`. `opts` is not
>    copied, because Grunt has turned instances of classes in it into plain
>    objects that keep their functions; they are restored instead (#120).
>  - The options of the task are validated as the README, section
>    "Option values", describes it (#97): not set, `undefined` and `null`
>    apply the default; unknown keys are ignored; any other invalid value
>    throws.
>  - Exception: properties of `opts` that the plugin does not know are passed
>    on unchanged; they are options of `child_process::spawn`.
>  - Grunt copies instances of classes into plain objects. With `grunt`, those in
>    `opts` and `opts.stdio` (e.g. an `AbortSignal`) are taken from the
>    configuration instead (#120).
>  - The values of `opts.env` and the content of `opts.stdio` are not
>    checked; Node.js validates them.
>  - The options of the task are not changed; arrays and `opts.env` are copied.
>  - `dryrun` is resolved by `getDryrun()`: if the option is not set, the
>    environment variable `DRYRUN` decides (#127).

**Returns**: <code>Object</code> - Resolved task options; `exec` only if it is set  
**Throws**:

- <code>TypeError</code> If an option has an invalid value, with the message
                             `Invalid value for option '<path>': expected <valid values>, got <value>`,
                             or if `DRYRUN` has an invalid value (see `getDryrun`)
- <code>DOMException</code> `DataCloneError`, if an option outside `opts` holds a function


| Param | Type | Description |
| --- | --- | --- |
| task | <code>grunt.task</code> | The current Grunt task instance |
| [grunt] | <code>grunt</code> | The Grunt runtime, to read the raw configuration |


<br><a name="module_grunt-call-npm/options/callnpm.toArgs"></a>

### grunt-call-npm/options/callnpm.toArgs(grunt, task, [options]) ⇒ <code>Object</code>
> Converts task-specific options for the `call_npm` task into
>  a plain options object used for executing npm.
> 
>  Without `options`, the options of `task` are resolved and validated by
>  `getTaskOptions()` before the command is built (#97). `options`, if
>  given, must be a result of `getTaskOptions()`; it is not validated again.

**Returns**: <code>Object</code> - Resolved options object  
**Throws**:

- <code>Error</code> If required parameters are missing
- <code>TypeError</code> If an option of the task has an invalid value


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance |
| task | <code>grunt.task</code> | The current Grunt task instance |
| [options] | <code>Object</code> | Optional task options override |


<!-- markdownlint-disable-file -->
