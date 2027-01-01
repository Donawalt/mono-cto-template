# @myapp/lib

Universal utilities that run in both browser and Node.js: array/object helpers (`chunk`,
`unique`, `groupBy`, `pick`, `omit`), `clamp`, `isEmpty`, `isPromise`, `sleep`, and a
CSPRNG-based `randomUUID`.

## Rules

- No DOM and no Node-only APIs — importable anywhere.
- No security-sensitive primitives here; those live in `@myapp/server-utils`.
