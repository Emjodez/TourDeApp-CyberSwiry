import { SQL } from "bun";

// MySQL 8 may need to retrieve the server key for password authentication.
// In Tour de Cloud the database is on the pod's localhost.
export const sql = new SQL(process.env.DATABASE_URL!, {
    allowPublicKeyRetrieval: true,
});
