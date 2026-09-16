from huggingface_hub import snapshot_download

MODELS = {
    "bge-m3": (
        "BAAI/bge-m3",
        "./models/bge-m3"
    ),

    "bhasha-embed": (
        "AkshitaS/bhasha-embed-v0",
        "./models/bhasha-embed"
    ),

    "hinglish-minilm": (
        "anuragwagh0/hinglish-minilm",
        "./models/hinglish-minilm"
    ),

    "multilingual-e5": (
        "intfloat/multilingual-e5-large-instruct",
        "./models/multilingual-e5"
    )
}


model_name = "multilingual-e5"

hf_id, local_path = MODELS[model_name]

print(f"Downloading {hf_id}...")
print(f"Destination: {local_path}")

snapshot_download(
    repo_id=hf_id,
    local_dir=local_path
)

print("Download complete.")