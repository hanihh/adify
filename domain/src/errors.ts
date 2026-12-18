import { Schema } from "effect";

/** A sentence a person can read. No bare strings across a boundary. */
export class BatchNotFound extends Schema.TaggedError<BatchNotFound>()("BatchNotFound", {
  message: Schema.String,
  runId: Schema.String,
}) {}

export class DemoUnreadable extends Schema.TaggedError<DemoUnreadable>()("DemoUnreadable", {
  message: Schema.String,
}) {}
