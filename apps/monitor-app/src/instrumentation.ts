export async function register() {
  // eslint-disable-next-line no-restricted-properties
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { syncDatabaseRoles } = await import("@/app/server/lib/clickhouse/bootstrap");
    const { provisionInitialUser } = await import("@/lib/provision-initial-user");

    await provisionInitialUser();
    try {
      await syncDatabaseRoles();
    } catch (error) {
      console.error("Failed to sync ClickHouse roles:", error);
    }
  }
}
