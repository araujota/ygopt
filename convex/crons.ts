import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "check db version and refresh card data",
  { hours: 24 },
  internal.cardData.checkAndUpdateDbVersion
);

export default crons;
