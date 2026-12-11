# Calculator

A calculator application built with React and TypeScript.

## About

This project was developed as a learning exercise to explore JavaScript, TypeScript, React, and the implementation of a calculator from scratch.

All code was written manually. No AI-generated code was used in this project.

## Features

- Basic mathematical expression parsing and evaluation
- Operator precedence
- Input via UI and keyboard
- Calculation history with local persistence
- Logging and log management

## Architecture

The application separates the user interface from the expression-processing logic.

The core calculation engine follows a three-stage pipeline:

1. **Tokenizer** – Converts the input expression into a sequence of typed tokens.
2. **Parser / Syntax Validator** – Validates the expression and prepares it for evaluation.
3. **Evaluator** – Processes the tokens, applies operator precedence, and produces the final result.

The calculation engine is independent of the UI, keeping expression processing separate from input handling, state management, and presentation.

## Running locally

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev
```
