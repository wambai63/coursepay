# Course Pay – Study Notes

## Backend

**How is the database structured?**
- MongoDB database called `coursepay`, with 4 collections:
  - `users` – name, email, phone, account type, role, hashed password
  - `classes` – title, price, ages, category, sessions (with spots left), lecturer (name and role)
  - `orders` – parent details, students, classes booked, total, payment and booking status
  - `contactmessages` – messages from the contact form

**What did you consider when designing the database (classes/lessons)?**
- Each class is one document, with its sessions stored inside it.
- Every session tracks `spotsLeft`, so classes can't be overbooked.
- Prices are whole naira numbers, to avoid decimal errors.
- Orders save the class title and price at booking time, so later price changes don't alter old orders.
- Emails and order references are unique, and searched fields are indexed for speed.
- Every class must have a lecturer; the database rejects a class without one.

**How is "students enrolled" worked out?**
- It isn't stored. The server adds up the seats booked for each class across all orders every time classes are loaded.
- So it's always accurate and can't go out of date.

**How do you limit bookings to 5 children?**
- One booking can include at most 5 children, and at most 5 seats per class.
- The website stops you adding a 6th child, and the server rejects it too, so the limit can't be bypassed.

**Explain your routes.**
- **GET** reads data: `GET /api/classes` lists classes; `GET /api/orders/mine` shows my orders.
- **POST** creates data: `POST /api/auth/register` signs up; `POST /api/orders` books a class.
- **PUT** replaces data: `PUT /api/classes/:id` (admin) updates a whole class.
- **PATCH** changes part of something: `PATCH /api/auth/me` edits a profile.
- **DELETE** removes data: `DELETE /api/classes/:id` (admin) removes a class.
- **Another GET example:** `GET /api/classes/coding-for-kids` returns one class.
- **Extra features I could add:**
  - POST `/api/classes/:id/reviews` – parents leave a review.
  - DELETE `/api/auth/me` – users delete their account.

**If someone cancels a booking, which route gets their money back?**
- Not built yet. I would add `POST /api/orders/:reference/cancel`.
- It would mark the order "cancelled", give the seats back to the class, and ask the payment provider (e.g. Paystack) for a refund.

**Why is MongoDB suitable?**
- The data is document-shaped: a class and its sessions fit in one document.
- It stores JSON, the same format the website and server use.
- The flexible schema makes adding new fields easy.
- Atlas has a free, hosted plan with backups.

**How would you make the application more secure?**
- Already done: hashed passwords (bcrypt), login tokens (JWT), input checks (Zod), limits on login attempts, security headers (Helmet), CORS.
- Next steps:
  - Use HTTPS everywhere.
  - Store login tokens in secure cookies instead of browser storage.
  - Add email verification and password reset.
  - Add two-factor login for admins.
  - Allow only the server's IP address in Atlas Network Access.
  - Verify payment provider webhooks.
  - Keep secrets out of code and update packages regularly.

## Postman

**What is Postman?**
- An app for sending requests to an API and seeing the responses, without needing the website.

**Why did you use Postman?**
- To test each route on its own: check it works, returns the right data, and gives the right errors.
- It's quicker than clicking through the website, and it can test admin routes that have no screen yet.

**How do you run/test the API in Postman?**
1. Start the API: `npm run dev:api`.
2. **GET** `http://localhost:4000/api/health` → should show `"database": "connected"`.
3. **POST** `http://localhost:4000/api/auth/login` with body `{ "email": "demo@coursepay.ng", "password": "demo1234" }` → copy the `token`.
4. For protected routes, open **Authorization → Bearer Token** and paste the token, then send, e.g. **GET** `/api/orders/mine`.
5. Check the status code (200 = OK, 401 = not logged in) and the response data.

## Frontend

**Is the frontend responsive?**
- Yes. It uses **Tailwind CSS**, which adjusts the layout for phones, tablets and desktops (e.g. filters become a pop-up sheet on phones).
- Other options would be Bootstrap or plain CSS media queries.

**How would I search for a specific class?**
- On the Classes page, type in the search bar (e.g. "coding").
- It matches the title, category, description and instructor, and every word must match.
- You can narrow results with filters for category, age, price, duration and online/in-person.
- The FAQ page has no search box; questions are grouped in an accordion instead.

**How did you get the nine lessons?**
- The Classes page shows **9 classes at a time** (`PAGE_SIZE = 9` in `ClassesPage.tsx`).
- There are 12 classes in total; **Load more classes** shows the rest.
- The classes come from the database (`GET /api/classes`), loaded there by the seed script (`npm run seed`).
