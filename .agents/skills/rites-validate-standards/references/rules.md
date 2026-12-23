# What rites validate standards asks

## Each standard

| Problem                                 | What to write                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| `Start the file with a frontmatter`     | A frontmatter with `summary:` and one sentence                               |
| `Add the standard to one of the tables` | A row in `standards/README.md`, with a link to the file and the same summary |
| `The summary must be the same`          | The same text in the frontmatter and in the row of `standards/README.md`     |
| `Start with one title`                  | One `#` heading at the start, and no other                                   |
| `The sections must be "Rules"`          | The `##` sections `Rules`, and then `Exceptions` if there are any            |
| `Write an introduction`                 | Text between the title and `## Rules`: what we do, and why                   |
| `Write at least one rule`               | A `###` heading under `## Rules`                                             |

## Each rule

| Problem                                    | What to write                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| `The name ... must have two to four words` | A heading such as ``### `short-lines` ``, lowercase, with `-` between words |
| `is used twice`                            | Another name for one of the two rules                                       |
| `Say what the rule asks with **must**`     | **must** or **must not** in the text of the rule                            |
| `Use only **must** and **must not**`       | Remove **may** and **should**: advice is not a rule                         |
| `Add "**Why:**" and the reason`            | A line that starts with `**Why:**` and the reason                           |
| `Add a good example` / `Add a bad example` | A line that starts with `Good:` or `Bad:`, then the example                 |
| `Put the reason first`                     | The reason, then the good example, then the bad one                         |

## The references

| Problem                                       | What to do                                                   |
| --------------------------------------------- | ------------------------------------------------------------ |
| `The standard has no rule with the name`      | In `Exceptions`, name only rules of the same standard        |
| `The link leads to ..., which does not exist` | Correct the path of the link, or remove it                   |
| `The link leads to #...`                      | Correct the anchor: it is the heading in lowercase, with `-` |
| `standards/... has no rule with the name`     | Correct the name in `` `standard/rule` ``, or add the rule   |
