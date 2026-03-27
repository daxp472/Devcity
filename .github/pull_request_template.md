name: Pull Request
description: Submit a pull request to DevCity
labels: []

body:
  - type: markdown
    attributes:
      value: |
        Thanks for contributing to DevCity! Please fill out the PR details below.

  - type: input
    id: issue
    attributes:
      label: Related Issue
      description: Issue number (e.g., #123)
      placeholder: "Fixes #123"

  - type: textarea
    id: description
    attributes:
      label: Description
      description: Describe your changes
      placeholder: What changes did you make?
    validations:
      required: true

  - type: textarea
    id: testing
    attributes:
      label: Testing
      description: How have you tested these changes?
      placeholder: Describe your testing approach
    validations:
      required: true

  - type: checkboxes
    id: checklist
    attributes:
      label: Verification Checklist
      options:
        - label: My code follows the code style of this project
        - label: I have performed a self-review of my own code
        - label: I have commented my code, particularly in hard-to-understand areas
        - label: I have made corresponding changes to the documentation
        - label: My changes generate no new warnings
        - label: I have added tests that prove my fix is effective or that my feature works
        - label: New and existing unit tests passed locally with my changes
