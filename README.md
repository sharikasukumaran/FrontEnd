# CME Clinical Care — Frontend Demo

A multi-page frontend prototype built with HTML5, CSS3 and vanilla JavaScript.

## Run the project
1. Extract the `clinical-app` folder.
2. Open the folder in VS Code.
3. Open `index.html` in a browser. For a smoother local development experience, use the VS Code Live Server extension.
4. Select **Staff Login** and use one of the demo accounts below.

## Demo login accounts
| Role | Username | Password |
|---|---|---|
| Receptionist | sharika | demo123 |
| Doctor | nimmy | demo123 |
| Lab Technician | ameen | demo123 |
| Pharmacist | jithin | demo123 |

## Pages and files
- `index.html`: Home page and About CME
- `login.html`: Staff login and role-based redirect
- `receptionist.html`: Patient registration, appointment booking, check-in, queue token and consultation bill printing
- `doctor.html`: Today's checked-in queue, consultation start, diagnosis, clinical notes and completion
- `lab-technician.html`: Test request, status and result entry
- `pharmacist.html`: Medicine batches, availability search and dispensing
- `css/styles.css`: Shared responsive styles
- `js/common.js`: Shared storage, session, role guard, navigation and validation helpers
- Other JavaScript files: Page-specific logic

## Browser storage
- `sessionStorage`: Current logged-in staff session. It is cleared when the browser tab/session ends or the user logs out.
- `localStorage`: Demo patients, appointments, lab requests, medicine batches and dispensing records.

Use **Logout** to end the current session. Use the browser's developer tools → Application → Local Storage to inspect demo data. To reset the demo, clear Local Storage for the page's origin and reload.

## Validation included
- Required fields and field-level error messages
- Patient name, age and Indian mobile number checks
- Duplicate patient phone check
- Appointment date and required-field checks
- Consultation diagnosis and notes checks
- Lab patient/test checks and result checks
- Medicine quantity, unique batch number and manufacturing/expiry date checks
- Expired batches excluded from available stock

## Important limitations
This is a learning/demo frontend, not a production clinical system. Login credentials are visible in frontend JavaScript and must never be used for real authentication. Browser storage is not secure or suitable for real patient data. A production system needs a backend, database, server-side authorization, audit logs, secure password hashing, input validation on the server, and appropriate privacy/security controls. The lab request form is a demonstration workflow; in a real clinical system, lab requests should be created by an authorized clinician and assigned to laboratory staff.
