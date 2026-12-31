
# FileSure — CIN & LLPIN Checker

FileSure is a web-based tool for validating and decoding Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs).

It allows users to enter multiple identifiers at once, check their format, view decoded information, and export results as a CSV file.

## Features

- Bulk CIN and LLPIN validation
- Automatic identifier type detection
- CIN structure validation and field decoding
- LLPIN format validation and normalization
- Clear validation errors and warnings
- Results summary
- CSV export of validation results
- Responsive user interface

## CIN Information

For structurally valid CINs, FileSure extracts:

- Listing status
- Industry code
- State code and state name
- Incorporation year
- Company type
- ROC registration number

## LLPIN Information

FileSure checks the LLPIN format and normalizes identifiers into the `ABC-1234` display format.

State, listing status, incorporation year, and company type are not encoded in the LLPIN format used by this application.

## Technology Stack

- React
- Vite
- JavaScript
- Tailwind CSS
- Lucide React
- Node.js built-in test runner

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Move into the project folder:

```bash
cd filesure-cin-checker
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Running Tests

Run the automated validator tests:

```bash
node --test ./src/utils/validators.test.js
```

## Project Structure

```text
filesure-cin-checker/
├── public/
├── src/
│   ├── utils/
│   │   ├── stateCodes.js
│   │   ├── companyTypes.js
│   │   ├── validateCIN.js
│   │   ├── validateLLPIN.js
│   │   └── validators.test.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## Important Disclaimer

FileSure performs structural format validation and field decoding. It does not connect to or verify records against the Ministry of Corporate Affairs (MCA).

A format-valid identifier is not necessarily proof that a company or LLP exists, is registered, or is currently active.

## Project Status

Core CIN and LLPIN validation, result display, CSV export, and automated tests have been implemented.
