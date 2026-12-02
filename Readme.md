# ags-mcq — multiple-choice quizzes for Hugo

A Hugo module for adding multiple-choice questions to a Hugo site, built on top of HBStack.

You write the questions in a YAML file, and the module shows them as a Bootstrap accordion, each inside a Bootstrap card.

![An MCQ rendered by the module](./images/mcq.png)

## Requirements

The module needs these four modules in your site's config:

```toml
[[module.imports]]
path = "github.com/hbstack/bootstrap"

[[module.imports]]
path = "github.com/hugomods/bootstrap"

[[module.imports]]
path = "github.com/hugomods/icons"

[[module.imports]]
path = "github.com/twbs/icons"
```

## Install

Add the module to your `hugo.yaml` or `module.yaml`:

```yaml
module:
  imports:
    - path: github.com/agsayyed/ags-mcq
```

Then download it:

```bash
hugo mod get -u
```

## Usage

1. Put a YAML file of questions in your site's `data` folder.
2. Add the shortcode to any Markdown page, giving the file's path inside `data`:

```go
{{< ags-mcq "folder_name.file_name" >}}
```

For example, for the file `data/qa/mcq.yml`, use:

```go
{{< ags-mcq "qa.mcq" >}}
```

> Note: leave out the `data` folder and the file extension. Files have been tested with the `.yml` extension, not `.yaml`.

### Question file format

```yaml
- question: 'What is the difference between LLMs and GPTs?'
  options:
    - '1. LLMs are general-purpose models, while GPTs are specific implementations of LLMs.'
    - '2. LLMs are used for image processing, while GPTs are used for text generation.'
    - '3. LLMs are smaller in size compared to GPTs.'
    - '4. LLMs are used for supervised learning, while GPTs are used for unsupervised learning.'
  answer: '1. LLMs are general-purpose models, while GPTs are specific implementations of LLMs.'
  weight: 1
  show: true
- question: 'What are the main stages of a machine learning pipeline?'
  options:
    - '1. Data Collection, Data Preprocessing, Model Training, Model Evaluation'
    - '2. Data Collection, Model Training, Model Deployment'
    - '3. Data Preprocessing, Model Training, Model Evaluation'
    - '4. Data Collection, Data Preprocessing, Model Deployment'
  answer: '1. Data Collection, Data Preprocessing, Model Training, Model Evaluation'
  weight: 2
  show: true
```

| Field | Meaning |
| --- | --- |
| `question` | The question text |
| `options` | The answer choices |
| `answer` | The correct option, written exactly as in `options` |
| `weight` | Optional. Reserved for future use; questions currently show in file order |
| `show` | Optional. Reserved for future use |

### Development mode logs

When your site runs with `-e development`, the browser's developer console shows some info and log messages. This is intentional. In production mode, no logs are shown.

## Developing the module

- **Module replacement:** when working on the module locally, point your test site at your local copy. You can do this with a `replace` line in `go.mod` (the most reliable way) or in your site's development config.
- **Check the mounts:** wherever you do the replacement, make sure the module's folders are mounted correctly, or the module will not behave as expected.
- **Test one module at a time:** if you test two modules in one site, a later mount can replace an earlier one. Test them separately.

## Package information

The module is published under the `agsayyed` GitHub organisation. Inside, it is built with the name `mcq`, while the package folder is named `ags-mcq`. See `package.json` for basic package details.

## Versioning

Releases are tagged using [semantic versioning](https://semver.org/). You can also run `npm version patch`, `npm version minor` or `npm version major` to bump the version.

## License

MIT. See [LICENSE](./LICENSE).
