import Koa from "koa";
import Router from "@koa/router";
import { koaBody } from "koa-body";
import { exec } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync, writeFileSync } from "node:fs";
import { config } from "./config/index.js";

const execAsync = promisify(exec);
const app = new Koa();
const router = new Router();

app.use(koaBody());

router.get("/api/mirrors", async (ctx) => {
    try {
        const { tunasyncPort } = config;
        if (!tunasyncPort) {
            ctx.status = 500;
            ctx.body = { error: "tunasyncPort not configured" };
            return;
        }
        
        const { stdout } = await execAsync(`tunasynctl list -p ${tunasyncPort} -a`);
        const mirrors = JSON.parse(stdout);
        ctx.body = mirrors;
    } catch (error) {
        console.error("Error fetching mirrors:", error);
        ctx.status = 500;
        ctx.body = { error: "Failed to fetch mirror status" };
    }
});

router.get("/api/config", async (ctx) => {
    try {
        const { tunasyncConfig } = config;
        if (!tunasyncConfig) {
            ctx.status = 500;
            ctx.body = { error: "tunasyncConfig path not configured" };
            return;
        }
        
        const configContent = readFileSync(tunasyncConfig, 'utf8');
        ctx.body = { content: configContent };
    } catch (error) {
        console.error("Error reading config:", error);
        ctx.status = 500;
        ctx.body = { error: "Failed to read config file" };
    }
});

// Update tunasync config
router.put("/api/config", async (ctx) => {
    try {
        const { tunasyncConfig, tunasyncWorkerID, tunasyncPort } = config;
        if (!tunasyncConfig || !tunasyncWorkerID || !tunasyncPort) {
            ctx.status = 500;
            ctx.body = { error: "tunasyncConfig or tunasyncWorkerID or tunasyncPort not configured" };
            return;
        }
        
        const { content } = ctx.request.body as { content: string };
        writeFileSync(tunasyncConfig, content, 'utf8');
        
        // Reload worker
        await execAsync(`tunasynctl reload -p ${tunasyncPort} -w ${tunasyncWorkerID}`);
        
        ctx.body = { success: true };
    } catch (error) {
        console.error("Error updating config:", error);
        ctx.status = 500;
        ctx.body = { error: "Failed to update config" };
    }
});

router.get("/", async (ctx) => {
    ctx.body = "Tunasync Panel API";
});

app.use(router.routes());

app.listen(config.port, () => {
    console.log(`Server is running on http://127.0.0.1:${config.port}`);
});
    