import { feeds, posts } from "./schema";

export type Feed = typeof feeds.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
