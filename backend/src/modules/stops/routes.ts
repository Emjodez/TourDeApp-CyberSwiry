import { cors } from "@elysiajs/cors";
import { Elysia, t } from "elysia";
import { stopImage, stopsPrefix } from "./images";
import { createStop, deleteStop, getStop, listStops, updateStop } from "./repository";
import { messageResponse, stopBody, stopParams, stopResponse } from "./schemas";

const notFound = { message: "Stop does not exist" };

export const stopRoutes = new Elysia({ prefix: stopsPrefix, tags: ["Stops"] })
    .use(cors())
    .get("/", listStops, {
        response: t.Array(stopResponse),
    })
    .get("/images/:filename", async ({ params, status }) => {
        const image = stopImage(params.filename);
        if (!(await image.exists())) return status(404, { message: "Image does not exist" });
        return new Response(image);
    }, {
        params: t.Object({ filename: t.String({ pattern: "^[A-Za-z]+[.]png$" }) }),
        detail: { hide: true },
    })
    .get("/:id", async ({ params, status }) => {
        const stop = await getStop(params.id);
        return stop ?? status(404, notFound);
    }, {
        params: stopParams,
        response: { 200: stopResponse, 404: messageResponse },
    })
    .post("/", async ({ body, status }) => status(201, await createStop(body)), {
        body: stopBody,
        response: { 201: stopResponse },
    })
    .put("/:id", async ({ params, body, status }) => {
        const stop = await updateStop(params.id, body);
        return stop ?? status(404, notFound);
    }, {
        params: stopParams,
        body: stopBody,
        response: { 200: stopResponse, 404: messageResponse },
    })
    .delete("/:id", async ({ params, status }) => {
        if (!(await deleteStop(params.id))) return status(404, notFound);
        return new Response(null, { status: 204 });
    }, {
        params: stopParams,
        response: { 204: t.Void(), 404: messageResponse },
    });
