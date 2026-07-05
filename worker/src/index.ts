import { startWorker } from './engine';
import { logger } from './utils/logger';

const main = async () => {
  try {
    await startWorker();
  } catch (error) {
    logger.error('Worker failed to start', { error });
    process.exit(1);
  }
};

main();
