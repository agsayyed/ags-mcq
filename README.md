# ags-mcq

A Hugo module for interactive multiple-choice quizzes in **HBStack** sites. Questions are defined in YAML under `data/` and rendered inside a Bootstrap accordion with progress tracking, gentle click feedback, dark mode support, and an end-of-quiz answer summary.

![An MCQ rendered by the module](./images/mcq.png)

## Requirements

- Hugo (extended) `>= 0.110.0`
- An **HBStack** site with Bootstrap & icons modules (`github.com/hbstack/bootstrap`, `github.com/hugomods/bootstrap`, `github.com/hugomods/icons`, `github.com/twbs/icons`)

## Installation

Add the module to your site's `config/_default/module.yaml` (or `hugo.yaml`):

```yaml
imports:
  - path: github.com/agsayyed/ags-mcq
```

Then fetch dependencies:

```bash
hugo mod get -u
hugo mod tidy
```

## Usage

1. Add a `.yml` quiz file under your site's `data/` directory (for example, `data/qa/mcq.yml`).
2. Embed the shortcode in any Markdown page (omitting `data/` and the `.yml` extension):

```go
{{< ags-mcq "qa.mcq" >}}
```

Or with named parameters:

```go
{{< ags-mcq data="qa.mcq" >}}
```

### Question Data Format

```yaml
- question: 'What is the difference between LLMs and GPTs?'
  options:
    - '1. LLMs are general-purpose models, while GPTs are specific implementations of LLMs.'
    - '2. LLMs are used for image processing, while GPTs are used for text generation.'
  answer: '1. LLMs are general-purpose models, while GPTs are specific implementations of LLMs.'
  feedback: 'GPTs are a specific family of transformer-based LLMs.'
```

| Field | Required | Description |
| --- | --- | --- |
| `question` | Yes | Question prompt |
| `options` | Yes | List of answer choices |
| `answer` | Yes | Correct choice (must match an entry in `options`) |
| `feedback` | No | Explanation shown in the end-of-quiz summary |

## Development

- **Architecture:** See [docs/architecture.md](./docs/architecture.md).
- **Logging:** Debug logs appear in the browser console when Hugo runs with `-e development`; production builds stay silent.
- **Releases:** Tagged with [Semantic Versioning](https://semver.org/). See [CHANGELOG.md](./CHANGELOG.md).

## License

MIT — see [LICENSE](./LICENSE).
