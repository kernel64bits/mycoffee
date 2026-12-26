import { z } from "zod";

// Ids come from URLs and forms: anything that is not a uuid would make Postgres throw.
export const isUuid = (id: string) => z.guid().safeParse(id).success;
