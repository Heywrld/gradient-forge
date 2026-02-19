/**
 * lib/claude.ts
 * Claude API client — streaming and non-streaming helpers.
 * The API key never leaves the server (used in API routes only).
 */

import Anthropic from '@anthropic-ai/sdk';

// Singleton client — instantiated once per serverless cold start
let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is not set in environment variables');
    }
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

export const MODEL = 'claude-sonnet-4-6';

/**
 * Create a streaming message via the Claude API.
 * Returns the raw Anthropic stream — caller is responsible for consuming it.
 */
export async function streamMessage(
  prompt: string,
  maxTokens = 2048
) {
  const client = getClient();
  return client.messages.stream({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: prompt }],
  });
}

/**
 * Create a non-streaming message via the Claude API.
 * Returns the full text response as a string.
 */
export async function generateMessage(
  prompt: string,
  maxTokens = 1024
): Promise<string> {
  const client = getClient();
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: prompt }],
  });

  const block = response.content[0];
  if (block.type !== 'text') {
    throw new Error('Unexpected response type from Claude API');
  }
  return block.text;
}
