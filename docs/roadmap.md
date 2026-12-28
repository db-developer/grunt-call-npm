# Roadmap

[\[BOTTOM\]](#feedback) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `grunt-call-npm` is meant to go: the goal of its further
development, the current state, the planned releases, known limits and
collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

A thin Grunt task that runs one npm command per target, on every platform
in the same way. The task checks its options, starts npm without a shell
and leaves everything else to npm. A run that succeeds should mean that
npm succeeded, and a run that fails should name the command and the
reason.

## Current state

- The multi-task `call_npm` starts npm's own script `npm-cli.js` with the
  Node.js binary. Arguments reach npm unchanged, also with spaces.
- It uses the npm of the Node.js installation; the option `exec` selects a
  different one.
- Every option is validated before npm starts. The properties of `opts`
  that the plugin does not know are passed on to `child_process::spawn`.
- `dryrun` and the environment variable `DRYRUN` only print the command
  line.
- If npm fails, the task names the npm command and its exit code or the
  signal; if the working directory is missing, the task says so.
- There are no runtime dependencies; Grunt is a peer dependency. The packed
  plugin is tested with the current and with the lowest supported version
  of Grunt.

## Planned releases

None yet.

The README, section [versioning](../README.md#versioning), defines what a
major, a minor and a patch release may change. Patch releases are not
planned: they follow when a bug is fixed.

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

<!-- volatile end -->

## Known limits

- The commands and arguments of npm depend on its version, and with it on
  the Node.js installation. The task does not check them; npm does.
- With `quiet: true`, the output of npm is lost. If npm fails, the task can
  name only the command and the exit code, not the reason.
- `opts` of a target replaces `opts` of the task level as a whole, because
  Grunt merges options only at the top level.
- With `opts.shell`, arguments are no longer safe: Node.js only
  concatenates them. The option is passed on, but not supported (see
  [How npm is started](../README.md#how-npm-is-started)).
- Functions in the options are not supported (see
  [Option values](../README.md#option-values)).
- Newer versions of Node.js and Grunt are allowed without an upper bound,
  but not tested.

## Ideas and open questions

None yet.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AGENTS\]](../AGENTS.md) • [\[AI\]](../AI.md) • [\[API\]](api.index.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-28 08:38 -->
