import express from 'express';
import usersRouter from './routes/users-route.js';
import sessionMiddleware from './session.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(sessionMiddleware);

// Add your routes here
app.use('/api/users', usersRouter);

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server running at http://localhost:${port}`);
});
