import app from '../src/app.js';

// Only start listening when NOT running on Vercel (local development)
if (process.env.VERCEL !== '1') {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`🚀 ShopNova API server running on http://localhost:${PORT}`);
  });
}

export default app;
