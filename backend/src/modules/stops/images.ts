export const stopsPrefix = "/api/v1/stops";

export function stopImage(filename: string) {
    return Bun.file(new URL("../../../data/stopsImages/" + filename, import.meta.url));
}
