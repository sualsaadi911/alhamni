#!/usr/bin/env bash
# يبني الموقع ويشغّله محليًا: serve.sh real | mock   (من جذر المشروع)
PORT=${PORT:-3100}; MOCK=${MOCK_PORT:-3199}; PID=$(netstat -ano | grep LISTENING | grep ":$PORT " | head -1 | awk '{print $5}'); [ -n "$PID" ] && taskkill //F //PID "$PID" > /dev/null
if [ "$1" = mock ]; then
  curl -s -o /dev/null localhost:$MOCK || (MOCK_PORT=$MOCK node "$(dirname "$0")/mock-supabase.mjs" > /dev/null 2>&1 &)
  sleep 1; export NEXT_PUBLIC_SUPABASE_URL=http://localhost:$MOCK NEXT_PUBLIC_SUPABASE_ANON_KEY=mock
fi
rm -rf .next/cache/fetch-cache
npm run build 2>&1 | grep -iE "error|failed|Compiled"
(npx next start -p $PORT > /dev/null 2>&1 &)
until curl -s -o /dev/null localhost:$PORT; do sleep 0.5; done; echo "ready: $1"
