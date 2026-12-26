# ABKM सीहोर (Node + Express + MongoDB)
## Local
1. mongodb.com/atlas पर Free cluster और database user बनाएँ, connection string लें।
2. `.env.example` को `.env` नाम से copy करके values भरें।
3. `npm install` फिर `npm start` → http://localhost:3000 (admin: /admin)
## Deploy (Render)
1. Code GitHub repo में डालें (`.env` नहीं)।
2. Render → New → Blueprint → repo चुनें।
3. MONGODB_URI और ADMIN_PASSWORD भरें।
4. Atlas → Network Access में Render service के outbound IP ranges जोड़ें।
