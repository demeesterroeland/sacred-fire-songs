import { ErrorCode } from '@modelcontextprotocol/sdk/types.js';
import { errorName } from './errorName';
import { McpAuthError, McpToolError } from './errors';
import { databaseCode } from './toolResult';

/** Not `McpError`: it puts the code in the message, and the client would add it a second time. */
const protocolError = (code: ErrorCode, message: string) => Object.assign(new Error(message), { code });

/**
 * Runs the handler of a resource or prompt. They have no tool result to put an error in, so a failure is a protocol
 * error; as with tools, only errors meant for the client keep their message and any other is logged without it.
 */
export async function answerOrProtocolError<T>(kind: 'resource' | 'prompt', name: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof McpToolError || error instanceof McpAuthError) {
      throw protocolError(ErrorCode.InvalidParams, error.message);
    }
    console.error(`[mcp] ${kind} failed`, name, errorName(error), databaseCode(error));
    throw protocolError(ErrorCode.InternalError, 'internal error');
  }
}
