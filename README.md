# Calculator app

A calculator application built as a practice project to explore the tools and techniques involved in implementing a simple calculator from scratch.

The goals:

- Explore programming techniques for writing a tokenizer, syntax validator, expression evaluator, and UI logger.
- Apply UI architectural patterns I've learned previously.
- Experiment with some of my own code utilities, such as Pod (external state store), Result (a concrete type that represents the output of a function), among others.

The stack:

- [TypeScript](https://www.typescriptlang.org/)
- [React](https://react.dev/)
- [Base UI](https://base-ui.com/)

> [!Note]
> Since this was a hands-on project, all code was written manually. AI models were only used outside the codebase for modeling and research purposes.

## App screenshot

![App screenshot](./public/app-screenshot.png)
The UI was inspired by the native calculator app on Mac.

## Features

- Basic mathematical expression parsing and evaluation with operator precedence rules.
- Input via UI and keyboard.
- Calculation history with local persistence.
- Logging and log management.

## Architecture

The app is organized into layers and modules. Each layer has well-defined responsibilities and interacts with other layers, while modules group related features.

### Layers

![General Architecture diagram](./public/general-architecture.png)

UI presentation, event handling, and state management are separate from actions and core logic, resulting in a more modular system that is easier to test and integrate with.

- **Module Actions** represent the features each module offers. They can be invoked by the UI and event handlers, interact with state, and consume core logic.
- **Core Logic** typically lives in pure functions focused on very specific tasks.

### Modules

![Modules diagram](./public/modules.png)

Expression processing follows a three-stage pipeline:

1. **Tokenization** – Converts the input expression into a sequence of valid, typed tokens.
2. **Syntax Validation** – Ensures the expression is valid according to internal rules.
3. **Evaluation** – Processes the tokens, applies operator precedence, and produces the final result.

## Running locally

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev
```
