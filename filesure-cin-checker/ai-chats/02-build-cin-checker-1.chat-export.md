done
Great. Since the FileSure interface is displaying correctly, the next step is to build the actual CIN and LLPIN validation engine and connect it to the page.

We'll do this in small steps. First, we'll create the validation logic separately from the UI so it's easier to test and fix without disturbing your working design.

Important: The checker will validate the identifier's structure and decode information contained in it. It must not claim that a CIN or LLPIN is officially registered or active unless we verify it against MCA data.

I checked the CIN structure against an MCA data document and a Government of India reference. A CIN has 21 characters, divided into six fields. MCA's LLP forms also show LLPINs in a format such as AAA-1111. 

mcacdm.nic.in
+2

Step 1 — Create the utility folder
Open VS Code.

In the Explorer, right-click the src folder.

Select New Folder.

Name it:

utils
Right-click utils → New File.

Name the file:

stateCodes.js
Paste this code into stateCodes.js:


export const STATE_CODES = {
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CG: 'Chhattisgarh',
  DD: 'Dadra and Nagar Haveli and Daman and Diu',
  DL: 'Delhi',
  GA: 'Goa',
  GJ: 'Gujarat',
  HR: 'Haryana',
  HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir',
  JH: 'Jharkhand',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MP: 'Madhya Pradesh',
  MH: 'Maharashtra',
  MN: 'Manipur',
  ML: 'Meghalaya',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  OR: 'Odisha (legacy code)',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TS: 'Telangana',
  TR: 'Tripura',
  UP: 'Uttar Pradesh',
  UK: 'Uttarakhand',
  UA: 'Uttarakhand (legacy code)',
  WB: 'West Bengal',
}

Important: This is an initial lookup table, including some legacy codes. We'll treat unknown codes carefully rather than automatically declaring an identifier invalid.

Step 2 — Create the company type file
Inside the same utils folder, create:

companyTypes.js
Paste:


export const COMPANY_TYPES = {
  PLC: 'Public Limited Indian Non-Government Company',
  PTC: 'Private Limited Indian Non-Government Company',
  FLC: 'Public Limited Foreign Company',
  FTC: 'Private Limited Foreign Company',
  GOI: 'Union Government Company',
  SGC: 'State Government Company',
  ULL: 'Unlimited Liability Public Company',
  ULT: 'Unlimited Liability Private Company',
  GAP: 'Guarantee and Association Public Company',
  GAT: 'Guarantee and Association Private Company',
  NPL: 'Section 25 Company (legacy classification)',
}

These are a starter set of documented classifications, not a guarantee that every historical or current CIN type is covered.

Step 3 — Confirm the files
Your VS Code Explorer should now look like this:

src
 ├── utils
 │    ├── stateCodes.js
 │    └── companyTypes.js
 ├── App.jsx
 ├── index.css
 └── main.jsx
Save both files using Ctrl + S.

Next milestone Once both files are saved, reply done. Then we'll create validateCIN.js, which will extract the six CIN fields, check their formats, and produce specific validation errors.

we have 3 files in Utils , these two and previous one which we have created earlier named validateLLPIN.js

Perfect! That's correct. We should keep validateLLPIN.js—we'll need it for LLPIN validation later.

Your src/utils folder should now contain:

utils
 ├── stateCodes.js
 ├── companyTypes.js
 └── validateLLPIN.js
Don't delete or rename anything.

Next step: Create one more file inside utils:

validateCIN.js
We'll implement the CIN validation logic in this file and connect both validators to App.jsx afterward.

Reply created once validateCIN.js is created.

done
Great! Now we'll add the actual CIN validation logic.

Step 4 — Add code to validateCIN.js
Open src → utils → validateCIN.js.

Paste the complete code below.

Press Ctrl + S.


import { STATE_CODES } from './stateCodes'
import { COMPANY_TYPES } from './companyTypes'

export function validateCIN(input) {
  const cin = input.trim().toUpperCase()
  const errors = []
  const warnings = []

  if (!cin) {
    return {
      input,
      normalized: cin,
      type: 'Company',
      valid: false,
      errors: ['CIN cannot be empty.'],
      warnings,
    }
  }

  if (cin.length !== 21) {
    errors.push(
      `CIN must contain exactly 21 characters. Received ${cin.length}.`
    )
  }

  if (!/^[LU]/.test(cin)) {
    errors.push('The first character must be L (Listed) or U (Unlisted).')
  }

  if (cin.length >= 6 && !/^\d{5}$/.test(cin.slice(1, 6))) {
    errors.push('Characters 2–6 must contain a five-digit industry code.')
  }

  if (cin.length >= 8) {
    const stateCode = cin.slice(6, 8)

    if (!/^[A-Z]{2}$/.test(stateCode)) {
      errors.push('Characters 7–8 must contain a two-letter state code.')
    } else if (!STATE_CODES[stateCode]) {
      warnings.push(`Unrecognized state code: ${stateCode}.`)
    }
  }

  if (cin.length >= 12 && !/^\d{4}$/.test(cin.slice(8, 12))) {
    errors.push('Characters 9–12 must contain a four-digit incorporation year.')
  }

  if (cin.length >= 15) {
    const companyType = cin.slice(12, 15)

    if (!/^[A-Z]{3}$/.test(companyType)) {
      errors.push('Characters 13–15 must contain a three-letter company type code.')
    } else if (!COMPANY_TYPES[companyType]) {
      warnings.push(`Unrecognized company type code: ${companyType}.`)
    }
  }

  if (cin.length >= 21 && !/^\d{6}$/.test(cin.slice(15, 21))) {
    errors.push('Characters 16–21 must contain a six-digit ROC registration number.')
  }

  const year = cin.slice(8, 12)
  const stateCode = cin.slice(6, 8)
  const companyType = cin.slice(12, 15)

  const valid = errors.length === 0

  return {
    input,
    normalized: cin,
    type: 'Company',
    valid,
    status: valid
      ? cin[0] === 'L' ? 'Listed' : 'Unlisted'
      : 'Not determined',
    state: STATE_CODES[stateCode] || 'Unknown',
    incorporationYear: /^\d{4}$/.test(year) ? year : 'Unknown',
    companyType: COMPANY_TYPES[companyType] || 'Unknown',
    industryCode: cin.slice(1, 6),
    rocCode: cin.slice(15, 21),
    errors,
    warnings,
    verification: 'Format checked only. MCA registration not verified.',
  }
}

Step 5 — Save and check
Your utils folder should now contain four files:

utils
 ├── stateCodes.js
 ├── companyTypes.js
 ├── validateLLPIN.js
 └── validateCIN.js
One important distinction: An unknown state or company-type code currently produces a warning, not an automatic rejection. This helps avoid incorrectly rejecting historical or less common identifiers.

For now, don't change App.jsx or validateLLPIN.js.

Reply done once you've saved the code. Next, we'll test the CIN validator independently before connecting it to your interface.

done
Excellent! Now let's test the CIN validator independently before connecting it to the website. This helps us catch errors without disturbing your interface.

Step 6 — Run your first CIN test
Open the VS Code terminal: Terminal → New Terminal.

Make sure the terminal is inside the inner filesure-cin-checker project folder (the one containing package.json).

Copy and run this command:

node --input-type=module -e "import { validateCIN } from './src/utils/validateCIN.js'; console.log(JSON.stringify(validateCIN('L12345MH2020PLC123456'), null, 2))"

This is a test-format CIN, not a claim that the number belongs to a real registered company.

Expected result
You should see output containing:

valid: true

status: Listed

state: Maharashtra

incorporationYear: 2020

companyType: Public Limited Indian Non-Government Company

errors: []

The result should also say that MCA registration has not been verified.

Send me the terminal output, or copy the complete error if the command fails. Then we'll test invalid CINs and fix any issues before moving on to LLPIN integration.

PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker> node --input-type=module -e "import { validateCIN } from './src/utils/validateCIN.js'; console.log(JSON.stringify(validateCIN('L12345MH2020PLC123456'), null, 2))"
node:internal/modules/esm/resolve:271
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker\src\utils\stateCodes' imported from C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker\src\utils\validateCIN.js
    at finalizeResolution (node:internal/modules/esm/resolve:271:11)
    at moduleResolve (node:internal/modules/esm/resolve:861:10)
    at defaultResolve (node:internal/modules/esm/resolve:988:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:697:20)
    at #resolveAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:714:38)
    at ModuleLoader.resolveSync (node:internal/modules/esm/loader:746:52)
    at #resolve (node:internal/modules/esm/loader:679:17)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:599:35)
    at ModuleJob.syncLink (node:internal/modules/esm/module_job:162:33)
    at ModuleJob.link (node:internal/modules/esm/module_job:252:17) {
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file:///C:/Users/sudes/Desktop/filesure-cin-checker/filesure-cin-checker/src/utils/stateCodes'
}

Node.js v24.15.0
PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker>
No worries! Your CIN logic isn't necessarily broken. This is an ES module import issue: Node.js needs the .js extension when resolving these local imports.

Let's fix it.

Step 7 — Fix two import lines
Open src/utils/validateCIN.js.

At the top, you currently have:

import { STATE_CODES } from './stateCodes'
import { COMPANY_TYPES } from './companyTypes'

Replace them with:

import { STATE_CODES } from './stateCodes.js'
import { COMPANY_TYPES } from './companyTypes.js'

Save using Ctrl + S.

Step 8 — Run the test again
Copy and run the same command:

node --input-type=module -e "import { validateCIN } from './src/utils/validateCIN.js'; console.log(JSON.stringify(validateCIN('L12345MH2020PLC123456'), null, 2))"

Send me the output. We'll confirm the result before proceeding to the next step.

"type": "Company",
  "valid": true,
  "status": "Listed",
  "state": "Maharashtra",
  "incorporationYear": "2020",
  "companyType": "Public Limited Indian Non-Government Company",
  "industryCode": "12345",
  "rocCode": "123456",
  "errors": [],
  "warnings": [],
  "verification": "Format checked only. MCA registration not verified."
Excellent! CIN test passed

Your validator successfully extracted the CIN fields and returned no structural errors.

One important limitation: this confirms that the current rules accept the test string's format. It does not confirm that the CIN is officially registered with MCA. We'll preserve that distinction in the final application.

Step 9 — Test invalid CINs
Now let's check whether the validator catches incorrect inputs and gives useful error messages.

Run this command in your VS Code terminal:

node --input-type=module -e "import { validateCIN } from './src/utils/validateCIN.js'; const tests = ['X12345MH2020PLC123456', 'L12A45MH2020PLC123456', 'L12345ZZ2020PLC123456', 'L12345MH20ABPLC123456', 'L12345MH2020PLC12345']; for (const value of tests) { const r = validateCIN(value); console.log('\nInput:', value); console.log('Valid:', r.valid); console.log('Errors:', r.errors); console.log('Warnings:', r.warnings); }"

These five cases check:

Incorrect listing character.

Invalid industry-code format.

Unknown state code.

Invalid incorporation-year format.

Incorrect CIN length.

Expected behavior: The first, second, fourth and fifth should be invalid. The third should produce a warning because ZZ isn't in our current state lookup table.

Send me the terminal output. After that, we'll test your existing validateLLPIN.js and then connect both validators to the FileSure interface.




"verification": "Format checked only. MCA registration not verified."
}
PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker> node --input-type=module -e "import { validateCIN } from './src/utils/validateCIN.js'; const tests = ['X12345MH2020PLC123456', 'L12A45MH2020PLC123456', 'L12345ZZ2020PLC123456', 'L12345MH20ABPLC123456', 'L12345MH2020PLC12345']; for (const value of tests) { const r = validateCIN(value); console.log('\nInput:', value); console.log('Valid:', r.valid); console.log('Errors:', r.errors); console.log('Warnings:', r.warnings); } 
>> node --input-type=module -e "import { validateCIN } from './src/utils/validateCIN.js'; const tests = ['X12345MH2020PLC123456', 'L12A45MH2020PLC123456', 'L12345ZZ2020PLC123456', 'L12345MH20ABPLC123456', 'L12345MH2020PLC12345']; for (const value of tests) { const r = validateCIN(value); console.log('\nInput:', value); console.log('Valid:', r.valid); console.log('Errors:', r.errors); console.log('Warnings:', r.warnings); }"
>>
I can see what happened. PowerShell is showing >>, which means it thinks your command is incomplete. You accidentally pasted the command twice, and the quotation marks or brackets haven't been closed.

Let's reset the terminal.

Step 1 — Exit the incomplete command
Press:

Ctrl + C
You should return to a normal prompt similar to:

PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker>
Step 2 — Run this shorter test
Copy this command once only:

node --input-type=module -e 'import { validateCIN } from "./src/utils/validateCIN.js"; for (const s of ["X12345MH2020PLC123456", "L12A45MH2020PLC123456", "L12345ZZ2020PLC123456", "L12345MH20ABPLC123456", "L12345MH2020PLC12345"]) { const r = validateCIN(s); console.log(s, "=>", r.valid, r.errors, r.warnings); }'

Step 3 — Send me the output
We should see:

Four inputs rejected.

The ZZ state-code example flagged with a warning.

Don't change any project files yet. We'll finish this test first.

20PLC123456', 'L12A45MH2020PLC123456', 'L12345ZZ2020PLC123456', 'L12345MH20ABPLC123456', 'L12345MH2020PLC12345']; for (const value of tests) { const r = validateCIN(value); console.log('\nInput:', value); console.log('Valid:', r.valid); console.log('Errors:', r.errors); console.log('Warnings:', r.warnings); }"
>> ^C
PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker> node --input-type=module -e 'import { validateCIN } from "./src/utils/validateCIN.js"; for (const s of ["X12345MH2020PLC123456", "L12A45MH2020PLC123456", "L12345ZZ2020PLC123456", "L12345MH20ABPLC123456", "L12345MH2020PLC12345"]) { const r = validateCIN(s); console.log(s, "=>", r.valid, r.errors, r.warnings); }'
file:///C:/Users/sudes/Desktop/filesure-cin-checker/filesure-cin-checker/[eval1]:1
import { validateCIN } from ./src/utils/validateCIN.js; for (const s of [X12345MH2020PLC123456, L12A45MH2020PLC123456, L12345ZZ2020PLC123456, L12345MH20ABPLC123456, L12345MH2020PLC12345]) { const r = validateCIN(s); console.log(s, =>, r.valid, r.errors, r.warnings); }
                            ^

SyntaxError: Unexpected token '.'
    at compileSourceTextModule (node:internal/modules/esm/utils:318:16)
    at ModuleLoader.createModuleWrap (node:internal/modules/esm/loader:231:12)
    at ModuleLoader.eval (node:internal/modules/esm/loader:270:23)
    at node:internal/process/execution:77:24
    at asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:11)
    at Object.runEntryPointWithESMLoader (node:internal/modules/run_main:123:19)
    at evalModuleEntryPoint (node:internal/process/execution:76:47)
    at node:internal/main/eval_string:37:3

Node.js v24.15.0
PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker>
I found the issue. PowerShell is removing the quotation marks around JavaScript strings before Node receives the command. Your validateCIN.js file is not the problem.

Let's avoid complicated terminal quoting entirely.

Step 10 — Create a test file
In VS Code, right-click the src folder.

Select New File.

Name it:

testCIN.js
4. Paste this code:


import { validateCIN } from './utils/validateCIN.js'

const tests = [
  'X12345MH2020PLC123456',
  'L12A45MH2020PLC123456',
  'L12345ZZ2020PLC123456',
  'L12345MH20ABPLC123456',
  'L12345MH2020PLC12345',
]

for (const value of tests) {
  const result = validateCIN(value)

  console.log('----------------------------')
  console.log('Input:', value)
  console.log('Valid:', result.valid)
  console.log('Errors:', result.errors)
  console.log('Warnings:', result.warnings)
}

5. Save the file using Ctrl + S.

Step 11 — Run the test file
In the terminal, run just this:

node .\src\testCIN.js

This method avoids PowerShell's nested quotation problem.

Expected results:

Four invalid CINs.

One unknown-state warning for ZZ.

Send me the output. We'll then remove this temporary test file after testing and proceed to the LLPIN validator.

----------------------------
Input: X12345MH2020PLC123456
Valid: false
Errors: [ 'The first character must be L (Listed) or U (Unlisted).' ]
Warnings: []
----------------------------
Input: L12A45MH2020PLC123456
Valid: false
Errors: [ 'Characters 2–6 must contain a five-digit industry code.' ]
Warnings: []
----------------------------
Input: L12345ZZ2020PLC123456
Valid: true
Errors: []
Warnings: [ 'Unrecognized state code: ZZ.' ]
----------------------------
Input: L12345MH20ABPLC123456
Valid: false
Errors: [ 'Characters 9–12 must contain a four-digit incorporation year.' ]
Warnings: []
----------------------------
Input: L12345MH2020PLC12345
Valid: false
Errors: [ 'CIN must contain exactly 21 characters. Received 20.' ]
Warnings: []
PS C:\Users\sudes\Desktop\filesure-cin-checker\filesure-cin-checker>
Excellent — your CIN validator is working, and all five tests behaved as the current rules specify.

One important distinction: L12345ZZ2020PLC123456 passes the character-format checks but has an unrecognized state code. We should not present it as a fully validated CIN. Later, we'll distinguish format valid from recognized fields so the interface communicates this accurately.

Next: Check the LLPIN validator
Your project has a separate validateLLPIN.js file. We need to test it before connecting both validators to the interface.

In VS Code:

Open src/utils/validateLLPIN.js.

Copy the entire contents of that file.

Paste it here.

I'll review the LLPIN rules and give you test cases before we connect CIN and LLPIN validation to the FileSure interface.

export function validateLLPIN(value) {
  const original = value ?? '';
  const normalized = original.trim().toUpperCase();

  if (!normalized) {
    return {
      isValid: false,
      type: 'LLP',
      normalized,
      errors: ['LLPIN cannot be empty.'],
      details: null,
    };
  }

  // Standard pattern: 3 letters, optional hyphen, 4 digits.
  const llpinPattern = /^[A-Z]{3}-?\d{4}$/;

  if (!llpinPattern.test(normalized)) {
    return {
      isValid: false,
      type: 'LLP',
      normalized,
      errors: [
        'Invalid LLPIN format. Expected 3 letters followed by 4 digits, optionally separated by a hyphen (example: ABC-1234).',
      ],
      details: null,
    };
  }

  const formatted = normalized.replace(
    /^([A-Z]{3})(\d{4})$/,
    '$1-$2',
  );

  return {
    isValid: true,
    type: 'LLP',
    normalized: formatted,
    errors: [],
    details: {
      entityType: 'Limited Liability Partnership',
      listingStatus: 'Not encoded in LLPIN',
      state: 'Not encoded in LLPIN',
      incorporationYear: 'Not encoded in LLPIN',
      companyType: 'Not applicable',
    },
  };
}
Your validateLLPIN.js is cleanly written and handles the main cases well:

Accepts lowercase or uppercase input.

Removes surrounding spaces.

Accepts ABC1234 and ABC-1234.

Normalizes the result to ABC-1234.

Correctly avoids inventing a state, incorporation year, or listing status.

There is one important limitation: this checks the format, not whether the LLPIN is actually registered with the Ministry of Corporate Affairs (MCA).

The pattern is consistent with examples on the MCA portal, including AAA-1111. The MCA also provides an official Find LLPIN service. 

Ministry of Corporate Affairs
+1

One small integration detail: your LLPIN function returns isValid, while your CIN function returns valid. We can standardize that when connecting the two, rather than changing working code now.

Step 12 — Test LLPIN validation
Create a new file inside src named testLLPIN.js.

Paste this code:


import { validateLLPIN } from './utils/validateLLPIN.js'

const tests = [
  'ABC-1234',
  'ABC1234',
  'abc-1234',
  'AB-1234',
  'ABCD-1234',
  'ABC-12A4',
  'ABC-12345',
  '',
]

for (const value of tests) {
  const result = validateLLPIN(value)

  console.log('----------------------------')
  console.log('Input:', value || '(empty)')
  console.log('Valid:', result.isValid)
  console.log('Normalized:', result.normalized)
  console.log('Errors:', result.errors)
}

Save it with Ctrl + S.

Then run:

node .\src\testLLPIN.js

Expected: The first three inputs should pass, with lowercase converted to uppercase. The remaining five should fail.

Send me the terminal output. Then we'll connect both validators to the FileSure interface.

