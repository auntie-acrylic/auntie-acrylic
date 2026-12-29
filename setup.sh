#!/bin/bash
# Fetches Auntie's needles (llama.cpp) and her brain (Gemma 4 E4B, about 5 GB), then starts her. Run it inside a Sprite.
set -e
cd "$(dirname "$0")"
mkdir -p ~/llm/bin ~/llm/models

if [ ! -x ~/llm/bin/llama-server ]; then
  curl -fsSL https://github.com/ggml-org/llama.cpp/releases/download/b13368/llama-b13368-bin-ubuntu-x64.tar.gz | tar xz -C ~/llm/bin --strip-components=1
fi

MODEL=gemma-4-E4B_q4_0-it.gguf
if [ ! -f ~/llm/models/$MODEL ]; then
  curl -fL -o ~/llm/models/$MODEL.part https://huggingface.co/google/gemma-4-E4B-it-qat-q4_0-gguf/resolve/main/$MODEL
  mv ~/llm/models/$MODEL.part ~/llm/models/$MODEL
fi

# NAP is how many quiet seconds pass before she suspends the Sprite
sprite-env services create http --http-port 8080 --restart always --dir "$PWD" --env NAP=20 -- "$(command -v node)" server.js
echo "Auntie is up. She stays private until you run: fly sprites config update --url-auth public"
