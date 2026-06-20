# Secure Cloud Password Vault & Strength Auditor

Full-stack internship MVP using HTML, CSS, JavaScript, Node.js, Express, MongoDB, Passport JWT, bcrypt, PBKDF2/AES client-side encryption concepts, and zxcvbn password auditing.

## Pages Included

1. Home
2. Login
3. Register
4. Dashboard
5. Vault
6. Add Password
7. Edit Password
8. Password Details
9. Password Auditor
10. Alerts
11. Profile
12. Settings
13. Activity
14. Encryption Info
15. Help

## Run

```bash
npm install
copy .env.example .env
npm start
```

Open `http://localhost:5000`.

## Security Note

This is an educational MVP. The frontend encrypts password fields before sending them to the server, and the server stores only encrypted payloads. For production, add HTTPS, refresh tokens, CSRF protections, rate limiting, strict key management, and professional security review.
