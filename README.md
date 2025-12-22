# Messaging App
A messaging web application built with Node.js, Express, and PostgreSQL, developed as part of The Odin Project backend curriculum. This project demonstrates user authentication, backend routing, and a real-world use case of message delivery between users. 

## 🚀 Project Summary
This application lets users:
- Register and authenticate (sign up / log in)
- See wich user is online
- Send messages and images to other users
- View received and sent messages in a pretty interface
- Customize user profiles (username, avatar, banner, country etc.)
Although real-time features are outside the scope of the curriculum (e.g., websockets), this app provides the core messaging experience via API requests and backend persistence. 

## 🎨 Live preview
The server will take a few second to start as it'is deployed on free plan (Le serveur prendra un peu de temps pour demarer car l'app est deploye sur un plan gratuit de Render).
[See the application (Voir l'application)](https://messaging-app-client-five.vercel.app/)

## ✨ Key Features
- 🛂 User Authentication – Signup and protected sessions

- 📩 Message Sending – Users send messages to other users

- 🔍 User Profiles – Users manage profile info

- 📦 Backend API – Express routes for messages and users

- 💾 Persistent Storage – Messages stored in PostgreSQL with Prisma

☁️ Deployed – Live on a PaaS platform (Render)


## 🧱 Technologies Used

1 .backend
- Node.js — Backend runtime
- Express — Routing and middleware
- PostgreSQL — Relational database for users & messages
- Prisma ORM  — DB queries
- JWT Refresh/Access tokens

2. Frontend
- React + Vite for UI
- React-router for Routing
  
## 🧠 What I Learned
This project helped me build real backend skills including:
- Designing and implementing authentication & authorization
- Structuring a backend with secure routes and middleware
- Handling CRUD operations for messages and user data
- Persisting relational data with a SQL database
- Separating backend logic from frontend UI — a real API-driven architecture 
Even though real-time updates weren’t required, this app sets the foundation for future enhancements like WebSockets / real-time chat.

## 🚀 Possible Enhancements
- Implement real-time communication with WebSockets
- Add friend lists
- Add group feature like Whatsapp

## 🏁 Conclusion

The Messaging App project bridges standard web apps and real communication platforms. It’s a solid backend showcase of authentication, routing, security, and persistent messaging logic that’s relevant for junior full-stack and backend positions. 


## 📁 Project structure
```
.
├── README.md
├── apps
│   ├── api
│   │   ├── babel.config.js
│   │   ├── eslint.config.js
│   │   ├── package.json
│   │   ├── prisma.config.ts
│   │   └── src
│   │       ├── app.js
│   │       ├── config
│   │       │   ├── cloudinary.js
│   │       │   ├── cors.js
│   │       │   └── session.js
│   │       ├── controllers
│   │       │   ├── authControler.js
│   │       │   ├── messageController.js
│   │       │   └── userController.js
│   │       ├── errors
│   │       │   └── CustomErrors.js
│   │       ├── generated
│   │       │   └── prisma
│   │       ├── middlewares
│   │       │   ├── authMdw.js
│   │       │   ├── paramsMdw.js
│   │       │   ├── queryMdw.js
│   │       │   ├── uploadMdw.js
│   │       │   ├── uptLastSeen.js
│   │       │   └── validation.js
│   │       ├── prisma
│   │       │   ├── migrations/
│   │       │   ├── prisma.js
│   │       │   └── schema.prisma
│   │       ├── routes
│   │       │   ├── auth.js
│   │       │   ├── index.js
│   │       │   ├── message.js
│   │       │   └── user.js
│   │       └── tests
│   │           ├── agent.js
│   │           ├── jest.setup.js
│   │           └── scripts
│   └── client
│       ├── README.md
│       ├── dist/
│       ├── eslint.config.js
│       ├── index.html
│       ├── package.json
│       ├── public/
│       ├── src
│       │   ├── App.jsx
│       │   ├── assets/
│       │   ├── features
│       │   │   ├── auth/
│       │   │   ├── conversation/
│       │   │   ├── error/
│       │   │   ├── home/
│       │   │   ├── profile/
│       │   │   └── users/
│       │   ├── layout/
│       │   ├── main.jsx
│       │   ├── routes.jsx
│       │   ├── styles
│       │   │   ├── App.module.css
│       │   │   └── base.css
│       ├── vercel.json
│       └── vite.config.js
├── eslint.config.js
├── libs
│   ├── api-client
│   │   ├── package.json
│   │   └── src
│   │       ├── apiFetch.js
│   │       ├── index.js
│   │       └── processDataReturn.js
│   ├── ui
│   │   ├── package.json
│   │   └── src/
│   └── utils
│       ├── package.json
│       └── src/
├── package.json
├── pnpm-lock.yaml
└── pnpm-workspace.yaml
```
