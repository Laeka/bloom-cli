import {
  CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands/commands";
import {
  handlerAddFeed,
  handlerDeleteFeed,
  handlerFetchFeed,
  handlerGetFeeds,
} from "./commands/feed";
import { handlerBrowse } from "./commands/post";

async function main() {
  const registry: CommandsRegistry = {};

  registerCommand(registry, "agg", handlerFetchFeed);
  registerCommand(registry, "addfeed", handlerAddFeed);
  registerCommand(registry, "feeds", handlerGetFeeds);
  registerCommand(registry, "delfeed", handlerDeleteFeed);
  registerCommand(registry, "browse", handlerBrowse);
  const argsProcess = process.argv.slice(2);
  if (argsProcess.length === 0) {
    console.error("Not enough arguments. Expected a command name.");
    process.exit(1);
  }
  const [cmdName, ...args] = argsProcess;

  try {
    await runCommand(registry, cmdName, ...args);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error: ${err.message}`);
    } else {
      console.error(`Error: ${err}`);
    }
    process.exit(1);
  }

  process.exit(0);
}

main();
