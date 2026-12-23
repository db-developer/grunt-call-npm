
<br><a name="module_grunt-call-npm/utils"></a>

## grunt-call-npm/utils
> src/lib/utils.js: grunt-call-npm
> 
>  Helper functions of the options and tasks modules: checks of option
>  values, the instances of classes in `opts` and the errors of a failed
>  start or run of npm.


* [grunt-call-npm/utils](#module_grunt-call-npm/utils)
    * [.KINDS](#module_grunt-call-npm/utils.KINDS) : <code>Object.&lt;string, {expected: string, test: function()}&gt;</code>
    * [.isNonEmptyString(value)](#module_grunt-call-npm/utils.isNonEmptyString) ⇒ <code>boolean</code>
    * [.isPlainObject(value)](#module_grunt-call-npm/utils.isPlainObject) ⇒ <code>boolean</code>
    * [.invalid(path, expected, value)](#module_grunt-call-npm/utils.invalid) ⇒ <code>TypeError</code>
    * [.isUnset(value)](#module_grunt-call-npm/utils.isUnset) ⇒ <code>boolean</code>
    * [.object([value], path)](#module_grunt-call-npm/utils.object) ⇒ <code>Object</code>
    * [.take(source, prefix, defaults, schema)](#module_grunt-call-npm/utils.take) ⇒ <code>Object</code>
    * [.rawOpts([grunt], task)](#module_grunt-call-npm/utils.rawOpts) ⇒ <code>Object</code> \| <code>undefined</code>
    * [.restore(value, [raw])](#module_grunt-call-npm/utils.restore) ⇒ <code>\*</code>
    * [.restoreInstances(opts, [raw])](#module_grunt-call-npm/utils.restoreInstances) ⇒ <code>Object</code>
    * [.toSpawnError(error, [cwd])](#module_grunt-call-npm/utils.toSpawnError) ⇒ <code>Error</code>
    * [.toExitError(error, [child], [npmcmd])](#module_grunt-call-npm/utils.toExitError) ⇒ <code>Error</code>


<br><a name="module_grunt-call-npm/utils.KINDS"></a>

### grunt-call-npm/utils.KINDS : <code>Object.&lt;string, {expected: string, test: function()}&gt;</code>
> The kinds of option values (#97): for each kind the valid values, as the
>  error message names them, and the test for them. `null` and `undefined`
>  pass no test. `process.env` is no plain object, but a valid environment.


<br><a name="module_grunt-call-npm/utils.isNonEmptyString"></a>

### grunt-call-npm/utils.isNonEmptyString(value) ⇒ <code>boolean</code>
> Returns whether `value` is a non-empty string primitive.

**Returns**: <code>boolean</code> - `true` for a string with at least one character;
                          `false` for anything else, also `null`,
                          `undefined` and boxed strings  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test |


<br><a name="module_grunt-call-npm/utils.isPlainObject"></a>

### grunt-call-npm/utils.isPlainObject(value) ⇒ <code>boolean</code>
> Returns whether `value` is a plain object: its prototype is
>  `Object.prototype` or `null`.

**Returns**: <code>boolean</code> - `true` for a plain object; `false` for anything
                          else, also `null`, `undefined`, arrays, instances
                          of classes and `process.env`  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test |


<br><a name="module_grunt-call-npm/utils.invalid"></a>

### grunt-call-npm/utils.invalid(path, expected, value) ⇒ <code>TypeError</code>
> Returns the error for an invalid option value.

**Returns**: <code>TypeError</code> - The error with the message
                               `Invalid value for option '<path>': expected <expected>, got <value>`;
                               `value` is shown as `util.inspect` shows it,
                               `null` and `undefined` in `path` and
                               `expected` as text  

| Param | Type | Description |
| --- | --- | --- |
| path | <code>string</code> | The path of the option, e.g. `opts.cwd` |
| expected | <code>string</code> | The valid values, e.g. `true or false` |
| value | <code>\*</code> | The invalid value |


<br><a name="module_grunt-call-npm/utils.isUnset"></a>

### grunt-call-npm/utils.isUnset(value) ⇒ <code>boolean</code>
> Returns whether `value` means "not set".

**Returns**: <code>boolean</code> - `true` for `undefined` and `null`, `false` for
                          anything else  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value to test |


<br><a name="module_grunt-call-npm/utils.object"></a>

### grunt-call-npm/utils.object([value], path) ⇒ <code>Object</code>
> Returns the option object `value`.

**Returns**: <code>Object</code> - `value` itself if it is a plain object; a new
                              `{ }` if it is `null` or `undefined`  
**Throws**:

- <code>TypeError</code> If `value` is set, but no plain object
                              (see `invalid`)


| Param | Type | Description |
| --- | --- | --- |
| [value] | <code>Object</code> | The value of the option |
| path | <code>string</code> | The path of the option, named in the error |


<br><a name="module_grunt-call-npm/utils.take"></a>

### grunt-call-npm/utils.take(source, prefix, defaults, schema) ⇒ <code>Object</code>
> Copies the known keys of `schema` from `source` into `defaults`, after
>  checking their values. Unset values keep the default, unknown keys of
>  `source` are ignored, arrays are copied.

**Returns**: <code>Object</code> - `defaults` with the set values of `source`  
**Throws**:

- <code>TypeError</code> If a value of `source` is invalid for its
                               kind (see `invalid`); also if `source` or
                               `schema` is `null` or `undefined`, or if
                               `defaults` is and a value is set


| Param | Type | Description |
| --- | --- | --- |
| source | <code>Object</code> | The options to take the values from |
| prefix | <code>string</code> | Put in front of a key in the error message,                                e.g. `opts.`; `null` and `undefined` as text |
| defaults | <code>Object</code> | The defaults; changed and returned |
| schema | <code>Object.&lt;string, string&gt;</code> | The known keys and their kinds                                (see `KINDS`) |


<br><a name="module_grunt-call-npm/utils.rawOpts"></a>

### grunt-call-npm/utils.rawOpts([grunt], task) ⇒ <code>Object</code> \| <code>undefined</code>
> Returns `opts` of the task as it is in the configuration, before Grunt
>  replaces templates and copies objects (#120). Like `task.options()`, `opts`
>  of the target replaces the one of the task level.

**Returns**: <code>Object</code> \| <code>undefined</code> - `opts` of the raw configuration; `undefined`
                                without `grunt`, for a task without a name,
                                and if the target or its options are a
                                template: their content is only known to Grunt  
**Throws**:

- <code>TypeError</code> If `grunt` is set and `task` is `null` or
                                `undefined`


| Param | Type | Description |
| --- | --- | --- |
| [grunt] | <code>grunt</code> | The Grunt runtime, to read the raw configuration |
| task | <code>grunt.task</code> | The current Grunt task instance |


<br><a name="module_grunt-call-npm/utils.restore"></a>

### grunt-call-npm/utils.restore(value, [raw]) ⇒ <code>\*</code>
> Returns `raw` if it is an instance of a class, which Grunt has copied into
>  the plain object `value` (#120); otherwise `value`. The entries of an array
>  are handled in the same way.

**Returns**: <code>\*</code> - `raw` if it is an instance of a class; for two arrays a
                    new array with the entries restored; otherwise `value`  

| Param | Type | Description |
| --- | --- | --- |
| value | <code>\*</code> | The value as Grunt returns it |
| [raw] | <code>\*</code> | The value of the raw configuration |


<br><a name="module_grunt-call-npm/utils.restoreInstances"></a>

### grunt-call-npm/utils.restoreInstances(opts, [raw]) ⇒ <code>Object</code>
> Returns a copy of `opts` with the instances of `raw` (see `restore`).
>  `env` stays as it is: Grunt replaces the templates in it, and
>  `process.env` would count as an instance.

**Returns**: <code>Object</code> - A new object; `opts` is not changed  
**Throws**:

- <code>TypeError</code> If `opts` is `null` or `undefined`


| Param | Type | Description |
| --- | --- | --- |
| opts | <code>Object</code> | `opts` as Grunt returns it |
| [raw] | <code>Object</code> | `opts` of the raw configuration (see `rawOpts`) |


<br><a name="module_grunt-call-npm/utils.toSpawnError"></a>

### grunt-call-npm/utils.toSpawnError(error, [cwd]) ⇒ <code>Error</code>
> Returns the error to report if the start of a process failed.
> 
>  Node.js reports a missing working directory as ENOENT of the command, not
>  of the directory. If `cwd` is the reason, the returned error names it and
>  keeps the original error in `cause`; any other error is returned unchanged.

**Returns**: <code>Error</code> - A new error if `error` comes from the operating
                         system (`syscall`) and `cwd` does not exist or is
                         no directory; otherwise `error`  
**Throws**:

- <code>TypeError</code> If `error` is `null` or `undefined`


| Param | Type | Description |
| --- | --- | --- |
| error | <code>Error</code> | The error of the start |
| [cwd] | <code>string</code> | The working directory of the process |


<br><a name="module_grunt-call-npm/utils.toExitError"></a>

### grunt-call-npm/utils.toExitError(error, [child], [npmcmd]) ⇒ <code>Error</code>
> Returns the error to report if npm was started, but failed.
> 
>  The message of Grunt is only the captured output of stderr, which is empty
>  for `stdio: "inherit"` and `"ignore"`. The returned error names the npm
>  command and the exit code or the signal that ended the process, followed by
>  that output, and keeps the original error in `cause`. The arguments of the
>  command are left out on purpose.

**Returns**: <code>Error</code> - A new error; `error` unchanged without `child`
                            (Grunt did not find the command)  
**Throws**:

- <code>TypeError</code> If `child` is set and `error` is `null` or
                            `undefined`


| Param | Type | Description |
| --- | --- | --- |
| error | <code>Error</code> | The error of Grunt |
| [child] | <code>Object</code> | The child process that `grunt.util.spawn` returned |
| [npmcmd] | <code>string</code> | The npm command; without it, only npm is named |


<!-- markdownlint-disable-file -->
