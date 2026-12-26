import { app } from './app';
import { env } from './config/env';
import { store } from './config/store';

async function bootstrap() {
  await store.init();
  app.listen(env.port, () => {
    console.log(
      `[MarkFlow Backend] Running on http://localhost:${env.port} | storage=${store.getStorageMode()}`
    );
  });
}

void bootstrap();
