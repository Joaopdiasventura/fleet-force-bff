export interface IAppConfig {
  port: number;
  client: {
    urls: string[];
  };
}

const parsePort = (value: string | undefined): number => {
  if (value === undefined) {
    return 3000;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  return port;
};

export const AppConfig = (): IAppConfig => ({
  port: parsePort(process.env.PORT),
  client: {
    urls: process.env.CLIENT_URLS
      ? process.env.CLIENT_URLS.split(';')
          .map((url) => url.trim())
          .filter(Boolean)
      : ['http://localhost:4200'],
  },
});
