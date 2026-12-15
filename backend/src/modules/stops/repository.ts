import { sql } from "../../database/client";
import type { Stop, StopInput } from "./schemas";

type StopRow = Omit<Stop, "wheelchair_accessible" | "has_shelter" | "has_ticket_machine"> & {
    wheelchair_accessible: number | boolean;
    has_shelter: number | boolean;
    has_ticket_machine: number | boolean;
};

function toStop(row: StopRow): Stop {
    return {
        ...row,
        wheelchair_accessible: Boolean(row.wheelchair_accessible),
        has_shelter: Boolean(row.has_shelter),
        has_ticket_machine: Boolean(row.has_ticket_machine),
    };
}

function fromInput(input: StopInput): Omit<Stop, "id"> {
    return {
        name: input.name,
        image_url: input.image_url ?? null,
        wheelchair_accessible: input.wheelchair_accessible,
        has_shelter: input.has_shelter,
        has_ticket_machine: input.has_ticket_machine,
    };
}

export async function listStops() {
    const rows = await sql<StopRow[]>`
        SELECT id, name, image_url, wheelchair_accessible, has_shelter, has_ticket_machine
        FROM stops ORDER BY id
    `;
    return rows.map(toStop);
}

export async function getStop(id: number) {
    const [row] = await sql<StopRow[]>`
        SELECT id, name, image_url, wheelchair_accessible, has_shelter, has_ticket_machine
        FROM stops WHERE id = ${id}
    `;
    return row ? toStop(row) : null;
}

export async function createStop(input: StopInput) {
    const stop = fromInput(input);
    const result = await sql`
        INSERT INTO stops (name, image_url, wheelchair_accessible, has_shelter, has_ticket_machine)
        VALUES (${stop.name}, ${stop.image_url}, ${stop.wheelchair_accessible},
                ${stop.has_shelter}, ${stop.has_ticket_machine})
    `;
    return { ...stop, id: Number(result.lastInsertRowid) };
}

export async function updateStop(id: number, input: StopInput) {
    const stop = { id, ...fromInput(input) };

    return sql.begin(async (tx) => {
        const [existing] = await tx`SELECT id FROM stops WHERE id = ${id} FOR UPDATE`;
        if (!existing) return null;

        await tx`
            UPDATE stops
            SET name = ${stop.name}, image_url = ${stop.image_url},
                wheelchair_accessible = ${stop.wheelchair_accessible},
                has_shelter = ${stop.has_shelter}, has_ticket_machine = ${stop.has_ticket_machine}
            WHERE id = ${id}
        `;
        return stop;
    });
}

export async function deleteStop(id: number) {
    const result = await sql`DELETE FROM stops WHERE id = ${id}`;
    return result.affectedRows > 0;
}
