# API Index #
## Modules

* [grunt-call-npm](api.md/index.md#module_grunt-call-npm)
    * [.registerMultiTask(grunt)](api.md/index.md#module_grunt-call-npm.registerMultiTask)
* [grunt-call-npm/constants](api.md/constants.md#module_grunt-call-npm/constants)
    * [.TASKNAME](api.md/constants.md#module_grunt-call-npm/constants.TASKNAME) : <code>string</code>
    * [.TASKDESCRIPTION](api.md/constants.md#module_grunt-call-npm/constants.TASKDESCRIPTION) : <code>string</code>
* [grunt-call-npm/options](api.md/options/index.md#module_grunt-call-npm/options)
    * [.toArgs(grunt, task, [options])](api.md/options/index.md#module_grunt-call-npm/options.toArgs) ⇒ <code>Object</code>
* [grunt-call-npm/options/callnpm](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm)
    * [.getArguments()](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.getArguments) ⇒ <code>Object</code>
    * [.getDryrun([value])](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.getDryrun) ⇒ <code>boolean</code>
    * [.getOptions()](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.getOptions) ⇒ <code>Object</code>
    * [.getNpmCli([env], [execPath], [platform], [exists])](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.getNpmCli) ⇒ <code>string</code> \| <code>null</code>
    * [.toCommand(npmcli, cmd, [args])](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.toCommand) ⇒ <code>Object</code>
    * [.getTaskOptions(task, [grunt])](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.getTaskOptions) ⇒ <code>Object</code>
    * [.toArgs(grunt, task, [options])](api.md/options/callnpm.md#module_grunt-call-npm/options/callnpm.toArgs) ⇒ <code>Object</code>
* [grunt-call-npm/tasks](api.md/tasks/index.md#module_grunt-call-npm/tasks)
    * [.registerMultiTask(grunt)](api.md/tasks/index.md#module_grunt-call-npm/tasks.registerMultiTask)
* [grunt-call-npm/tasks/callnpm](api.md/tasks/callnpm.md#module_grunt-call-npm/tasks/callnpm)
    * [.spawnAsync(grunt, config)](api.md/tasks/callnpm.md#module_grunt-call-npm/tasks/callnpm.spawnAsync) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.execute(grunt, task, obj)](api.md/tasks/callnpm.md#module_grunt-call-npm/tasks/callnpm.execute) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.runTask(grunt, task)](api.md/tasks/callnpm.md#module_grunt-call-npm/tasks/callnpm.runTask) ⇒ <code>Promise.&lt;Object&gt;</code>
    * [.createTaskFunction(grunt, [run])](api.md/tasks/callnpm.md#module_grunt-call-npm/tasks/callnpm.createTaskFunction) ⇒ <code>function</code>
    * [.registerMultiTask(grunt)](api.md/tasks/callnpm.md#module_grunt-call-npm/tasks/callnpm.registerMultiTask)
* [grunt-call-npm/utils](api.md/utils.md#module_grunt-call-npm/utils)
    * [.KINDS](api.md/utils.md#module_grunt-call-npm/utils.KINDS) : <code>Object.&lt;string, {expected: string, test: function()}&gt;</code>
    * [.isNonEmptyString(value)](api.md/utils.md#module_grunt-call-npm/utils.isNonEmptyString) ⇒ <code>boolean</code>
    * [.isPlainObject(value)](api.md/utils.md#module_grunt-call-npm/utils.isPlainObject) ⇒ <code>boolean</code>
    * [.invalid(path, expected, value)](api.md/utils.md#module_grunt-call-npm/utils.invalid) ⇒ <code>TypeError</code>
    * [.isUnset(value)](api.md/utils.md#module_grunt-call-npm/utils.isUnset) ⇒ <code>boolean</code>
    * [.object([value], path)](api.md/utils.md#module_grunt-call-npm/utils.object) ⇒ <code>Object</code>
    * [.take(source, prefix, defaults, schema)](api.md/utils.md#module_grunt-call-npm/utils.take) ⇒ <code>Object</code>
    * [.rawOpts([grunt], task)](api.md/utils.md#module_grunt-call-npm/utils.rawOpts) ⇒ <code>Object</code> \| <code>undefined</code>
    * [.restore(value, [raw])](api.md/utils.md#module_grunt-call-npm/utils.restore) ⇒ <code>\*</code>
    * [.restoreInstances(opts, [raw])](api.md/utils.md#module_grunt-call-npm/utils.restoreInstances) ⇒ <code>Object</code>
    * [.toSpawnError(error, [cwd])](api.md/utils.md#module_grunt-call-npm/utils.toSpawnError) ⇒ <code>Error</code>
    * [.toExitError(error, [child], [npmcmd])](api.md/utils.md#module_grunt-call-npm/utils.toExitError) ⇒ <code>Error</code>

<!-- markdownlint-disable-file -->
