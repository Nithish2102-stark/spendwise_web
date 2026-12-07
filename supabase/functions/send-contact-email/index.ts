import { createHandler } from './handler.mjs'

Deno.serve(
  createHandler({
    getEnv: (name) => Deno.env.get(name),
  }),
)
