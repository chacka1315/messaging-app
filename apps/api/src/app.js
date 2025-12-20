import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import getCorsOptions from './config/cors.js';
import { NotFoundError } from './errors/CustomErrors.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import authMdw from './middlewares/authMdw.js';
import uptLastSeen from './middlewares/uptLastSeen.js';

const app = express();

app.set('trust proxy', 1);
const corsConfig = getCorsOptions();

//globals middlewares
app.use(cors(corsConfig));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

//routing
// app.use((req, res, next) => {
//   console.log('Cookie ', req.headers);
//   next();
// });

//Not protected routes
app.use('/api/free', (req, res) => {
  res.json('Hello Siaka');
});
app.use('/api/auth', routes.auth);

//Protected routes
app.use(authMdw.verifyJWT);
app.use(uptLastSeen);
app.use('/api/users', routes.user);
app.use('/api/messages', routes.message);

//Not path match (404)
app.use((req, res) => {
  const error = new NotFoundError('This page does not exist.');
  res.status(error.statusCode).json({
    msg: error.message,
  });
});

//Errors handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    msg: 'Server is broken, try later...',
  });
});

//running the server
const PORT = process.env.PORT || 8080;
app.listen(PORT, (err) => {
  if (err) {
    throw err;
  }
  console.log('🌎 Server is running on PORT ', PORT);
});
