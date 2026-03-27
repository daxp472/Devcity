name: Bug Report
description: Report a bug in DevCity
labels: ["bug"]
assignees: []

body:
  - type: markdown
    attributes:
      value: |
        Thanks for taking the time to fill out this bug report!

  - type: textarea
    id: description
    attributes:
      label: Description
      description: A clear and concise description of the bug
      placeholder: What happened?
    validations:
      required: true

  - type: textarea
    id: steps
    attributes:
      label: Steps to Reproduce
      description: Steps to reproduce the behavior
      placeholder: |
        1. Go to '...'
        2. Click on '...'
        3. Scroll down to '...'
        4. See error
    validations:
      required: true

  - type: textarea
    id: expected
    attributes:
      label: Expected Behavior
      description: What should happen instead?
      placeholder: What did you expect to happen?
    validations:
      required: true

  - type: textarea
    id: screenshots
    attributes:
      label: Screenshots or Logs
      description: Add screenshots, GIFs, or error logs if applicable
      placeholder: Paste logs or attach screenshots

  - type: input
    id: version
    attributes:
      label: Version
      description: What version of DevCity are you using?
      placeholder: v1.0.0
    validations:
      required: true

  - type: input
    id: os
    attributes:
      label: OS
      description: Operating system
      placeholder: Windows 11, macOS 13, Ubuntu 22.04
    validations:
      required: true

  - type: textarea
    id: additional
    attributes:
      label: Additional Context
      description: Any other context?
      placeholder: Add any other context about the problem
