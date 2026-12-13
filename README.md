# Pago Bella Wallet

Build a hyper-realistic, authentic Italian utility bill payment mobile app named 'WALLET BILL PAYMENT'. Use the uploaded circular eagle image as the official app logo across the Login screen, PIN screen, Home Dashboard header, digital receipts, and set it as the mobile web app icon (favicon & Apple/Android home screen icon).



Brand Color Palette:

Deep Navy Blue (#0A2540), Trust Blue (#0055A5), Rich Gold/Amber (#D4AF37 / #F59E0B), and Crisp White (#FFFFFF).



Strict Single-User Authentication Flow:

1. Restricted Email OTP Login: Only allow a single authorized email address ashandumindu78@gmail.com). Block any other email with 'Access Denied: Unauthorized Account'. Integrate real email OTP delivery via EmailJS so a 6-digit login verification code is sent directly to ashandumindu78@gmail.com upon login.

2. 4-Digit Security PIN (1991): After email OTP verification (and whenever the app is reopened), require the 4-digit security PIN set to 1991 on an authentic Italian banking PIN pad screen with a biometric fingerprint icon.



Main App Features & OTP-Verified Payment Flow:

1. Home Dashboard: Header displaying the 'WALLET BILL PAYMENT' logo, Euro (€) wallet balance (€1,450.00), quick action buttons (Inquadra QR, Paga Bollettino, Storico), and recent transactions with real Italian providers (Enel Energia, TIM, A2A, Eni Plenitude, PagoPA TARI).

2. Bill Categories: Luce (Electricity), Gas, Acqua (Water), Telefonia/Internet, Multe (Fines), and Bollettino Postale.

3. Interactive pagoPA QR Scanner & Manual Entry: Camera viewfinder frame to scan pagoPA QR codes, plus a 'Simula Scansione' button that auto-fills a sample bill (Ente Creditore: Enel Energia S.p.A., Codice Avviso: 3020 4589 1234 5678 90, Importo: €84.50).

4. OTP-Confirmed Payment & Email Receipt:

- When clicking 'Paga Ora' (Pay Now), ask for the 1991 PIN first, and then automatically send a new 6-digit Transaction Verification OTP via EmailJS to ashandumindu78@gmail.com.

- Display a secure Italian banking OTP confirmation popup/screen ('Inserisci il codice OTP inviato alla tua email') with a countdown timer and 'Resend Code' option.

- Only after entering the valid email OTP code, process the payment, deduct the Euro amount from the wallet balance, show an official pagoPA digital receipt (Ricevuta Telematica) with 'Scarica PDF', AND automatically send an official payment confirmation receipt email via EmailJS to YOUR_EMAIL@gmail.com with full bill details, IUV code, paid amount (€), and timestamp.

- Provide a clear settings/setup panel or prompt for my EmailJS Service ID, Template ID, and Public Key so real emails work immediately.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pago-bella-wallet.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/96697e7e-f5db-453e-a482-00e07f47e7e1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
