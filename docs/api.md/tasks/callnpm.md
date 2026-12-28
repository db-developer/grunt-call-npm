
<br><a name="module_grunt-call-npm/tasks/callnpm"></a>

## grunt-call-npm/tasks/callnpm
> src/lib/tasks/callnpm.js: grunt-call-npm
> 
>  Implements the core logic of the `call_npm` Grunt multitask.
> 
>  This module provides functionality to execute npm commands as part of a Grunt
>  task, for preparing task options and registering the task.


* [grunt-call-npm/tasks/callnpm](#module_grunt-call-npm/tasks/callnpm)
    * [.spawnAsync(grunt, config)](#module_grunt-call-npm/tasks/callnpm.spawnAsync) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.execute(grunt, task, obj)](#module_grunt-call-npm/tasks/callnpm.execute) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.runTask(grunt, task)](#module_grunt-call-npm/tasks/callnpm.runTask) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.createTaskFunction(grunt, [run])](#module_grunt-call-npm/tasks/callnpm.createTaskFunction) ⇒ <code>function</code>
    * [.registerMultiTask(grunt)](#module_grunt-call-npm/tasks/callnpm.registerMultiTask)


<br><a name="module_grunt-call-npm/tasks/callnpm.spawnAsync"></a>

### grunt-call-npm/tasks/callnpm.spawnAsync(grunt, config) ⇒ <code>Promise.&lt;Object&gt;</code>
> Promisified adapter for `grunt.util.spawn`.
> 
>  Wraps the callback of `grunt.util.spawn` into a Promise, so that `execute`
>  can await it.

**Returns**: <code>Promise.&lt;Object&gt;</code> - Resolves with the result object of Grunt, rejects
                            with an Error if the process cannot be started or
                            fails. The message names `config.opts.cwd` if it does
                            not exist or is not a directory (#86), and the npm
                            command with its exit code or signal if it fails (#118)  

| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime |
| config | <code>Object</code> | Spawn configuration, passed on to `grunt.util.spawn` |
| config.cmd | <code>string</code> | Executable to run |
| config.args | <code>Array.&lt;string&gt;</code> | Arguments passed to the executable |
| config.opts | <code>Object</code> | Options of the spawn call (e.g. cwd, env, stdio) |
| [config.npmcmd] | <code>string</code> | The npm command, named in the message if it fails |


<br><a name="module_grunt-call-npm/tasks/callnpm.execute"></a>

### grunt-call-npm/tasks/callnpm.execute(grunt, task, obj) ⇒ <code>Promise.&lt;Object&gt;</code>
> Executes an npm command using the provided task options.
>  `node <npm-cli.js> <cmd> <args>`

**Returns**: <code>Promise.&lt;Object&gt;</code> - Resolved object with execution details  
**Throws**:

- <code>Error</code> If required properties are missing


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime |
| task | <code>grunt.task</code> | The current Grunt task |
| obj | <code>Object</code> | Options object containing cmd, args, opts |


<br><a name="module_grunt-call-npm/tasks/callnpm.runTask"></a>

### grunt-call-npm/tasks/callnpm.runTask(grunt, task) ⇒ <code>Promise.&lt;Object&gt;</code>
> Runs the `call_npm` task for the given Grunt task instance.
> 
>  This function performs the full execution pipeline:
>    1. Converts task-specific options into an options object via `toArgs`.
>    2. Executes npm with the resolved options using `execute`.
> 
>  It returns a Promise that resolves once the task has completed, with
>  the options object, which holds the result of npm in `result` (not for a dry run).

**Returns**: <code>Promise.&lt;Object&gt;</code> - Resolved object containing task options and spawn result (if executed)  
**Throws**:

- <code>Error</code> If option resolution or npm execution fails.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance. |
| task | <code>grunt.task</code> | The current Grunt task instance. |


<br><a name="module_grunt-call-npm/tasks/callnpm.createTaskFunction"></a>

### grunt-call-npm/tasks/callnpm.createTaskFunction(grunt, [run]) ⇒ <code>function</code>
> Creates the function Grunt calls when the `call_npm` task runs.
> 
>  Grunt ignores a Promise returned by a task function. The created
>  function therefore marks itself as asynchronous with `this.async()`
>  and finishes the task only after `run` has settled: with `done()` if
>  it resolves, with `done( error )` if it rejects or throws. Grunt then
>  reports the message of the error and, with `--stack`, its stack trace
>  (#220). A value that is no Error is wrapped in one, because Grunt would
>  take e.g. `done( undefined )` for a success.

**Returns**: <code>function</code> - The task function; Grunt calls it with the task as `this`.  
**Throws**:

- <code>TypeError</code> If `grunt` is missing.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance passed to `run`. |
| [run] | <code>function</code> | Runs the task and returns a Promise; defaults to `runTask`. |


<br><a name="module_grunt-call-npm/tasks/callnpm.registerMultiTask"></a>

### grunt-call-npm/tasks/callnpm.registerMultiTask(grunt)
> Registers the `call_npm` multitask with Grunt.
> 
>  This is the main integration point for `grunt-call-npm` in a Gruntfile.
>  The task function comes from `createTaskFunction`: it delegates to
>  `runTask` and lets Grunt wait until the run has finished. A failed run
>  fails the task with its error.


| Param | Type | Description |
| --- | --- | --- |
| grunt | <code>grunt</code> | The Grunt runtime instance. |


<!-- markdownlint-disable-file -->
