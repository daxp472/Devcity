# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in DevCity, please email us at security@example.com instead of using the issue tracker.

Please include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested fixes

We will acknowledge receipt within 24 hours and provide status updates as we work on a fix.

## Security Practices

- All API keys and sensitive data are stored in environment variables
- Database connections use secure authentication
- Password hashing uses bcrypt with salt rounds
- CORS is properly configured for production
- Input validation is implemented on all endpoints
- SQL injection prevention through parameterized queries
- XSS prevention through input sanitization

## Dependencies

We regularly update our dependencies to patch known vulnerabilities. Users should keep their installations up to date.

## Compliance

DevCity implements security best practices and aims to maintain a secure codebase for all users.
