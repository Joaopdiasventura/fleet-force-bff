export interface IMySqlConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface IDatabaseConfig {
  mysql: IMySqlConfig;
}

const getRequiredEnvironmentVariable = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required to configure the MySQL connection.`);
  }

  return value;
};

const getPort = (): number => {
  const value = getRequiredEnvironmentVariable('MYSQL_PORT');
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('MYSQL_PORT must be an integer between 1 and 65535.');
  }

  return port;
};

export const DatabaseConfig = (): IDatabaseConfig => ({
  mysql: {
    host: getRequiredEnvironmentVariable('MYSQL_HOST'),
    port: getPort(),
    username: getRequiredEnvironmentVariable('MYSQL_USERNAME'),
    password: getRequiredEnvironmentVariable('MYSQL_PASSWORD'),
    database: getRequiredEnvironmentVariable('MYSQL_DATABASE'),
  },
});
