import { stopImage, stopsPrefix } from "../modules/stops/images";
import { sql } from "./client";

const seedName = "default-stops";
const stopsCsv = Bun.file(new URL("../../data/stops.csv", import.meta.url));

function readBoolean(value: string) {
    if (value === "true") return true;
    if (value === "false") return false;
    throw new Error(`Invalid boolean in stops.csv: ${value}`);
}

export async function seedStops() {
    await sql`CREATE TABLE IF NOT EXISTS stops (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name TEXT NOT NULL,
        image_url TEXT,
        wheelchair_accessible BOOLEAN NOT NULL,
        has_shelter BOOLEAN NOT NULL,
        has_ticket_machine BOOLEAN NOT NULL,
        \`lines\` TEXT,
        is_transfer BOOLEAN,
        transfer_lines TEXT,
        x DECIMAL(8, 2),
        y DECIMAL(8, 2),
        has_bench BOOLEAN,
        has_display BOOLEAN
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

    await sql`CREATE TABLE IF NOT EXISTS database_seeds (
        name VARCHAR(100) PRIMARY KEY
    ) ENGINE=InnoDB`;

    await sql.begin(async (tx) => {
        // keep the marker and all stops in one transaction so a failed seed can be retried.
        const marker = await tx`INSERT IGNORE INTO database_seeds (name) VALUES (${seedName})`;
        if (marker.affectedRows === 0) return;

        const [header, ...rows] = (await stopsCsv.text()).trimEnd().split(/\r?\n/);
        const expectedHeader = "id,name,lines,is_transfer,transfer_lines,x,y,wheelchair_accessible,has_shelter,has_bench,has_ticket_machine,has_display,image_url";
        if (header !== expectedHeader || rows.length === 0) {
            throw new Error("Missing stop data or unexpected columns in stops.csv");
        }

        for (const row of rows) {
            const values = row.split(",");
            const [id, name, lines, transfer, transferLines, x, y, accessible,
                shelter, bench, ticketMachine, display, imageUrl] = values;
            if (values.length !== 13 || !/^[1-9]\d*$/.test(id) || !name
                || !/^-?\d+(\.\d{1,2})?$/.test(x) || !/^-?\d+(\.\d{1,2})?$/.test(y)) {
                throw new Error(`Invalid stop in stops.csv: ${row}`);
            }

            // the supplied images use the stop name in camelCase.
            const filename = name[0].toLowerCase() + name.slice(1).replaceAll(" ", "") + ".png";
            if (!(await stopImage(filename).exists())) {
                throw new Error(`Missing image for ${name}: ${filename}`);
            }

            await tx`
                INSERT INTO stops (
                    id, name, \`lines\`, is_transfer, transfer_lines, x, y, wheelchair_accessible,
                    has_shelter, has_bench, has_ticket_machine, has_display, image_url
                ) VALUES (
                    ${Number(id)}, ${name}, ${lines}, ${readBoolean(transfer)}, ${transferLines},
                    ${x}, ${y}, ${readBoolean(accessible)}, ${readBoolean(shelter)}, ${readBoolean(bench)},
                    ${readBoolean(ticketMachine)}, ${readBoolean(display)},
                    ${imageUrl || stopsPrefix + "/images/" + filename}
                )
            `;
        }
    });
}
