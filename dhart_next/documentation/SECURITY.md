# Security Policy

## = Security Measures Implemented

This document outlines the security measures implemented in this Next.js application.

### 1. Environment Variables Protection

**Status:**  Implemented

- All sensitive credentials are stored in `.env` files (git-ignored)
- Example file `.env.example` provided for reference
- Never commit actual credentials to version control

**Action Required:**

```bash
# Copy .env.example to .env and fill with actual credentials
cp .env.example .env

# IMPORTANT: Rotate your WooCommerce API keys if they were previously committed
# Go to WooCommerce > Settings > Advanced > REST API
```

### 2. XSS (Cross-Site Scripting) Protection

**Status:**  Implemented

- All HTML content from WordPress/WooCommerce is sanitized using DOMPurify
- Sanitization utilities located in `src/lib/security/sanitize.ts`
- Two levels of sanitization:
  - `sanitizeHTML()` - For full descriptions (allows more tags)
  - `sanitizeShortDescription()` - For short descriptions (more restrictive)

### 3. Input Validation

**Status:**  Implemented

- All API routes validate and sanitize input parameters
- Validation utilities in `src/lib/security/validation.ts`
- Validates:
  - Integer ranges (pagination, IDs)
  - Float values (prices)
  - Search queries (sanitized)
  - Email addresses (comprehensive regex)
  - Passwords (strong requirements)
  - Usernames (alphanumeric + allowed chars)

### 4. Password Requirements

**Status:**  Implemented

Passwords must meet the following criteria:

- Minimum 12 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- Cannot be a common/weak password

### 5. Security Headers

**Status:**  Implemented

Configured in `next.config.mjs`:

- `Strict-Transport-Security` - Forces HTTPS
- `X-Frame-Options` - Prevents clickjacking
- `X-Content-Type-Options` - Prevents MIME sniffing
- `Content-Security-Policy` - Prevents various attacks
- `Referrer-Policy` - Controls referrer information
- `Permissions-Policy` - Restricts browser features

### 6. CSRF Protection

**Status:**  Implemented

- Middleware validates origin for state-changing requests (POST, PUT, DELETE, PATCH)
- Located in `middleware.ts`
- Blocks cross-origin requests

### 7. Conditional Logging

**Status:**  Implemented

- Production-safe logger in `src/lib/logger.ts`
- Console logs only appear in development
- Error logs sanitized in production

### 8. Dependency Security

**Status:**  Implemented

- All known vulnerabilities fixed
- Regular security audits recommended:
  ```bash
  npm audit
  npm audit fix
  ```

## =� Critical Security Reminders

### DO:

 Keep `.env` files secure and never commit them
 Rotate API keys regularly (every 90 days)
 Run `npm audit` before deployments
 Use HTTPS in production
 Enable 2FA for WordPress admin accounts
 Keep dependencies updated
 Review code changes for security implications

### DON'T:

L Never commit `.env` files
L Never log sensitive information
L Never disable security headers
L Never use weak passwords
L Never expose API keys in client-side code
L Never trust user input without validation

## =� Security Checklist for Deployment

Before deploying to production:

- [ ] Environment variables are set in deployment platform (Vercel, etc.)
- [ ] WooCommerce API keys are rotated if previously exposed
- [ ] `.env` file is not in git history
- [ ] `npm audit` shows 0 vulnerabilities
- [ ] HTTPS is enabled
- [ ] WordPress/WooCommerce backend is updated
- [ ] Strong admin passwords are in use
- [ ] WordPress application passwords are used (not main passwords)
- [ ] Firewall rules are configured
- [ ] Rate limiting is configured at infrastructure level

## =

Security Testing

Recommended security tests:

1. **XSS Testing**: Try injecting scripts in product descriptions
2. **CSRF Testing**: Attempt cross-origin requests
3. **SQL Injection**: Test with special characters (mitigated by WordPress/WooCommerce)
4. **Rate Limiting**: Test API endpoints for abuse
5. **Authentication**: Test password reset, login attempts

## =� Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. Email security details privately to the maintainers
3. Allow time for the issue to be fixed before public disclosure

## = Security Update Schedule

- **Dependencies**: Check weekly with `npm audit`
- **WordPress/WooCommerce**: Update within 48 hours of security releases
- **API Keys**: Rotate every 90 days
- **Security Review**: Conduct quarterly security audits

## =� Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security Best Practices](https://nextjs.org/docs/advanced-features/security-headers)
- [WordPress Security Guide](https://wordpress.org/support/article/hardening-wordpress/)
- [WooCommerce Security](https://woocommerce.com/document/woocommerce-security/)

## =� Security Features Roadmap

### Future Enhancements (Recommended):

1. **Rate Limiting**: Implement at application level
2. **JWT Authentication**: Migrate from Basic Auth to JWT
3. **HttpOnly Cookies**: Store tokens in httpOnly cookies instead of localStorage
4. **WAF Integration**: Add Web Application Firewall
5. **Security Monitoring**: Implement real-time security monitoring
6. **Automated Security Scans**: Add to CI/CD pipeline
7. **Session Management**: Implement proper session timeouts
8. **IP Whitelisting**: For admin endpoints

---

**Last Updated**: 2025-11-19
**Security Version**: 1.0.0
