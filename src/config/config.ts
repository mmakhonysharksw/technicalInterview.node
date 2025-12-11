import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  cache: {
    ttl: number;
  };
}

const config: Config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  cache: {
    ttl: Number(process.env.CACHE_TTL) || 300, // 5 minutes default
  },
};

export default config;
