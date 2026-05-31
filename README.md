# 🌐 Pulse — MERN Stack Social Media Platform

A full-stack social media application built with **MongoDB, Express.js, React.js, and Node.js**.

---

## 📁 Complete Folder Structure

```
socialapp/
│
├── server/                          # Node.js + Express Backend
│   ├── index.js                     # Main server entry point
│   ├── package.json
│   ├── .env.example                 # Copy this to .env
│   │
│   ├── models/                      # MongoDB Schemas (Mongoose)
│   │   ├── User.js                  # User model
│   │   ├── Post.js                  # Post model
│   │   └── Comment.js               # Comment model
│   │
│   ├── controllers/                 # Business logic
│   │   ├── authController.js        # Register, Login, Get Me
│   │   ├── userController.js        # Profile, Follow, Search
│   │   ├── postController.js        # CRUD + Like/Unlike
│   │   └── commentController.js     # Add/Delete Comments
│   │
│   ├── routes/                      # API Route definitions
│   │   ├── auth.js                  # /api/auth/*
│   │   ├── users.js                 # /api/users/*
│   │   ├── posts.js                 # /api/posts/*
│   │   └── comments.js              # /api/comments/*
│   │
│   ├── middleware/                  # Custom middleware
│   │   ├── auth.js                  # JWT protect middleware
│   │   └── upload.js                # Multer file upload config
│   │
│   └── uploads/                     # Uploaded images (auto-created)
│
└── client/                          # React.js Frontend
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js                   # Router + Route guards
        ├── index.js                 # React entry point
        ├── styles.css               # Global styles
        │
        ├── context/
        │   └── AuthContext.js       # Global auth state (React Context)
        │
        ├── pages/
        │   ├── Home.js              # Feed page
        │   ├── Login.js             # Login form
        │   ├── Register.js          # Register form
        │   ├── Profile.js           # User profile page
        │   └── Search.js            # User search page
        │
        └── components/
            ├── layout/
            │   ├── Navbar.js        # Top navigation bar
            │   ├── Avatar.js        # Reusable avatar component
            │   └── Spinner.js       # Loading spinner
            ├── posts/
            │   ├── PostCard.js      # Individual post with actions
            │   ├── CreatePost.js    # Post creation form
            │   ├── CommentSection.js # Comments list + form
            │   └── EditPostModal.js  # Edit post modal
            └── profile/
                └── FollowButton.js  # Follow/Unfollow button
```

---

## 🔗 Backend API Routes

### Auth — `/api/auth`
| Method | Endpoint         | Protected | Description              |
|--------|-----------------|-----------|--------------------------|
| POST   | /register        | No        | Register new user        |
| POST   | /login           | No        | Login, returns JWT token |
| GET    | /me              | Yes       | Get logged-in user       |

### Users — `/api/users`
| Method | Endpoint             | Protected | Description               |
|--------|---------------------|-----------|---------------------------|
| GET    | /search?q=username  | Yes       | Search users by username  |
| GET    | /:id                | No        | Get user profile          |
| PUT    | /:id                | Yes       | Update own profile + pic  |
| PUT    | /:id/follow         | Yes       | Follow / Unfollow user    |
| GET    | /:id/posts          | No        | Get all posts by a user   |

### Posts — `/api/posts`
| Method | Endpoint      | Protected | Description              |
|--------|--------------|-----------|--------------------------|
| GET    | /            | No        | Get all posts (feed)     |
| POST   | /            | Yes       | Create new post          |
| GET    | /:id         | No        | Get single post          |
| PUT    | /:id         | Yes       | Edit own post            |
| DELETE | /:id         | Yes       | Delete own post          |
| PUT    | /:id/like    | Yes       | Like / Unlike post       |

### Comments — `/api/comments`
| Method | Endpoint      | Protected | Description              |
|--------|--------------|-----------|--------------------------|
| POST   | /:postId     | Yes       | Add comment to post      |
| DELETE | /:id         | Yes       | Delete own comment       |

---

## 🚀 Step-by-Step Setup Guide

### Prerequisites
- Node.js (v16 or higher) — https://nodejs.org
- MongoDB (local install or free Atlas account) — https://mongodb.com
- npm (comes with Node.js)

---

### Step 1: Clone / Download Project
```bash
# If using git:
git clone <your-repo-url>
cd socialapp

# Or just navigate to the socialapp folder
```

---

### Step 2: Set Up the Backend

```bash
# Navigate to server folder
cd server

# Install backend dependencies
npm install

# Create your .env file from the example
cp .env.example .env
```

Now **open `.env`** and fill in your values:
```env
MONGO_URI=mongodb://localhost:27017/socialapp
JWT_SECRET=replace_this_with_a_long_random_secret_string
PORT=5000
CLIENT_URL=http://localhost:3000
```

> 💡 **MongoDB Atlas** (cloud): Replace MONGO_URI with your Atlas connection string

Start the backend:
```bash
# Development mode (auto-restarts on changes)
npm run dev

# OR production mode
npm start
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:5000
```

---

### Step 3: Set Up the Frontend

Open a **new terminal tab**:

```bash
# Navigate to client folder
cd client

# Install frontend dependencies
npm install

# Start the React development server
npm start
```

The app opens at **http://localhost:3000** 🎉

---

## 🔐 How JWT Authentication Works

```
1. User registers / logs in
2. Server verifies credentials
3. Server creates a JWT token (signed with JWT_SECRET, valid 7 days)
4. Client stores token in localStorage
5. Client sends token in Authorization header: "Bearer <token>"
6. Server middleware verifies token on every protected route
7. If valid → proceed; if invalid/expired → 401 Unauthorized
```

---

## 🧩 Key Features Explained

### Password Hashing
```js
// When registering: hash the password
const hashedPassword = await bcrypt.hash(password, 12); // 12 = cost factor

// When logging in: compare plain text vs hash
const isMatch = await bcrypt.compare(password, user.password);
```

### Protected Routes (Backend)
```js
// Any route using protect middleware requires a valid JWT
router.put("/:id/follow", protect, followUser);

// Inside protect middleware:
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // { id, username, email }
```

### Protected Routes (Frontend)
```jsx
// PrivateRoute redirects to /login if not authenticated
const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};
```

### File Uploads
Posts and profile pictures are uploaded using `multipart/form-data`:
```js
const formData = new FormData();
formData.append("content", text);
formData.append("image", file);
await axios.post("/api/posts", formData, {
  headers: { "Content-Type": "multipart/form-data" }
});
```

---

## 🌐 Environment Variables

### Server (`server/.env`)
| Variable     | Description                          | Example                              |
|-------------|--------------------------------------|--------------------------------------|
| MONGO_URI   | MongoDB connection string             | mongodb://localhost:27017/socialapp  |
| JWT_SECRET  | Secret key for signing JWT tokens     | myS3cr3tK3y_change_this!             |
| PORT        | Port the server runs on               | 5000                                 |
| CLIENT_URL  | Frontend URL (for CORS)               | http://localhost:3000                |

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoDB connection failed` | Make sure MongoDB is running (`mongod` command) or check Atlas URI |
| `JWT_SECRET not set` | Add JWT_SECRET to your .env file |
| `CORS error in browser` | Ensure CLIENT_URL in .env matches your React app URL |
| `Cannot POST /api/auth/register` | Server not running — run `npm run dev` in server folder |
| Images not loading | Check `http://localhost:5000` is the correct server URL |
| `npm install` fails | Delete `node_modules` and `package-lock.json`, then retry |

---

## 📦 Tech Stack

| Layer     | Technology         |
|-----------|-------------------|
| Frontend  | React.js 18, React Router v6, Axios |
| Backend   | Node.js, Express.js |
| Database  | MongoDB, Mongoose |
| Auth      | JWT (jsonwebtoken), bcryptjs |
| Uploads   | Multer |
| Styling   | Pure CSS (no framework) |

---

## 🎯 Features Checklist

- [x] User Registration & Login
- [x] JWT Authentication
- [x] Password Hashing (bcrypt)
- [x] Create / Edit / Delete Posts
- [x] Image uploads on posts and profile
- [x] Like / Unlike Posts
- [x] Comment on Posts
- [x] Delete Comments
- [x] Follow / Unfollow Users
- [x] User Profile Page with stats
- [x] Edit Profile (bio + profile picture)
- [x] User Search (real-time debounced)
- [x] Protected Routes (frontend + backend)
- [x] Responsive Design
- [x] Feed showing all posts
