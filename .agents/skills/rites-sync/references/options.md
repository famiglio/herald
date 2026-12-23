# Options of rites sync

| Option                    | What it takes                                                         |
| ------------------------- | --------------------------------------------------------------------- |
| `-o`, `--origin <source>` | Required. A file, a folder, a glob pattern, or `npm:<package>/<path>` |
| `-d`, `--dest <folder>`   | Required. A folder, or a glob pattern that matches folders            |
| `-h`, `--help`            | Nothing. It shows the help                                            |

Paths start from the current folder. For more than one value, repeat the option, or put commas between the values.

## Choose the values

| To copy                        | Write                                                      |
| ------------------------------ | ---------------------------------------------------------- |
| One file to every package      | `--origin LICENSE --dest 'packages/*'`                     |
| Two files to two folders       | `-o .editorconfig,.gitattributes -d packages/a,packages/b` |
| A file of an installed package | `-o npm:@famiglio/eslint-plugin/package.json -d tmp`       |

- Put each pattern in single quotes, so that the shell does not expand it.
- A pattern with `**` also matches the folders in `node_modules`. Use `packages/*`.

## What it changes

- Each copy keeps the name of its source. To rename a file, copy it in another way.
- A folder is copied with everything in it.
- A target path that does not exist is created. A pattern matches only folders that exist.
- Files with the same name are replaced, without a question and without a preview.
- Other files are never deleted.
