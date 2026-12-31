import React from 'react';
import { headers } from 'next/headers';

interface JsonLdScriptProps {
  schema: Record<string, unknown>;
}

export default async function JsonLdScript({ schema }: JsonLdScriptProps) {
  if (process.env.NODE_ENV === 'development') {
    if (!schema['@context'] || (!schema['@type'] && !schema['@graph'])) {
      throw new Error('JsonLdScript: schema must contain @context and @type or @graph');
    }
  }

  const nonce = (await headers()).get('x-nonce') || undefined;

  // Escape characters that could terminate the script element early
  // (e.g. a blog title containing "</script>") when schemas embed
  // author-controlled strings.
  const json = JSON.stringify(schema)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
