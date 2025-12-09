import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import getCorsOptions from './config/cors.js';
import { NotFoundError } from './errors/CustomErrors.js';
import cors from 'cors';
import routes from './routes/index.js';
import sessionConfig from './config/session.js';
import session from 'express-session';

const app = express();

app.set('trust proxy', 1);
const corsConfig = getCorsOptions();

//globals middlewares
app.use(cors(corsConfig));
app.use(session(sessionConfig));
// app.use(session(sessionConfig));
app.use(express.json());
morgan('dev');

//routing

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
const PORT = process.env.PORT;
app.listen(PORT, (err) => {
  if (err) {
    throw err;
  }
  console.log('🌎 Server is running on PORT ', PORT);
});
