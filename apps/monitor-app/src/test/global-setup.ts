import { GenericContainer, type StartedTestContainer } from "testcontainers";
import { HTTP_PORT, CLICKHOUSE_IMAGE, waitForClickHouse, runClickHouseMigrations } from "./clickhouse-test-utils";
import fs from "node:fs";
import path from "node:path";

let container: StartedTestContainer | undefined;

export async function setup() {  
  const instance = await new GenericContainer(CLICKHOUSE_IMAGE)
    .withExposedPorts(HTTP_PORT)
    .withEnvironment({
      CLICKHOUSE_DB: "default",
      CLICKHOUSE_USER: "default",
      CLICKHOUSE_PASSWORD: "secret",
      CLICKHOUSE_DEFAULT_ACCESS_MANAGEMENT: "1",
    })
    .start();

  container = instance;

  try {
    const host = container.getHost() === "localhost" ? "127.0.0.1" : container.getHost();
    const port = container.getMappedPort(HTTP_PORT);

    const configPath = path.resolve(process.cwd(), ".vitest-ch-config.json");
    fs.writeFileSync(configPath, JSON.stringify({ host, port }));

    await waitForClickHouse(host, port, 30, { 
      database: "default", 
      username: "default", 
      password: "secret" 
    });

    const targetDatabase = process.env.CLICKHOUSE_DB ?? "cwv_monitor_test";

    await runClickHouseMigrations({
      CH_MIGRATIONS_HOST: host,
      CH_MIGRATIONS_PORT: String(port),
      CH_MIGRATIONS_DATABASE: targetDatabase,
      CH_MIGRATIONS_USER: "default",
      CH_MIGRATIONS_PASSWORD: "secret",
    });
  } catch (error) {
    await container.stop();
    container = undefined;
    
    const configPath = path.resolve(process.cwd(), ".vitest-ch-config.json");
    if (fs.existsSync(configPath)) {
      fs.unlinkSync(configPath);
    }

    throw error;
  }
}

export async function teardown() {  
  const configPath = path.resolve(process.cwd(), ".vitest-ch-config.json");
  if (fs.existsSync(configPath)) {
    fs.unlinkSync(configPath);
  }

  if (container) {
    await container.stop();
    container = undefined;
  }
}