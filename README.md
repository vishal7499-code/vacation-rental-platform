# Vacation Rental Platform

A full-stack web app where people can list homes for rent, upload photos and leave reviews. It is built with Node.js, Express and MongoDB, with EJS pages rendered on the server.

**Live demo:** https://vacation-rental-platform-919g.onrender.com/listing

The demo runs on a free server, so the first load can take up to a minute.

## Features

- Sign up, log in and log out
- View all listings and open one for details
- Add a listing with a photo, price and location
- Edit or delete your own listings only
- Add a star rating and comment, and delete your own reviews only
- Form checks on both the browser and the server
- Error page for wrong links and server errors

## Tech stack

| Part | Technology |
| --- | --- |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Pages | EJS, EJS-Mate, Bootstrap |
| Login | Passport.js (local strategy), Express sessions stored in MongoDB |
| Image uploads | Multer, Cloudinary |
| Validation | Joi |
| Hosting | Render |

## Project structure

```
app.js          App setup, sessions, login and error handling
Router/         Routes for listings, reviews and users
controllers/    Logic for each route
models/         Mongoose models: Listing, Review, User
middleware.js   Login and owner checks
schema.js       Joi validation rules
views/          EJS pages
public/         CSS and JavaScript
```

## Run it on your computer

1. Clone the project and install the packages:

```bash
git clone https://github.com/vishal7499-code/vacation-rental-platform.git
cd vacation-rental-platform
npm install
```

2. Create a file named `.env` in the main folder:

```
ATLAS_URL=your_mongodb_connection_string
SECRET=any_long_random_text
CLOUD_NAME=your_cloudinary_name
CLOUD_API_KEY=your_cloudinary_key
CLOUD_API_SECRET=your_cloudinary_secret
```

3. Start the app and open http://localhost:8080

```bash
npm start
```

## Author

Vishal Jha – [GitHub](https://github.com/vishal7499-code)
