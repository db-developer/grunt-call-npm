
<br><a name="module_grunt-call-npm/options/callnpm"></a>

## grunt-call-npm/options/callnpm
> src/lib/options/callnpm.js: grunt-call-npm
> 
>   Provides default options and arguments for executing npm commands
>   from Grunt tasks.


* [grunt-call-npm/options/callnpm](#module_grunt-call-npm/options/callnpm)
    * [.getArguments()](#module_grunt-call-npm/options/callnpm.getArguments) ⇒ <code>Object</code>
    * [.getOptions()](#module_grunt-call-npm/options/callnpm.getOptions) ⇒ <code>Object</code>
    * [.getNpmCli([env], [execPath], [platform], [exists])](#module_grunt-call-npm/options/callnpm.getNpmCli) ⇒ <code>string</code> \| <code>null</code>
    * [.toCommand(npmcli, cmd, [args])](#module_grunt-call-npm/options/callnpm.toCommand) ⇒ <code>Object</code>
    * [.getTaskOptions(task)](#module_grunt-call-npm/options/callnpm.getTaskOptions) ⇒ <code>Object</code>
    * [.toArgs(grunt, task, [options])](#module_grunt-call-npm/options/callnpm.toArgs) ⇒ <code>Promise.&lt;Object&gt;</code>


<br><a name="module_grunt-call-npm/options/callnpm.getArguments"></a>

### grunt-call-npm/options/callnpm.getArguments() ⇒ <code>Object</code>
> Returns the default arguments for call_npm task.

**Returns**: <code>Object</code> - Default arguments { cmd, args, dryrun }  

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
| env | <code>string</code> | default environment |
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

### grunt-call-npm/options/callnpm.getTaskOptions(task) ⇒ <code>Object</code>
> Returns task-specific options for the `call_npm` task.
> 
>  The returned object is a merge of the default options and the
>  options provided via `task.options()`.
> 
>  A deep clone is used to avoid side effects caused by Grunt's
>  internal option handling in multi-task environments.

**Returns**: <code>Object</code> - Resolved task options; `exec` only if it is set  
**Throws**:

- <code>TypeError</code> If option `exec` is set and no non-empty string


| Param | Type | Description |
| --- | --- | --- |
| task | <code>grunt.task</code> | The current Grunt task instance |


<br><a name="module_grunt-call-npm/options/callnpm.toArgs"></a>

### grunt-call-npm/options/callnpm.toArgs(grunt, task, [options]) ⇒ <code>Promise.&lt;Object&gt;</code>
> Converts task-specific options for the `call_npm` task into
>  a plain options object used for executing npm.
> 
>  If an `options` object is provided explicitly, it will be deep-cloned
>  using `structuredClone()` to prevent unintended mutations.
>  Otherwise, task options are resolved via `getTaskOptions()`.

**Returns**: <code>Promise.&lt;Object&gt;</code> - Resolved options object  
**Throws**:

- <code>Error</code> If required parameters are missing
- <code>TypeError</code> If option `exec` of the task is invalid


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance |
| task | <code>grunt.task</code> | The current Grunt task instance |
| [options] | <code>Object</code> | Optional task options override |


<!-- markdownlint-disable-file -->
