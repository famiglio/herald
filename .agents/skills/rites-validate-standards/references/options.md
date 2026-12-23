# Options of rites validate standards

| Option         | What it does   |
| -------------- | -------------- |
| `-h`, `--help` | Shows the help |

There are no other options, and there is no `--fix`. It changes nothing.

## The files it reads

- Each Markdown file of `standards/` in the current folder, and the tables of `standards/README.md`.
- Every Markdown file of the project, `.coderabbit.yaml`, and the YAML and Markdown files of `.github/`, for the links and the rules that they name.

It skips `node_modules`, `.changeset`, `CHANGELOG.md`, and the code blocks of every file. Run it from the folder that has `standards/`.
