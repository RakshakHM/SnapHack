import { createApp } from './app.js';
import { config } from './config/env.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`SynapHack API running on http://localhost:${config.port}`);
});
