export function isDatabaseUnavailable(error: unknown): boolean {
    if (
        typeof error !== "object" ||
        error === null ||
        !("code" in error)
    ) {
        return false;
    }

    const code = error.code;

    if (typeof code !== "string") {
        return false;
    }

    const connectionErrors = [
        "ECONNREFUSED",
        "ECONNRESET",
        "ETIMEDOUT",
        "EHOSTUNREACH",
        "ENOTFOUND",
        "53300",
        "57P01",
        "57P02",
        "57P03",
    ];

    return (
        code.startsWith("08") || connectionErrors.includes(code)
    );
}