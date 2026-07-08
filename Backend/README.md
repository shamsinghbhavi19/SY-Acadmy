# SachYani Badminton Academy — Backend API

Production-ready REST API for the SachYani Badminton Academy contact form,
built with Node.js, Express.js, MongoDB Atlas, and Mongoose.

## Folder Structure

```
backend/
│
├── config/
│   └── db.js                  # MongoDB Atlas connection
│
├── controllers/
│   └── inquiryController.js   # Business logic for inquiries
│
├── middleware/
│   ├── validateInquiry.js     # Field/format validation
│   ├── notFound.js            # 404 handler
│   └── errorHandler.js        # Centralized error handler
│
├── models/
│   └── Inquiry.js             # Mongoose schema/model
│
├── routes/
│   └── inquiryRoutes.js       # /api/inquiry routes
│
├── .env                       # Environment variables (not committed in real projects)
├── .env.example                # Template for environment variables
├── .gitignore
├── package.json
├── server.js                  # App entry point
└── README.md
```

## 1. Prerequisites

- [Node.js](https://nodejs.org/) v18 or later installed
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account with a cluster created
- npm (comes bundled with Node.js)

## 2. Installation

```bash
# 1. Move into the backend folder
cd backend

# 2. Install dependencies
npm install
```

This installs: `express`, `mongoose`, `cors`, `dotenv` (dependencies) and
`nodemon` (dev dependency for auto-restart during development).

## 3. Configure Environment Variables

The project already includes a `.env` file with placeholder values. Update it
with your own MongoDB Atlas credentials (`.env.example` is provided as a
reference template):

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas connection string
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/sachyani_academy?retryWrites=true&w=majority

# Comma-separated list of allowed frontend origins for CORS
CLIENT_ORIGIN=http://localhost:3000,http://127.0.0.1:5500,http://localhost:5500
```

### How to get your MongoDB Atlas connection string
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Open your Cluster → click **Connect** → **Drivers**.
3. Copy the connection string (it looks like
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/`).
4. Replace `<username>` and `<password>` with your database user's credentials.
5. Add a database name after the host, e.g. `.../sachyani_academy?retryWrites=true&w=majority`.
6. Under **Network Access** in Atlas, whitelist your IP address (or `0.0.0.0/0` for testing).
7. Paste the finished string into `MONGO_URI` in `.env`.

## 4. Running the Server

**Development (auto-restarts on file changes using nodemon):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

On success you should see:
```
MongoDB Atlas connected: cluster0-shard-00-01.xxxxx.mongodb.net
Server running in development mode on port 5000
```

The API will be available at: `http://localhost:5000`

## 5. API Reference

### Health Check
```
GET /
```
**Response 200**
```json
{ "success": true, "message": "SachYani Badminton Academy API is running" }
```

### Submit an Inquiry
```
POST /api/inquiry
Content-Type: application/json
```

**Request Body**
| Field   | Type   | Required | Rules                                      |
|---------|--------|----------|---------------------------------------------|
| name    | string | Yes      | Min 2 characters                            |
| phone   | string | Yes      | 7–20 chars; digits, spaces, `+ ( ) -` only  |
| email   | string | Yes      | Must be a valid email format                |
| message | string | Yes      | Min 10 characters                           |

**Example Request**
```json
{
  "name": "John Doe",
  "phone": "+968 9123 4567",
  "email": "john@example.com",
  "message": "I would like to know more about your beginner training program."
}
```

**Success Response — 201 Created**
```json
{
  "success": true,
  "message": "Your inquiry has been received. We will get back to you soon.",
  "data": {
    "id": "665f1c2e8b1d2c0012a4e5f1",
    "name": "John Doe",
    "phone": "+968 9123 4567",
    "email": "john@example.com",
    "message": "I would like to know more about your beginner training program.",
    "createdAt": "2026-07-08T10:15:23.000Z"
  }
}
```

**Validation Error Response — 400 Bad Request**
```json
{
  "success": false,
  "message": "Validation failed. Please check the fields below.",
  "errors": {
    "name": "Name is required",
    "phone": "Please provide a valid phone number",
    "email": "Please provide a valid email address",
    "message": "Message must be at least 10 characters long"
  }
}
```

**Server Error Response — 500 Internal Server Error**
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## 6. Testing Instructions

You can test the API using **curl**, **Postman**, or **Thunder Client**.

### Using curl

**Valid request:**
```bash
curl -X POST http://localhost:5000/api/inquiry \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+968 9123 4567",
    "email": "john@example.com",
    "message": "I would like to know more about your beginner training program."
  }'
```

**Missing fields (expect 400):**
```bash
curl -X POST http://localhost:5000/api/inquiry \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Invalid email/phone (expect 400):**
```bash
curl -X POST http://localhost:5000/api/inquiry \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jo",
    "phone": "abc",
    "email": "not-an-email",
    "message": "short"
  }'
```

**Health check:**
```bash
curl http://localhost:5000/
```

### Using Postman
1. Create a new `POST` request to `http://localhost:5000/api/inquiry`.
2. Go to the **Body** tab → select **raw** → choose **JSON**.
3. Paste the example request body above.
4. Click **Send** and confirm you receive a `201` response.
5. Check your MongoDB Atlas collection (`sachyani_academy` → `inquiries`) to confirm the document was saved.

## 7. Connecting the Frontend

From the frontend's `contact.html` form, submit the form data as JSON to:
```
POST http://localhost:5000/api/inquiry
```
Example `fetch` call to add on the frontend:
```javascript
fetch('http://localhost:5000/api/inquiry', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, phone, email, message })
})
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
```
Make sure the frontend's origin is included in `CLIENT_ORIGIN` in `.env` so CORS allows the request.

## 8. Notes on Architecture

- **Clean separation of concerns**: routes → middleware (validation) → controller → model.
- **Validation happens twice** for defense in depth: once in `middleware/validateInquiry.js`
  (fast, request-level checks) and again at the Mongoose schema level in `models/Inquiry.js`
  (guarantees data integrity even if the model is used elsewhere).
- **Centralized error handling** via `middleware/errorHandler.js` ensures all errors
  (validation, database, unexpected) return a consistent JSON shape.
- **Environment variables** keep secrets and environment-specific config out of the codebase.
- All database operations use **async/await** with try/catch blocks that forward errors
  to the centralized error handler via `next(error)`.
