import express from 'express';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Add your routes here

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server running at http://localhost:${port}`);
});
