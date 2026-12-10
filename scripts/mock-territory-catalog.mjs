import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

// Serve the same read-only cartography as the backend in the local demo.
export function mockTerritoryCatalog() {
  return {
    name: "infocasa-mock-territory-catalog",
    apply: "serve",
    configureServer(server) {
      const roots = ["../backend/resources/territories", "../backend-infocasa-main/resources/territories"];
      server.middlewares.use("/__mock/territories", async (req, res) => {
        const name = req.url.split("?")[0].match(/^\/([0-9]{2}-localities|[0-9]{8}-neighborhoods)$/)?.[1];
        if (req.method === "GET" && name) {
          for (const root of roots) {
            try {
              const data = await readFile(resolve(server.config.root, root, name + ".json"));
              res.setHeader("Content-Type", "application/json; charset=utf-8");
              res.setHeader("Cache-Control", "no-cache");
              res.end(data);
              return;
            } catch (error) {
              if (error.code !== "ENOENT") {
                res.statusCode = 500;
                res.end();
                return;
              }
            }
          }
        }
        res.statusCode = 404;
        res.end();
      });
    },
  };
}
