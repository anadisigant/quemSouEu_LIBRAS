import re
from pathlib import Path
import gdown

root = Path(__file__).resolve().parent

text = (root / "videos.js").read_text(
    encoding="utf-8"
)

ids = list(dict.fromkeys(
    re.findall(
        r"drive\.google\.com/file/d/([\w-]+)",
        text
    )
))

output = root / "midia"
output.mkdir(exist_ok=True)

failed = []

for i, ident in enumerate(ids, 1):

    dest = output / f"{ident}.mp4"
    temp = output / f"{ident}.part"

    if dest.exists() and dest.stat().st_size > 0:
        print(f"{i}/{len(ids)} - Já existe")
        continue

    print(f"\n{i}/{len(ids)} - Baixando...")

    try:
        result = gdown.download(
            id=ident,
            output=str(temp),
            quiet=False
        )

        if not result or not temp.exists():
            raise RuntimeError("Falha no download")

        # Verifica o formato do arquivo
        with temp.open("rb") as file:
            header = file.read(32)

        if header[4:8] != b"ftyp":
            raise RuntimeError(
                "Arquivo não identificado como MP4 compatível"
            )

        temp.replace(dest)

        print(f"OK: {dest.name}")

    except Exception as error:
        failed.append(ident)
        temp.unlink(missing_ok=True)
        print(f"ERRO: {error}")

print("\n" + "=" * 40)
print(f"Total: {len(ids)}")
print(f"Concluídos: {len(ids) - len(failed)}")
print(f"Falhas: {len(failed)}")

total = sum(
    p.stat().st_size
    for p in output.glob("*.mp4")
)

print(f"Tamanho total: {total / 1024**2:.2f} MB")

if failed:
    print("\nArquivos com falha:")
    for ident in failed:
        print(ident)