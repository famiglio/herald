# The release convention

`rites release` works only in a repository that follows these rules.

| What                 | Rule                                                                                 | Who checks it                        |
| -------------------- | ------------------------------------------------------------------------------------ | ------------------------------------ |
| Main branch          | It is `main`                                                                         | The command                          |
| Changesets           | They are in `.changeset/`                                                            | The command                          |
| Release workflow     | It is in `.github/workflows/`, as `release-packages.yml` or the file of `--workflow` | The command                          |
| Start by hand        | It has the `workflow_dispatch` trigger, and each required input has a default        | The command                          |
| Version pull request | The workflow opens it from `changeset-release/main`, as `changesets/action` does     | The command, after the workflow ends |
| Release              | The merge of that pull request makes it                                              | You: read the workflow               |

To let a person start a workflow, add the trigger next to the ones that it has:

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
```

The change works only after it is on `main`. Do not remove the other triggers.
