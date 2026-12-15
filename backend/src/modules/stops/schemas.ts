import { t } from "elysia";

const stopFields = {
    name: t.String(),
    wheelchair_accessible: t.Boolean(),
    has_shelter: t.Boolean(),
    has_ticket_machine: t.Boolean(),
};

const imageUrl = t.Union([t.String(), t.Null()]);

export const stopBody = t.Object({
    ...stopFields,
    image_url: t.Optional(imageUrl),
});

export const stopResponse = t.Object({
    id: t.Integer({ readOnly: true }),
    ...stopFields,
    image_url: imageUrl,
});

export const stopParams = t.Object({ id: t.Integer() });
export const messageResponse = t.Object({ message: t.String() });

export type StopInput = typeof stopBody.static;
export type Stop = typeof stopResponse.static;
