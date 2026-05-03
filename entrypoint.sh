#!/bin/sh

# Replace placeholder with actual environment variable value injected at runtime by Cloud Run
find /usr/share/nginx/html -type f -name "*.js" -exec sed -i "s|VITE_GEMINI_API_KEY_PLACEHOLDER|${VITE_GEMINI_API_KEY}|g" {} +

# Execute the main container command (nginx)
exec "$@"
